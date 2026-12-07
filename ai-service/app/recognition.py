import os
from functools import lru_cache

import cv2
import numpy as np
from insightface.app import FaceAnalysis

MODEL_NAME = os.getenv("INSIGHTFACE_MODEL_NAME", "buffalo_l")
MODEL_ROOT = os.getenv("INSIGHTFACE_MODEL_ROOT", ".")


@lru_cache(maxsize=1)
def get_face_app():
    if os.getenv("ENABLE_FACE_MODEL", "0") != "1":
        raise RuntimeError(
            "ArcFace model is disabled. Set ENABLE_FACE_MODEL=1 after installing "
            "buffalo_l weights you are licensed to use."
        )
    app = FaceAnalysis(
        name=MODEL_NAME,
        root=MODEL_ROOT,
        providers=["CUDAExecutionProvider", "CPUExecutionProvider"],
    )
    app.prepare(ctx_id=0, det_size=(640, 640))
    return app


def decode_image(raw: bytes):
    arr = np.frombuffer(raw, dtype=np.uint8)
    image = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("The uploaded file is not a supported image")
    return image


def _compute_eye_aspect_ratio_106(lm):
    """Compute Eye Aspect Ratio from InsightFace 106-pt 2D landmarks when available."""
    try:
        if lm is None or len(lm) < 96:
            return None

        def ear_6(p_outer, p_top1, p_top2, p_inner, p_bot2, p_bot1):
            horiz = float(np.linalg.norm(lm[p_outer] - lm[p_inner]))
            if horiz <= 1e-4:
                return None
            v1 = float(np.linalg.norm(lm[p_top1] - lm[p_bot1]))
            v2 = float(np.linalg.norm(lm[p_top2] - lm[p_bot2]))
            return (v1 + v2) / (2.0 * horiz)

        left = ear_6(35, 37, 38, 39, 40, 41)
        right = ear_6(89, 91, 92, 93, 94, 95)
        if left is not None and right is not None:
            return (left + right) / 2.0
        return left if left is not None else right
    except Exception:
        return None


def _compute_yaw_ratio(face, x1, box_w):
    try:
        kps = getattr(face, "kps", None)
        if kps is None or len(kps) < 3 or box_w <= 1e-4:
            return None
        nose_x = float(kps[2][0])
        return (nose_x - x1) / box_w
    except Exception:
        return None


def extract_embeddings(image):
    h_img, w_img = image.shape[:2]
    faces = get_face_app().get(image)
    results = []
    for face in faces:
        embedding = np.asarray(face.normed_embedding, dtype=np.float32)
        if embedding.shape != (512,):
            continue
        x1, y1, x2, y2 = [float(v) for v in face.bbox.tolist()]
        bw = max(0.0, x2 - x1)
        bh = max(0.0, y2 - y1)
        if bw < 14.0 or bh < 14.0:
            continue
        norm_box = {
            "x": max(0.0, x1 / max(1, w_img)),
            "y": max(0.0, y1 / max(1, h_img)),
            "width": min(1.0, bw / max(1, w_img)),
            "height": min(1.0, bh / max(1, h_img)),
        }
        ear = _compute_eye_aspect_ratio_106(getattr(face, "landmark_2d_106", None))
        yaw = _compute_yaw_ratio(face, x1, bw)
        results.append({
            "embedding": embedding,
            "bbox": [x1, y1, x2, y2],
            "norm_box": norm_box,
            "det_score": float(face.det_score),
            "ear": float(ear) if ear is not None else None,
            "yaw": float(yaw) if yaw is not None else None,
        })
    return results


def best_matches(embedding, limit=5):
    from .db import connection
    with connection() as conn:
        rows = conn.execute("""
          SELECT p.person_id, p.display_name,
                 1 - (e.embedding <=> %s) AS similarity
          FROM face_embeddings e
          JOIN ai_personnel p ON p.person_id = e.person_id
          WHERE p.enrollment_authorized = TRUE
          ORDER BY e.embedding <=> %s
          LIMIT %s
        """, (embedding, embedding, limit)).fetchall()
    return [
        {"person_id": r[0], "display_name": r[1], "similarity": float(r[2])}
        for r in rows
    ]


def record_sighting(camera_id, camera_name, person_id, similarity, source_type):
    from .db import connection
    with connection() as conn:
        conn.execute("""
          INSERT INTO ai_sightings
            (camera_id, camera_name, person_id, similarity, source_type)
          VALUES (%s, %s, %s, %s, %s)
        """, (camera_id, camera_name, person_id, similarity, source_type))
