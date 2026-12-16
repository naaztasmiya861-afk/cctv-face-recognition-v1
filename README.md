# Vision Search — CCTV Historical Facial Recognition & Verification

A **Next.js 15 (App Router) + React 19** surveillance facial recognition web application for **historical CCTV video search**, **live webcam verification with liveness checks**, and **personnel identity management**, backed by **PostgreSQL** and in-browser **ONNX Runtime Web** neural inference.

---

## Core Face Recognition & Detection Stack

- **Face Detection:** **SCRFD** (`public/models/det_500m.onnx`) + **RetinaFace** (`public/models/retinaface_mnet025.onnx`) executed locally in the browser via `onnxruntime-web`, with 5-point landmark affine alignment (`112×112`).
- **Face Recognition:** **ArcFace** (`public/models/w600k_mbf.onnx`) generating **512-dimensional L2-normalized embeddings** compared using **cosine distance** (`1 - cosineSimilarity(u, v)`) with runner-up margin separation.

---

## Key Features

- **Officer Sign-In (`LoginScreen`):** Authenticated officer login backed by PostgreSQL (`OFF-10482` / `Vision@2026` default seed), demo **Fill** button, password visibility toggle, and sidebar **Sign out**.
- **Command Dashboard (`DashboardTab`):**
  - Live KPI cards (`Cameras online`, `Enrolled personnel`, `Sightings today`, `Not-found alerts`).
  - **Dynamic 2×2 Camera Wall (`CAM-01`, `CAM-02`, `CAM-03`, `Live Camera`):** Reflects real historical search and live camera outcomes (`Standby`, `Searching...`, matched name, `Review`, `NOT FOUND`, `LIVE FEED`, `Streaming`).
  - **Recent Alerts:** Persistent alert feed (PostgreSQL `search_alerts` + `localStorage`, up to 100 items) capturing results from both **Historical Video Searches** and **Live Camera** sessions.
- **Historical Video Search & Investigation (`InvestigationTab`):**
  - Upload single or multiple `MP4`, `WebM`, or `MOV` clips (supports multi-hour clips with `HH:MM:SS` duration display).
  - Select up to 3 enrolled targets (`#target-multi`) or upload an ad-hoc target photo.
  - Full-video historical search with configurable scan intervals (`0.5s`, `1s`, `2s`, `5s`), live progress bar, ETA remaining, and **Pause / Resume / Cancel** controls.
  - Clickable sighting windows and timestamp chips to jump straight to detected moments, plus **Export search CSV** and **Export PDF report**.
- **Live Camera Verification (`LiveCameraTab`):**
  - Real-time laptop webcam scanning using **ArcFace 512-D** with blink/head-turn **liveness verification**.
  - Side-by-side **Identity Inspector** comparing the live face crop against the enrolled reference photo.
  - Automatically records **FOUND** or **NOT FOUND** outcomes into Dashboard **Recent Alerts**.
- **Personnel Registry (`PersonnelTab`):** Enroll, inspect, and remove authorized personnel profiles with frontal portrait + multi-photo (`extraPhotos`) 512-D ArcFace embeddings stored in PostgreSQL (`/api/gallery`).
- **Settings (`SettingsTab`):** Tune matching distance thresholds (**Strict**, **Video clip**, **Live camera**, **Margin over runner-up**) via `/api/settings` and manage officer accounts (`Active` / `Disabled` / **Add officer**) via `/api/officers`.

---

## System Architecture

```text
+-----------------------------------------------------------------------+
|                       Browser (Client Layer)                          |
|  Next.js 15 / React 19 UI + HTML5 Canvas / Video                      |
|                                                                       |
|  LoginScreen | Sidebar | Dashboard | LiveCameras | Investigation       |
|  Personnel   | Settings | Modals                                      |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  | Vision Engine (src/lib/visionEngine.js)                         |  |
|  |  - NeuralFaceEngine (onnxruntime-web)                           |  |
|  |    * SCRFD (det_500m.onnx) + RetinaFace (retinaface_mnet025.onnx)|  |
|  |    * 5-Point Alignment (112x112) + ArcFace 512-D (w600k_mbf.onnx)|  |
|  |  - Historical multi-clip frame scanner (Pause / Resume / Cancel)|  |
|  |  - Live Camera liveness + Found/Not Found alert tracking        |  |
|  |  - PDF & CSV search report generation (src/lib/pdfReport.js)    |  |
|  +-----------------------------------------------------------------+  |
+-----------------------------------+-----------------------------------+
                                    | fetch("/api/...")
                                    v
+-----------------------------------------------------------------------+
|                   Next.js Server Layer (Node.js)                      |
|  src/app/api/                                                         |
|   - POST      /api/auth/login, /logout   -> Officer session auth      |
|   - GET       /api/auth/me               -> Current signed-in officer |
|   - GET/POST  /api/gallery, /[id]        -> Personnel CRUD            |
|   - POST      /api/reset-gallery         -> Clear personnel gallery   |
|   - GET/POST  /api/sightings             -> Recorded sightings        |
|   - GET/POST  /api/alerts                -> Recent Alerts history     |
|   - GET/POST  /api/settings              -> Recognition thresholds    |
|   - GET/POST/PATCH /api/officers         -> Officer access control    |
+-----------------------------------+-----------------------------------+
                                    | PostgreSQL (src/lib/db.js)
                                    v
+-----------------------------------------------------------------------+
|                         PostgreSQL Database                           |
|   - personnel                 (Profiles, photos & 512-D embeddings)   |
|   - officers                  (Officer accounts & password hashes)    |
|   - recognition_settings      (Distance & margin thresholds)          |
|   - sightings                 (Historical & live detection events)    |
|   - search_alerts             (Dashboard Recent Alerts history)       |
+-----------------------------------------------------------------------+
```

---

## How to Run Locally

### Prerequisites
- **Node.js** `18+`
- **PostgreSQL** (`DATABASE_URL` configured in `.env` or `.env.local` — see [`POSTGRESQL_SETUP.md`](./POSTGRESQL_SETUP.md))

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/naaztasmiya861-afk/cctv-face-recognition-v1.git
cd cctv-face-recognition-v1
npm install
```

### 2. Configure PostgreSQL
Add your PostgreSQL connection string to `.env.local`:
```env
DATABASE_URL="postgresql://<user>:<password>@localhost:5432/<dbname>"
```
Tables (`personnel`, `officers`, `recognition_settings`, `sightings`, `search_alerts`) are created automatically on startup (`getDb()` in `src/lib/db.js`), or can be initialized manually via:
```bash
npm run db:init
```

### 3. Start the Application
- **Development Mode:**
  ```bash
  npm run dev
  ```
- **Production Mode:**
  ```bash
  npm run build
  npm run start
  ```

### 4. Open in Browser
1. Open **`http://localhost:3000`**.
2. Sign in with the default officer account:
   - **Officer ID:** `OFF-10482` (or `OFF-20931`)
   - **Password:** `Vision@2026`

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticates an active officer and sets session cookie |
| `POST` | `/api/auth/logout` | Clears the current officer session |
| `GET` | `/api/auth/me` | Returns the authenticated officer profile |
| `GET` / `POST` | `/api/gallery` | Lists or upserts enrolled personnel profiles |
| `DELETE` | `/api/gallery/[id]` | Removes an enrolled person by ID |
| `POST` | `/api/reset-gallery` | Clears PostgreSQL personnel records |
| `GET` / `POST` | `/api/sightings` | Reads or stores sighting records (latest 500) |
| `GET` / `POST` | `/api/alerts` | Reads or saves Dashboard Recent Alerts (latest 100) |
| `GET` / `POST` | `/api/settings` | Reads or updates recognition threshold settings |
| `GET` / `POST` / `PATCH` | `/api/officers` | Lists, adds, or toggles officer access status |

---

## Project Structure

```text
cctv-face-recognition-v1/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── alerts/route.js          # GET, POST /api/alerts
│   │   │   ├── auth/                    # login, logout, me routes
│   │   │   ├── gallery/                 # GET, POST /api/gallery & DELETE /[id]
│   │   │   ├── officers/route.js        # Officer management routes
│   │   │   ├── reset-gallery/route.js   # POST /api/reset-gallery
│   │   │   ├── settings/route.js        # Recognition settings routes
│   │   │   └── sightings/route.js       # GET, POST /api/sightings
│   │   ├── globals.css                  # Application stylesheet
│   │   ├── layout.js                    # Root layout & ONNX Runtime setup
│   │   └── page.js                      # Main app view mounting React tabs & engine
│   ├── components/
│   │   ├── DashboardTab.jsx             # KPIs, 2x2 Camera Wall & Recent Alerts
│   │   ├── InvestigationTab.jsx         # Historical video search & CSV/PDF export
│   │   ├── LiveCameraTab.jsx            # Live webcam verification & liveness HUD
│   │   ├── LoginScreen.jsx              # Officer sign-in form
│   │   ├── Modals.jsx                   # Enroll person & Add officer modals
│   │   ├── PersonnelTab.jsx             # Enrolled personnel gallery cards
│   │   ├── SettingsTab.jsx              # Threshold sliders & officer access
│   │   └── Sidebar.jsx                  # Navigation sidebar & sign out
│   └── lib/
│       ├── auth.js                      # Session signing & password hashing
│       ├── db.js                        # PostgreSQL pool, schema & queries
│       ├── pdfReport.js                 # Historical search PDF report generator
│       └── visionEngine.js              # NeuralFaceEngine & CCTVVisionSearchApp
├── public/
│   └── models/
│       ├── det_500m.onnx                # SCRFD face detector
│       ├── retinaface_mnet025.onnx      # RetinaFace face detector
│       └── w600k_mbf.onnx               # ArcFace 512-D recognition model
├── database/
│   └── gallery.json                     # Legacy one-time personnel import seed
├── POSTGRESQL_SETUP.md                  # PostgreSQL setup instructions
├── netlify.toml                         # Netlify deployment configuration
├── next.config.mjs                      # Next.js configuration
├── package.json                         # Dependencies & npm scripts
└── README.md                            # Project documentation
```
