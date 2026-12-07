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
            "Face model is disabled. Set ENABLE_FACE_MODEL=1 after installing "
            "model weights you are licensed to use."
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

def extract_embeddings(image):
    faces = get_face_app().get(image)
    results = []
    for face in faces:
        embedding = np.asarray(face.normed_embedding, dtype=np.float32)
        if embedding.shape != (512,):
            continue
        results.append({
            "embedding": embedding,
            "bbox": [float(v) for v in face.bbox.tolist()],
            "det_score": float(face.det_score),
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
