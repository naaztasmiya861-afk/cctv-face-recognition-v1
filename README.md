# Updated AI backend (added)

This update preserves the original Next.js dashboard and adds a separate Python AI service.

## Database change

The Next.js application database has been migrated from SQLite to PostgreSQL. PostgreSQL stores personnel, officers, recognition settings and sightings. The legacy `database/gallery.json` file is retained only as a one-time import seed when the PostgreSQL personnel table is empty.

Setup instructions: see [`POSTGRESQL_SETUP.md`](./POSTGRESQL_SETUP.md).

## New target architecture

- Existing UI: Next.js 15 + React 19 (preserved)
- AI API: Python + FastAPI
- Detection/recognition: SCRFD detector + ArcFace-based InsightFace model pack (only after model licensing is verified)
- Runtime/video: ONNX Runtime + OpenCV + FFmpeg
- Production data store: PostgreSQL + pgvector
- Camera input: RTSP/RTSPS
- New authenticated Next.js proxy routes: `/api/ai/health`, `/api/ai/search`, `/api/ai/personnel/enroll`, `/api/ai/videos/analyze`

## Run the new services

1. Install Docker Desktop.
2. Copy root `.env.example` to `.env`; change the database password in both variables.
3. Follow `ai-service/README.md` for obtaining and placing properly licensed model weights.
4. Start services with `npm run ai:up`.
5. Open `http://localhost:8000/health` and `http://localhost:8000/docs`.
6. Run the existing web app separately with `npm install` and `npm run dev`.

The Settings screen now includes an AI service health panel. The browser calls authenticated Next.js routes; the AI service key stays server-side.

## Important migration status

This is an additive backend foundation, not a claim that every existing browser workflow has already been migrated. The existing `src/lib/visionEngine.js` and `face-api.js` prototype still power the current Personnel/Live Camera/Investigation UI. The new Python service has real inference endpoints, historical-video processing and RTSP worker endpoints, but the existing UI's enrollment and camera/video workflows still need to be connected to those endpoints and tested with authorized model weights and real cameras. The current Next.js application now uses PostgreSQL for personnel, officers, recognition settings and sightings. The Python AI service also uses the same PostgreSQL database for its separate AI tables and pgvector embeddings. See `POSTGRESQL_SETUP.md` for setup and optional SQLite migration instructions.

# Vision Search — CCTV Face Recognition & Verification

An enterprise **Next.js (App Router)** surveillance face-recognition web application for real-time laptop webcam verification and uploaded video clip investigation against an enrolled personnel database. Neural face detection, facial landmark checks, and descriptor matching run locally in the browser via `face-api.js`, backed by Next.js REST API routes and PostgreSQL persistence.

---

## Key Features

- **Officer Login (`LoginScreen`):** Officer ID authentication (`OFF-10482` / `Vision@2026`), demo **Fill** helper, password toggle, and sidebar **Sign out**.
- **Command Dashboard (`DashboardTab`):** Live KPI summary cards, 2×2 **Camera wall** (`CAM-01`, `CAM-02`, `CAM-03`, and **Live Camera**), and **Recent alerts**.
- **Live Cameras (`LiveCameraTab`):** Real-time webcam face verification with target selection, hidden reference until target chosen, `2500ms` blink-hold smoothing, and live biometric inspectors.
- **Investigation (`InvestigationTab`):** Upload `MP4`/`WebM` clips, select a target, scrub playback, verify faces with multi-layer false-positive filtering, and export logs via **Export audit CSV**.
- **Personnel (`PersonnelTab`):** 3-column personnel registry cards with portrait upload, in-browser 128-D face descriptor enrollment (`/api/gallery`), and profile removal.
- **Settings (`SettingsTab`):** Configurable **Recognition** distance sliders (per device) and **Officers and access** controls (`Active`/`Disabled` toggles and **Add officer**).

---

## System Architecture

```text
+-----------------------------------------------------------------------+
|                       Browser (Client Layer)                          |
|  Next.js React UI ("use client" components) + HTML5 Canvas / Video    |
|                                                                       |
|  LoginScreen | Sidebar | Dashboard | LiveCameras | Investigation       |
|  Personnel   | Settings | Modals                                      |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  | Vision Engine (src/lib/visionEngine.js)                         |  |
|  |  - Auth & Officer Access Store (localStorage + sessionStorage)  |  |
|  |  - Recognition Threshold Store (localStorage)                   |  |
|  |  - NeuralFaceMatcher (public/vendor/face-api.js)                |  |
|  |    * SSD MobileNet v1 / TinyFace / 68-Landmarks / 128-D Vectors |  |
|  |    * Model Weights served from /public/models/                  |  |
|  +-----------------------------------------------------------------+  |
+-----------------------------------+-----------------------------------+
                                    | fetch("/api/...")
                                    v
+-----------------------------------------------------------------------+
|                   Next.js Server Layer (Node.js)                      |
|  src/app/api/                                                         |
|   - GET, POST  /api/gallery        -> Read / Upsert personnel         |
|   - DELETE     /api/gallery/[id]   -> Remove enrolled person          |
|   - POST       /api/reset-gallery  -> Clear personnel records in PostgreSQL     |
|   - GET, POST  /api/sightings      -> Read / Store sighting records   |
+-----------------------------------+-----------------------------------+
                                    | PostgreSQL (src/lib/db.js)
                                    v
+-----------------------------------------------------------------------+
|                         PostgreSQL Database                            |
|   - personnel                 (Enrolled profiles & descriptors)       |
|   - officers                  (Officer accounts and password hashes)  |
|   - recognition_settings      (Recognition thresholds)               |
|   - sightings                 (Recorded sighting events)               |
+-----------------------------------------------------------------------+
```

---

## End-to-End Working Flow

### 1. Officer Sign-In & Session Initialization
1. App opens on **Sign in** (`LoginScreen`).
2. `initAuth()` loads the officer list from `localStorage` (`cctv_officers_access`, seeding `OFF-10482`, `OFF-20931`, and disabled `OFF-30777`).
3. Validating credentials checks that the Officer ID exists, is `active: true`, and matches the password (`Vision@2026` by default).
4. Once authenticated, `initGalleryDatabase()` fetches enrolled profiles from `GET /api/gallery` (falling back to `localStorage` if offline) and pre-warms neural descriptors in memory.

### 2. Personnel Enrollment Flow
1. Open **Personnel** -> click **Enroll person**.
2. Upload a frontal portrait image (`JPG`/`PNG`), enter Name, Badge ID, Department, Clearance Level, and avatar accent color.
3. `NeuralFaceMatcher.ensurePersonDescriptor()` detects the face in the portrait (with padded/upscaled fallback if needed) and computes a 128-D face descriptor.
4. `POST /api/gallery` saves the profile into the PostgreSQL `personnel` table, and the target dropdowns across **Live Cameras** and **Investigation** update automatically.

### 3. Live Camera Verification Flow
1. Open **Live Cameras** -> select a **Target** (optional) -> click **Start camera**.
2. Without a target selected, the enrolled reference slot remains blank/standby.
3. With a target selected, `startVideoScanLoop()` captures webcam frames onto an offscreen canvas (`minConfidence: 0.28`, `enhanceContrast: true`), extracts faces + 68 landmarks + 128-D descriptors, and compares Euclidean distances against the gallery using `LIVE_CAMERA_THRESHOLD` (default `0.58`) and `MARGIN_THRESHOLD` (default `0.06`).
4. Confirmed hits trigger a **green** `TARGET FOUND (100%)` bounding box and hold smoothly across brief blinks (`2500ms`); non-matching faces show **red** `NOT FOUND (0%)`.

### 4. Uploaded Video Investigation & Anti-False-Positive Flow
1. Open **Investigation** -> choose a **Target** -> upload an `MP4`/`WebM` file via **Insert video clip**. (Video scanning remains in standby until both a target and video clip are ready.)
2. `detectFacesFromVideo()` scans both the resized full frame (`minConfidence: 0.60`) and overlapping **3×2 native-resolution zoomed tiles** (`minConfidence: 0.66`) to spot distant pedestrians cleanly.
3. Each candidate bounding box passes **four validation gates**:
   - **Aspect & Box Size:** Valid aspect ratio (`0.55–1.38`) and minimum box height (`>= 26px`).
   - **68-Point Landmark Anatomy:** Validates horizontal eye separation, nose position below eyes, and mouth below nose.
   - **Pixel & Skin Chrominance Check (`hasValidFacePixels`):** On color videos, verifies interior luminance contrast (`stdDev >= 10`) and warm skin-tone presence (`>= 16%`), rejecting sneakers, pavement, poles, and text signs.
   - **Distance + Runner-Up Margin + Multi-Scan Lock:** Compares distance against `MATCH_THRESHOLD` (`0.52`) / `STRICT_THRESHOLD` (`0.46`) with runner-up separation (`MARGIN_THRESHOLD`), and requires **3 distinct scan frames** (`scanSeq`) spanning `>= 0.25s` before locking `TARGET FOUND (100%)`.

### 5. Settings & Dynamic Threshold Tuning
- Adjusting sliders under **Settings -> Recognition** and clicking **Save settings** updates `STRICT_THRESHOLD`, `MATCH_THRESHOLD`, `LIVE_CAMERA_THRESHOLD`, and `MARGIN_THRESHOLD` on the live `NeuralFaceMatcher` and persists them in `localStorage` (`cctv_recognition_settings`).

---

## How to Run Locally

### Prerequisites
- **Node.js** `18+` (tested with Node.js `v24.15.0`)
- **npm** `9+`

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/naaztasmiya861-afk/cctv-face-recognition-v1.git
cd cctv-face-recognition-v1
npm install
```

### 2. Start the Application
- **Development Mode** (hot reload):
  ```bash
  npm run dev
  ```
- **Production Mode** (optimized build):
  ```bash
  npm run build
  npm run start
  ```

### 3. Open in Browser
1. Navigate to **`http://localhost:3000`**
2. Sign in with:
   - **Officer ID:** `OFF-10482` (or `OFF-20931`)
   - **Password:** `Vision@2026`
3. Hard refresh (`Ctrl + F5`) if updating from an older cached build.

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/gallery` | Returns enrolled personnel profiles from PostgreSQL |
| `POST` | `/api/gallery` | Upserts a newly enrolled profile or saves the full gallery array |
| `DELETE` | `/api/gallery/[id]` | Deletes an enrolled person by ID from PostgreSQL |
| `POST` | `/api/reset-gallery` | Clears PostgreSQL personnel records |
| `GET` | `/api/sightings` | Returns stored sighting logs from PostgreSQL |
| `POST` | `/api/sightings` | Stores a sighting entry (keeps latest 500 records) |

---

## Project Structure

```text
cctv-face-recognition-v1/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── gallery/
│   │   │   │   ├── [id]/route.js        # DELETE /api/gallery/:id
│   │   │   │   └── route.js             # GET, POST /api/gallery
│   │   │   ├── reset-gallery/route.js   # POST /api/reset-gallery
│   │   │   └── sightings/route.js       # GET, POST /api/sightings
│   │   ├── globals.css                  # Light enterprise stylesheet
│   │   ├── layout.js                    # Root layout, fonts & face-api.js script
│   │   └── page.js                      # Main app view mounting React tabs & engine
│   ├── components/
│   │   ├── DashboardTab.jsx             # KPIs, 2x2 Camera Wall & Recent alerts
│   │   ├── InvestigationTab.jsx         # Video clip verification & CSV audit export
│   │   ├── LiveCameraTab.jsx            # Real-time webcam detection & inspectors
│   │   ├── LoginScreen.jsx              # Officer sign-in screen
│   │   ├── Modals.jsx                   # Enroll person & Add officer modals
│   │   ├── PersonnelTab.jsx             # 3-column horizontal personnel registry cards
│   │   ├── SettingsTab.jsx              # Recognition distance sliders & Officer access
│   │   └── Sidebar.jsx                  # Primary sidebar navigation & Sign out
│   └── lib/
│       ├── db.js                        # PostgreSQL connection, schema and data access
│       └── visionEngine.js              # NeuralFaceMatcher & CCTVVisionSearchApp engine
├── public/
│   ├── models/                          # face-api.js neural model weights & manifests
│   └── vendor/
│       └── face-api.js                  # Browser face detection & 128-D vector library
├── database/
│   └── gallery.json                     # Legacy one-time personnel import seed
├── next.config.mjs                      # Next.js configuration
├── jsconfig.json                        # Path alias (@/* -> ./src/*)
├── package.json                         # Dependencies & npm scripts
└── README.md                            # Project documentation
```
