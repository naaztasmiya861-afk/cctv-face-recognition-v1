# Face Recognition Migration Guide: ResNet-34 Euclidean Distance to ArcFace 512-D Cosine Similarity

**Project:** CCTV Historical Facial Recognition & Sighting Search (`cctv-vision-search-nextjs`)  
**Migration Scope:** Browser Inference Engine, Empirical Evaluation Suite, UI Labels, and Backend AI Service Integration  

---

## 1. Executive Summary

This project originally matched faces in the browser using **`face-api.js` `faceRecognitionNet`** (a ResNet-34 model producing **128-dimensional embeddings** compared via **Euclidean distance**).

The recognition engine was converted to **ArcFace 512-D Cosine Similarity** while keeping the existing Next.js application, UI workflow, PostgreSQL persistence, liveness telemetry, and face/landmark detectors intact:

- **Standalone Browser / Static Deployment (`src/lib/visionEngine.js`):** Runs InsightFace MobileFaceNet ArcFace (**`w600k_mbf.onnx`**, `512-D`) directly inside the browser via **`onnxruntime-web`** (WASM), paired with explicit 5-point similarity alignment (`112x112`) and L2-normalized **Cosine Distance**.
- **Optional Python AI Service (`ai-service/`):** Uses InsightFace **`buffalo_l`** (`512-D` `normed_embedding`) with Next.js API proxies for enrollment, embedding extraction, search, and RTSP/video analysis.

---

## 2. Before vs. After Architecture Comparison

| Component | Previous Engine (`1e80cb6`) | Current ArcFace Engine (`bfb935f`) |
| --- | --- | --- |
| **Recognition Model (Browser)** | `face-api.js` `faceRecognitionNet` (`face_recognition_model.bin`) | InsightFace ArcFace `w600k_mbf.onnx` via `onnxruntime-web` (`^1.31.1`) |
| **Recognition Model (Backend AI Service)** | InsightFace `buffalo_l` scaffold | InsightFace `buffalo_l` + `/v1/embeddings/extract` & `DELETE /v1/personnel/{id}` |
| **Face & Landmark Detectors (Kept)** | `ssdMobilenetv1`, `tinyFaceDetector`, `faceLandmark68Net` | `ssdMobilenetv1`, `tinyFaceDetector`, `faceLandmark68Net` |
| **Embedding Dimensionality** | `128-D` (`Float32Array(128)`) | `512-D` L2-normalized unit vector (`Float32Array(512)`) |
| **Face Alignment Method** | Built-in `face-api.js` descriptor crop | Explicit 5-point similarity affine warp (`ARCFACE_REF_PTS`, `112x112` RGB) |
| **Tensor Input Preprocessing** | Managed internally by `faceRecognitionNet` | NCHW `[1, 3, 112, 112]` float32 RGB normalized via `(px - 127.5) / 127.5` |
| **Distance Metric** | `window.faceapi.euclideanDistance(u, v)` | Cosine Distance: `1 - cosineSimilarity(u, v)` |
| **Default Match Thresholds** | `STRICT_THRESHOLD = 0.46`, `MATCH_THRESHOLD = 0.52` | `STRICT_THRESHOLD = 0.46`, `MATCH_THRESHOLD = 0.56`, `LIVE_CAMERA_THRESHOLD = 0.60`, `MARGIN_THRESHOLD = 0.06` |
| **Vector Version Validation** | Accepted any stored vector array | Requires `vectorModel === "arcface_w600k_mbf_v1"` and `vector.length === 512` |

---

## 3. Mathematical Conversion

### Previous Metric: Euclidean Distance (128-D)
Two embeddings $u, v \in \mathbb{R}^{128}$ were compared by straight-line L2 distance:

$$d_{\text{euclidean}}(u, v) = \sqrt{\sum_{i=1}^{128} (u_i - v_i)^2}$$

### New Metric: L2-Normalized Cosine Distance (512-D ArcFace)
ArcFace is trained with an **Additive Angular Margin Loss** on a hypersphere, so identity discrimination depends on the angle between normalized vectors rather than vector magnitude.

1. **L2 Normalization** (`extractArcFaceFromPoints` in `src/lib/visionEngine.js`):

   $$\hat{u} = \frac{u}{\|u\|_2}, \quad \|u\|_2 = \sqrt{\sum_{i=1}^{512} u_i^2}$$

2. **Cosine Similarity & Cosine Distance** (`cosineSimilarity` / `cosineDistance`):

   $$\text{cosineSimilarity}(a, b) = \frac{a \cdot b}{\|a\|_2 \|b\|_2} \in [-1, 1]$$

   $$\text{cosineDistance}(a, b) = 1 - \max(-1, \min(1, \text{cosineSimilarity}(a, b))) \in [0, 2]$$

   - `0.0` indicates identical direction (perfect match).
   - `1.0` indicates orthogonal / unrelated embeddings.

3. **Decision Rule (`evaluateFaceAgainstTarget`):**
   - Computes cosine distance against every cached enrolled identity in `gallery`.
   - Sorts candidates by ascending distance (`best = scores[0]`, `second = scores[1]`).
   - Enforces detection quality (`detScore >= minMatchScore`), closest-identity dominance (`best.person.id === targetPerson.id`), distance thresholds (`STRICT_THRESHOLD` or `matchThreshold`), and runner-up separation (`second.dist - targetDist >= margin`).

---

## 4. Step-by-Step Implementation Details

### Step 1: Model & WASM Runtime Setup
- Added `"onnxruntime-web": "^1.31.1"` to `package.json`.
- Staged ONNX Runtime Web WASM assets under `public/ort/`:
  - `public/ort/ort.wasm.min.js`
  - `public/ort/ort-wasm-simd-threaded.mjs`
  - `public/ort/ort-wasm-simd-threaded.wasm`
- Staged the InsightFace MobileFaceNet ArcFace weights at `public/models/w600k_mbf.onnx` (`13,616,099` bytes).
- Loaded `/ort/ort.wasm.min.js` globally in `src/app/layout.js` via Next.js `<Script strategy="beforeInteractive" />` alongside `/vendor/face-api.js`.

### Step 2: Engine Replacement in `src/lib/visionEngine.js`
Inside `NeuralFaceEngine`:

1. **Session Initialization (`ensureLoaded`):**
   - Sets `window.ort.env.wasm.wasmPaths = "/ort/"` and `window.ort.env.wasm.numThreads = 1`.
   - Loads `InferenceSession.create("/models/w600k_mbf.onnx", { executionProviders: ["wasm"] })` in parallel with `tinyFaceDetector`, `ssdMobilenetv1`, and `faceLandmark68Net` (removing `faceRecognitionNet`).
2. **5-Point Similarity Face Alignment (`ARCFACE_REF_PTS`, `getFivePointLandmarks`, `computeSimilarityTransform`):**
   - Extracts 5 keypoints from the 68-point landmarks: left eye center, right eye center, nose tip, left mouth corner, and right mouth corner.
   - Fits a 2D similarity transform `(a, b, tx, ty)` to standard `112x112` ArcFace reference coordinates:
     - Left eye: `[38.2946, 51.6963]`
     - Right eye: `[73.5318, 51.5014]`
     - Nose tip: `[56.0252, 71.7366]`
     - Left mouth: `[41.5493, 92.3655]`
     - Right mouth: `[70.7299, 92.2041]`
   - Renders the warped crop onto `alignCanvas` (`112x112`), normalizes RGB channels with `(px - 127.5) / 127.5`, and runs serialized ONNX WASM inference via `runArcFaceSession()`.
3. **Serialized Queue (`_ortQueue`):**
   - Queues ONNX Runtime Web session executions sequentially (`_ortQueue`) to avoid concurrent WASM session conflicts.
4. **Legacy Vector Invalidation (`getCachedDescriptor`, `ensurePersonDescriptor`):**
   - Tags newly extracted ArcFace vectors with `person.vectorModel = "arcface_w600k_mbf_v1"`.
   - Ignores untagged legacy 512-element synthetic vectors in `gallery.json` / PostgreSQL so enrolled photos automatically extract real ArcFace embeddings on load.
5. **Non-Blocking Video Clip Scanning (`detectFacesFromVideo`, `startVideoScanLoop`, `loadCustomVideoClip`, `renderNeuralTrackedVideo`):**
   - Captures a static `frameCanvas` (`1280px` max width) per scan cycle so `yieldToUI()` between detector/WASM passes keeps video playback smooth.
   - Maps full-frame and zoomed 3×2 tile landmarks directly into `frameCanvas` coordinates (`extractArcFaceFromPoints`), eliminating duplicate `detectSingleFace` passes and frame drift.
   - Enforces texture/anatomy filtering and multi-window confirmation (`samples.length >= 2`, `span >= 0.25s`, `detScore >= 0.46`) before locking `confirmedClipMatch`.

### Step 3: Empirical Evaluation & UI Updates
- **`src/components/EvaluationTab.jsx`:**
  - Replaced Euclidean comparisons with `engine.cosineDistance(probeDesc, candDesc)` across the 5-condition robustness suite and external uploaded probe tests.
  - Updated UI copy and CSV export header (`ArcFaceCosineDistance`).
- **`src/components/InvestigationTab.jsx`, `src/components/LiveCameraTab.jsx`, `src/components/Modals.jsx`:**
  - Updated metric labels to `ArcFace 512-D Cosine`, HUD engine status to `ENGINE: ARCFACE_512D`, and enrollment photo hints to `512-D ArcFace embedding`.

### Step 4: Backend AI Service Alignment
- **`ai-service/app/recognition.py` & `ai-service/app/main.py`:**
  - Added `norm_box`, `ear`, and `yaw` fields to extracted face payloads.
  - Added `POST /v1/embeddings/extract` and `DELETE /v1/personnel/{person_id}`.
- **Next.js API Proxy Routes:**
  - Added `src/app/api/ai/embed/route.js` and `src/app/api/ai/personnel/[id]/route.js`.

---

## 5. Git Commit Timeline of the Conversion

| Commit | Summary |
| --- | --- |
| `8e77503` | Switch face recognition engine and evaluation to ArcFace 512-D cosine similarity via InsightFace AI service + API proxy routes |
| `2407e40` | Run standalone browser ArcFace 512-D cosine recognition via ONNX Runtime Web (`w600k_mbf.onnx` + `public/ort/`) |
| `905379d` | Ignore untagged legacy vectors so enrolled photos always extract real 512-D ArcFace embeddings |
| `6e53e24` | Prevent UI and playback stalls during uploaded video ArcFace scanning (`yieldToUI`, throttling, background gallery prewarm) |
| `d229031` | Freeze `frameCanvas` per scan and map 5-point landmarks directly for zoomed street tiles |
| `eb1d85b` | Increase multi-face detection capacity (`maxResults: 15`, `maxEmbeds: 10`) |
| `bfb935f` | Eliminate background wall false positives and single-frame false match locks |

---

## 6. Verification Checklist
- Confirm `public/models/w600k_mbf.onnx` and `public/ort/` files are deployed with the app.
- Run `npm run build` (`17/17` routes build cleanly).
- Verify header status badge reaches **`ArcFace 512-D Ready`**.
- Verify enrolled gallery entries automatically compute and cache `vectorModel: "arcface_w600k_mbf_v1"` (`512` floats) and match accurately across **Live Cameras**, **Investigation**, and **Evaluation**.
