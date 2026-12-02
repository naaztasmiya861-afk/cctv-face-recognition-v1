# Vision Search — CCTV Face Recognition & Verification (Next.js)

An enterprise Next.js App Router web application for real-time webcam and uploaded video clip face verification against an enrolled personnel database using client-side neural models (`face-api.js`) and Next.js REST API storage.

---

## Quick Start

### Prerequisites
- **Node.js** 18+ (tested on Node.js v24) and **npm**

### Run Locally
```bash
git clone https://github.com/naaztasmiya861-afk/cctv-face-recognition-v1.git
cd cctv-face-recognition-v1
npm install
npm run dev
```
Or run in production mode:
```bash
npm run build
npm run start
```
Then open **`http://localhost:3000`** in your browser.

### Default Officer Sign-In
- **Officer ID:** `OFF-10482` (or `OFF-20931`)
- **Password:** `Vision@2026`
*(You can also click **Fill** on the sign-in card.)*

---

## Key Capabilities

1. **Officer Authentication (`LoginScreen`):**
   - Clean sign-in gate backed by the active/disabled officer registry managed in **Settings**.
   - Supports password visibility toggle, quick demo fill, and sidebar **Sign out**.

2. **Command Dashboard (`DashboardTab`):**
   - Live KPI overview (**Cameras online**, **Enrolled personnel**, **Sightings today**, **Not-found alerts**).
   - 2×2 **Camera wall** tiles (`CAM-01`, `CAM-02`, `CAM-03`, and **Live Camera**) plus **Recent alerts**.

3. **Live Cameras (`LiveCameraTab`):**
   - Dedicated laptop webcam verification with **Target** selection (`Auto-Scan All Enrolled` or specific individual).
   - Enrolled reference stays hidden until a target is chosen; smooth `2500ms` blink-hold prevents flickering.
   - Real-time side **Identity inspector** and full-width **Live Identity Verification Inspector**.

4. **Investigation (`InvestigationTab`):**
   - Upload MP4/WebM video clips via **Insert video clip**, choose a target profile, inspect bounding boxes/tracklets on canvas, scrub playback, and export sightings via **Export audit CSV**.
   - Multi-layer anti-false-positive verification: 68-landmark facial geometry check, color video pixel/skin-chrominance check, runner-up distance margin, and multi-scan confirmation before locking `TARGET FOUND (100%)`.
   - Bottom **Video Identity Verification Inspector** (`VIDEO FRAME SYNC`).

5. **Personnel Registry (`PersonnelTab`):**
   - Compact 3-column horizontal personnel cards displaying initials avatar, name, department, badge ID, clearance level, and deletion control.
   - **Enroll person** modal supports portrait photo upload and dynamic 128-D neural face descriptor extraction saved via `/api/gallery`.

6. **Settings (`SettingsTab`):**
   - **Recognition:** Configurable distance sliders saved per device (`Strict match distance`, `Video clip match distance`, `Live camera match distance`, and `Margin over runner-up`) applied live to the face matcher.
   - **Officers and access:** Enable/disable existing officer IDs or add new authorized officer accounts (`OFF-10482`, `OFF-20931`, `OFF-30777`, etc.).

---

## Project Structure

```text
cctv-face-recognition-v1/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── gallery/
│   │   │   │   ├── [id]/route.js       # DELETE /api/gallery/:id
│   │   │   │   └── route.js            # GET, POST /api/gallery
│   │   │   ├── reset-gallery/route.js  # POST /api/reset-gallery
│   │   │   └── sightings/route.js      # GET, POST /api/sightings
│   │   ├── globals.css                 # Application styling (white enterprise theme)
│   │   ├── layout.js                   # Root layout, fonts & face-api.js loader
│   │   └── page.js                     # Main Next.js client application entry
│   ├── components/
│   │   ├── DashboardTab.jsx
│   │   ├── InvestigationTab.jsx
│   │   ├── LiveCameraTab.jsx
│   │   ├── LoginScreen.jsx
│   │   ├── Modals.jsx
│   │   ├── PersonnelTab.jsx
│   │   ├── SettingsTab.jsx
│   │   └── Sidebar.jsx
│   └── lib/
│       ├── db.js                       # Server JSON read/write helpers
│       └── visionEngine.js             # NeuralFaceMatcher & workstation controller
├── public/
│   ├── models/                         # SSD MobileNet, TinyFace, Landmark 68, Recognition weights
│   └── vendor/face-api.js              # Client-side face detection & descriptor engine
├── database/
│   └── gallery.json                    # Persisted personnel database
├── next.config.mjs
├── jsconfig.json
└── package.json
```
