# CCTV Vision AI Service

This service is an isolated AI backend for the existing Next.js application. It adds real model inference, historical-video processing, PostgreSQL/pgvector storage, and RTSP camera ingestion. It does not replace the existing dashboard.

## Important model/licensing note

The service deliberately starts with `ENABLE_FACE_MODEL=0`. It will not return synthetic or placeholder matches. Enable inference only after you have installed model weights that you are legally authorized to use. InsightFace source code and pretrained model weights have different licensing terms; public pretrained model packs may be restricted to non-commercial research. Obtain commercial rights or choose appropriately licensed weights before commercial use.

The `buffalo_l` InsightFace model pack includes a face detector and ArcFace recognition model. It produces 512-dimensional embeddings. Provision the model pack under `ai-service/models/<model-name>/` according to the model provider's instructions and license.

The supplied container uses CPU ONNX Runtime by default. For production real-time multi-camera throughput, benchmark a GPU-capable host and install an `onnxruntime-gpu` build that matches that host's CUDA/cuDNN versions; do not simply swap the package without matching the runtime libraries.

## Start

1. Install Docker Desktop.
2. Copy `.env.example` to `.env` in the project root.
3. Set a strong `POSTGRES_PASSWORD` and `AI_API_KEY` in the root `.env`.
4. Place appropriately licensed model files in `ai-service/models/`.
5. Set `ENABLE_FACE_MODEL=1` only after model setup and licensing review.
6. Run `docker compose -f docker-compose.ai.yml up --build`.

API docs: http://localhost:8000/docs  
Health: http://localhost:8000/health

## Endpoints

- `POST /v1/personnel/enroll` — multipart fields `person_id`, `display_name`, `authorization_confirmed=true`, and one `image`.
- `POST /v1/search/image` — image-based candidate search.
- `POST /v1/videos/analyze` — historical video processing; supports MP4, WebM, MOV, MKV and AVI.
- `POST /v1/cameras` — save an RTSP camera URL.
- `POST /v1/cameras/{camera_id}/start` — start its ingestion worker.
- `POST /v1/cameras/{camera_id}/stop` — stop its worker.
- `GET /v1/sightings` — retrieve candidate sighting events.
- `GET /health` — service and database status.

Protected endpoints accept `X-API-Key`. For production, put the service behind authenticated server-side routes; do not expose the service key in browser JavaScript. The current Next.js officer session must be mapped to backend authorization before deployment.

## Current implementation boundaries

- Camera workers are in-process and intended as a single-node prototype. Use a managed worker/queue architecture for multiple servers and high camera counts.
- Video analysis is synchronous and suitable for initial testing, not large-scale long-running jobs. Production should use a job queue and object storage.
- RTSP camera credentials are stored in the camera table in this starter. Use a secrets manager and encrypted credential storage before production.
- Similarity results are candidate matches only. Thresholds must be calibrated on representative, lawfully collected data; human review is mandatory.
- Face recognition is not proof of identity. Maintain access controls, audit logs, retention/deletion policies, and documented authorization.
