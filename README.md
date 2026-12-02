# Vision Search — CCTV Face Recognition & Verification

An enterprise **Next.js (App Router)** surveillance face-recognition web application for real-time laptop webcam verification and uploaded video clip investigation against an enrolled personnel database. Neural face detection, facial landmark checks, and descriptor matching run locally in the browser via `face-api.js`, backed by Next.js REST API routes and JSON file persistence.

---

## Key Features

- **Officer Authentication (`LoginScreen`):**
  - Sign-in gate (`OFF-10482` / `Vision@2026` by default) integrated with the **Officers and access** registry.
  - Supports password show/hide toggle, quick **Fill** helper, session storage tracking (`sessionStorage`), and sidebar **Sign out**.
- **Command Dashboard (`DashboardTab`):**
  - Live summary KPIs (**Cameras online**, **Enrolled personnel**, **Sightings today**, **Not-found alerts**).
  - Interactive **2×2 Camera wall** (`CAM-01 Main HQ Entrance`, `CAM-02 Secure Lab Corridor`, `CAM-03 Server Vault B1`, and **Live Camera**) plus **Recent alerts**.
- **Live Cameras (`LiveCameraTab`):**
  - Live laptop webcam stream (`navigator.mediaDevices`) with target selection (**Auto-Scan All Enrolled** or a specific enrolled person).
  - Keeps the enrolled reference panel hidden until a target is chosen.
  - `2500ms` blink-hold smoothing (`liveMatchHold`) prevents brief blinks or head movement from dropping a confirmed match.
  - Side **Identity inspector** + bottom **Live Identity Verification Inspector** (`LIVE FRAME SYNC`).
- **Investigation (`InvestigationTab`):**
  - Upload surveillance clips (`MP4` / `WebM`) via **Insert video clip**, pick a target person, scrub/pause/restart playback, view real-time bounding boxes & tracklets, and download verified logs via **Export audit CSV**.
  - Multi-layer anti-false-positive pipeline for uploaded clips so non-face objects (signs, pavement, shoes) or unregistered people report **NOT FOUND (0%)**.
  - Side **Identity inspector** + bottom **Video Identity Verification Inspector** (`VIDEO FRAME SYNC`).
- **Personnel Registry (`PersonnelTab`):**
  - Clean 3-column horizontal personnel cards showing initials avatar, full name, department, badge ID, and clearance level.
  - **Enroll person** modal (`Modals`) uploads a portrait photo, extracts its neural face descriptor in-browser, and persists the profile via `/api/gallery`.
- **Settings (`SettingsTab`):**
  - **Recognition:** Tune matching strictness sliders saved per device (`Strict match distance`, `Video clip match distance`, `Live camera match distance`, and `Margin over runner-up`).
  - **Officers and access:** Add officer accounts and toggle `Active` / `Disabled` access (`OFF-10482`, `OFF-20931`, `OFF-30777`) with built-in lockout protection keeping at least one active officer.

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
|   - POST       /api/reset-gallery  -> Clear database/gallery.json     |
|   - GET, POST  /api/sightings      -> Read / Store sighting records   |
+-----------------------------------+-----------------------------------+
                                    | fs (src/lib/db.js)
                                    v
+-----------------------------------------------------------------------+
|                     Local File Storage (database/)                    |
|   - database/gallery.json      (Enrolled profiles & metadata)         |
|   - database/sightings.json    (Recorded sighting events)             |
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
4. `POST /api/gallery` saves the profile into `database/gallery.json`, and the target dropdowns across **Live Cameras** and **Investigation** update automatically.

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
| `GET` | `/api/gallery` | Returns enrolled personnel profiles from `database/gallery.json` |
| `POST` | `/api/gallery` | Upserts a newly enrolled profile or saves the full gallery array |
| `DELETE` | `/api/gallery/[id]` | Deletes an enrolled person by ID from `database/gallery.json` |
| `POST` | `/api/reset-gallery` | Clears `database/gallery.json` |
| `GET` | `/api/sightings` | Returns stored sighting logs from `database/sightings.json` |
| `POST` | `/api/sightings` | Appends a sighting entry (keeps latest 500 records) |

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
│       ├── db.js                        # Safe JSON read/write helpers for database/
│       └── visionEngine.js              # NeuralFaceMatcher & CCTVVisionSearchApp engine
├── public/
│   ├── models/                          # face-api.js neural model weights & manifests
│   └── vendor/
│       └── face-api.js                  # Browser face detection & 128-D vector library
├── database/
│   └── gallery.json                     # Enrolled personnel database
├── next.config.mjs                      # Next.js configuration
├── jsconfig.json                        # Path alias (@/* -> ./src/*)
├── package.json                         # Dependencies & npm scripts
└── README.md                            # Project documentation
```
