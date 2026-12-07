import os
import secrets
import tempfile
import threading
import time
from pathlib import Path
from urllib.parse import urlsplit

import cv2
from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from .db import connection, initialize
from .recognition import (
    MODEL_NAME, best_matches, decode_image, extract_embeddings, record_sighting
)

app = FastAPI(
    title="CCTV Vision AI Service",
    version="1.1.0",
    description="ArcFace 512-D face embedding extraction, enrollment, candidate search, video analysis and RTSP ingestion."
)
origins = [x.strip() for x in os.getenv("FRONTEND_ORIGINS", "http://localhost:3000").split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["*"],
)

workers = {}
worker_lock = threading.Lock()


def require_api_key(value):
    expected = os.getenv("AI_API_KEY", "")
    if not expected:
        if os.getenv("APP_ENV") == "production":
            raise HTTPException(503, "AI_API_KEY must be configured in production")
        return
    if not value or not secrets.compare_digest(value, expected):
        raise HTTPException(401, "Invalid AI service API key")


@app.on_event("startup")
def startup():
    if os.getenv("DATABASE_URL"):
        initialize()


@app.get("/health")
def health():
    db_ok = False
    if os.getenv("DATABASE_URL"):
        try:
            with connection() as conn:
                conn.execute("SELECT 1")
            db_ok = True
        except Exception:
            pass
    return {
        "status": "ok",
        "database": "connected" if db_ok else "not_configured_or_unavailable",
        "model": MODEL_NAME,
        "embedding_metric": "arcface_512d_cosine",
        "model_enabled": os.getenv("ENABLE_FACE_MODEL", "0") == "1",
    }


@app.post("/v1/embeddings/extract")
async def extract_face_embeddings(
    image: UploadFile = File(...),
    min_confidence: float = Form(0.25),
    x_api_key: str | None = Header(default=None),
):
    require_api_key(x_api_key)
    raw = await image.read()
    try:
        img = decode_image(raw)
        faces = extract_embeddings(img)
    except RuntimeError as exc:
        raise HTTPException(503, str(exc))
    except ValueError as exc:
        raise HTTPException(400, str(exc))

    filtered = [f for f in faces if f["det_score"] >= min_confidence]
    h_img, w_img = img.shape[:2]
    return {
        "model": MODEL_NAME,
        "embedding_dimensions": 512,
        "image_width": w_img,
        "image_height": h_img,
        "faces": [
            {
                "bbox": f["bbox"],
                "norm_box": f["norm_box"],
                "det_score": f["det_score"],
                "ear": f["ear"],
                "yaw": f["yaw"],
                "embedding": f["embedding"].tolist(),
            }
            for f in filtered
        ],
    }


@app.post("/v1/personnel/enroll")
async def enroll_person(
    person_id: str = Form(...),
    display_name: str = Form(...),
    authorization_confirmed: bool = Form(...),
    image: UploadFile = File(...),
    x_api_key: str | None = Header(default=None),
):
    require_api_key(x_api_key)
    if not authorization_confirmed:
        raise HTTPException(400, "Enrollment requires documented authorization")
    raw = await image.read()
    if len(raw) > int(os.getenv("MAX_UPLOAD_MB", "500")) * 1024 * 1024:
        raise HTTPException(413, "Upload too large")
    try:
        faces = extract_embeddings(decode_image(raw))
    except RuntimeError as exc:
        raise HTTPException(503, str(exc))
    except ValueError as exc:
        raise HTTPException(400, str(exc))
    if len(faces) == 0:
        raise HTTPException(422, "No clear face detected for ArcFace enrollment")
    primary = max(faces, key=lambda f: (f["bbox"][2] - f["bbox"][0]) * (f["bbox"][3] - f["bbox"][1]))
    emb_list = primary["embedding"].tolist()

    if os.getenv("DATABASE_URL"):
        from pgvector import Vector
        with connection() as conn:
            conn.execute("""
              INSERT INTO ai_personnel (person_id, display_name, enrollment_authorized)
              VALUES (%s, %s, TRUE)
              ON CONFLICT (person_id) DO UPDATE SET
                display_name = EXCLUDED.display_name,
                enrollment_authorized = TRUE
            """, (person_id, display_name))
            conn.execute("DELETE FROM face_embeddings WHERE person_id = %s", (person_id,))
            conn.execute(
                "INSERT INTO face_embeddings (person_id, embedding, model_name) VALUES (%s, %s, %s)",
                (person_id, Vector(emb_list), MODEL_NAME),
            )
    return {
        "success": True,
        "person_id": person_id,
        "embedding_dimensions": 512,
        "model": MODEL_NAME,
        "embedding": emb_list,
    }


@app.delete("/v1/personnel/{person_id}")
def delete_person(person_id: str, x_api_key: str | None = Header(default=None)):
    require_api_key(x_api_key)
    if os.getenv("DATABASE_URL"):
        with connection() as conn:
            conn.execute("DELETE FROM ai_personnel WHERE person_id = %s", (person_id,))
    return {"success": True, "person_id": person_id}


@app.post("/v1/search/image")
async def search_image(
    image: UploadFile = File(...),
    x_api_key: str | None = Header(default=None),
):
    require_api_key(x_api_key)
    raw = await image.read()
    try:
        faces = extract_embeddings(decode_image(raw))
    except RuntimeError as exc:
        raise HTTPException(503, str(exc))
    except ValueError as exc:
        raise HTTPException(400, str(exc))
    if not faces:
        return {"faces_detected": 0, "matches": []}
    threshold = float(os.getenv("MATCH_THRESHOLD", "0.45"))
    matches = []
    for face in faces:
        candidates = best_matches(face["embedding"], limit=10)
        matches.append({
            "bbox": face["bbox"],
            "norm_box": face["norm_box"],
            "detection_score": face["det_score"],
            "ear": face["ear"],
            "yaw": face["yaw"],
            "candidates": [c for c in candidates if c["similarity"] >= threshold],
            "all_scores": candidates,
        })
    return {
        "faces_detected": len(faces),
        "model": MODEL_NAME,
        "embedding_dimensions": 512,
        "matches": matches,
        "note": "ArcFace cosine similarity is a candidate-ranking signal, not proof of identity. Human review is required.",
    }


@app.post("/v1/videos/analyze")
async def analyze_video(
    file: UploadFile = File(...),
    camera_id: str = Form("ARCHIVE-UPLOAD"),
    camera_name: str = Form("Uploaded historical video"),
    x_api_key: str | None = Header(default=None),
):
    require_api_key(x_api_key)
    suffix = Path(file.filename or "upload.mp4").suffix.lower()
    if suffix not in {".mp4", ".webm", ".mov", ".mkv", ".avi"}:
        raise HTTPException(415, "Unsupported video format")
    max_bytes = int(os.getenv("MAX_UPLOAD_MB", "500")) * 1024 * 1024
    content = await file.read()
    if len(content) > max_bytes:
        raise HTTPException(413, "Video exceeds configured upload limit")
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(content)
        temp_path = tmp.name
    interval = float(os.getenv("VIDEO_FRAME_INTERVAL_SECONDS", "1.0"))
    hits, frames_seen = [], 0
    cap = cv2.VideoCapture(temp_path)
    if not cap.isOpened():
        os.unlink(temp_path)
        raise HTTPException(400, "Could not open uploaded video")
    fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
    frame_step = max(1, int(fps * interval))
    index = 0
    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            if index % frame_step == 0:
                frames_seen += 1
                try:
                    detected = extract_embeddings(frame)
                except RuntimeError as exc:
                    raise HTTPException(503, str(exc))
                timestamp = index / fps
                for face in detected:
                    candidates = best_matches(face["embedding"], limit=3)
                    threshold = float(os.getenv("MATCH_THRESHOLD", "0.45"))
                    for candidate in candidates:
                        if candidate["similarity"] >= threshold:
                            record_sighting(camera_id, camera_name, candidate["person_id"],
                                            candidate["similarity"], "historical_video")
                            hits.append({
                                **candidate,
                                "video_timestamp_seconds": round(timestamp, 2),
                                "bbox": face["bbox"],
                                "review_required": True,
                            })
            index += 1
    finally:
        cap.release()
        os.unlink(temp_path)
    return {
        "success": True,
        "frames_analyzed": frames_seen,
        "candidate_sightings": hits,
        "human_review_required": True,
    }


class CameraInput(BaseModel):
    camera_id: str = Field(min_length=1, max_length=80)
    camera_name: str = Field(min_length=1, max_length=160)
    rtsp_url: str = Field(min_length=8, max_length=2048)

    @field_validator("rtsp_url")
    @classmethod
    def validate_rtsp_url(cls, value):
        parsed = urlsplit(value)
        if parsed.scheme not in {"rtsp", "rtsps"} or not parsed.hostname:
            raise ValueError("Camera URL must use rtsp:// or rtsps:// and include a host")
        return value


def camera_loop(camera_id, camera_name, rtsp_url, stop_event):
    cap = cv2.VideoCapture(rtsp_url, cv2.CAP_FFMPEG)
    interval = float(os.getenv("VIDEO_FRAME_INTERVAL_SECONDS", "1.0"))
    try:
        while not stop_event.is_set() and cap.isOpened():
            ok, frame = cap.read()
            if not ok:
                time.sleep(1)
                continue
            try:
                faces = extract_embeddings(frame)
                for face in faces:
                    for candidate in best_matches(face["embedding"], limit=1):
                        if candidate["similarity"] >= float(os.getenv("MATCH_THRESHOLD", "0.45")):
                            record_sighting(camera_id, camera_name, candidate["person_id"],
                                            candidate["similarity"], "live_rtsp")
            except Exception:
                pass
            stop_event.wait(interval)
    finally:
        cap.release()


@app.post("/v1/cameras")
def save_camera(camera: CameraInput, x_api_key: str | None = Header(default=None)):
    require_api_key(x_api_key)
    with connection() as conn:
        conn.execute("""
          INSERT INTO ai_cameras (camera_id, camera_name, rtsp_url, enabled)
          VALUES (%s, %s, %s, TRUE)
          ON CONFLICT (camera_id) DO UPDATE SET
            camera_name = EXCLUDED.camera_name, rtsp_url = EXCLUDED.rtsp_url, enabled = TRUE
        """, (camera.camera_id, camera.camera_name, camera.rtsp_url))
    return {"success": True, "camera_id": camera.camera_id}


@app.post("/v1/cameras/{camera_id}/start")
def start_camera(camera_id: str, x_api_key: str | None = Header(default=None)):
    require_api_key(x_api_key)
    with connection() as conn:
        row = conn.execute(
            "SELECT camera_name, rtsp_url FROM ai_cameras WHERE camera_id=%s AND enabled=TRUE",
            (camera_id,)
        ).fetchone()
    if not row:
        raise HTTPException(404, "Enabled camera not found")
    with worker_lock:
        if camera_id in workers and workers[camera_id]["thread"].is_alive():
            return {"success": True, "status": "already_running"}
        stop_event = threading.Event()
        thread = threading.Thread(
            target=camera_loop,
            args=(camera_id, row[0], row[1], stop_event),
            daemon=True,
        )
        workers[camera_id] = {"thread": thread, "stop": stop_event}
        thread.start()
    return {"success": True, "status": "starting"}


@app.post("/v1/cameras/{camera_id}/stop")
def stop_camera(camera_id: str, x_api_key: str | None = Header(default=None)):
    require_api_key(x_api_key)
    with worker_lock:
        worker = workers.get(camera_id)
        if not worker:
            return {"success": True, "status": "not_running"}
        worker["stop"].set()
    return {"success": True, "status": "stopping"}


@app.get("/v1/sightings")
def list_sightings(limit: int = 100, x_api_key: str | None = Header(default=None)):
    require_api_key(x_api_key)
    limit = max(1, min(limit, 500))
    with connection() as conn:
        rows = conn.execute("""
          SELECT s.id, s.camera_id, s.camera_name, s.person_id, p.display_name,
                 s.similarity, s.occurred_at, s.source_type
          FROM ai_sightings s LEFT JOIN ai_personnel p ON p.person_id=s.person_id
          ORDER BY s.occurred_at DESC LIMIT %s
        """, (limit,)).fetchall()
    return [
        {
            "id": r[0],
            "camera_id": r[1],
            "camera_name": r[2],
            "person_id": r[3],
            "display_name": r[4],
            "similarity": float(r[5]),
            "occurred_at": r[6].isoformat(),
            "source_type": r[7],
            "review_required": True,
        }
        for r in rows
    ]
