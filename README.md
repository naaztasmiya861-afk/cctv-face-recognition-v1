# Vision Search — CCTV Face Recognition & Verification

An enterprise Next.js (App Router) surveillance face-recognition web application for real-time laptop webcam verification and uploaded video clip investigation against an enrolled personnel database. Neural face detection, facial landmark checks, and descriptor matching run locally in the browser via face-api.js, backed by Next.js REST API routes and JSON file persistence.

---

### Key Features

Officer Authentication (LoginScreen):

* Officer ID authentication (OFF-10482 / Vision@2026), demo Fill helper, password toggle, and sidebar Sign out.

Command Dashboard (DashboardTab):

* Live KPI summary cards, 2×2 Camera wall (CAM-01, CAM-02, CAM-03, and Live Camera), and Recent alerts.

Live Cameras (LiveCameraTab):
* Real-time webcam face verification with target selection, hidden reference until target chosen, 2500ms blink-hold smoothing, and live biometric inspectors.

Investigation (InvestigationTab):
* Upload MP4/WebM clips, select a target, scrub playback, verify faces with multi-layer false-positive filtering, and export logs via Export audit CSV.

Personnel Registry (PersonnelTab):
* 3-column personnel registry cards with portrait upload, in-browser 128-D face descriptor enrollment (/api/gallery), and profile removal.

Settings (SettingsTab):
* Configurable Recognition distance sliders (per device) and Officers and access controls (Active/Disabled toggles and Add officer).


### Option A: Direct Browser Launch (Instant, No Server Needed)
Simply open the `index.html` file in any modern web browser:
* Double-click `index.html` or open in Chrome/Edge/Firefox:
  `file:///C:/Users/Tasmiya%20Naaz/.gemini/antigravity/scratch/cctv-face-recognition-v1/index.html`

### Option B: Local Node.js Server
If you prefer running a local HTTP server:
```powershell
cd "C:\Users\Tasmiya Naaz\.gemini\antigravity\scratch\cctv-face-recognition-v1"
node server.js
```
Then navigate to: **`http://localhost:3000`** in your browser.

---

## 🛠️ Key Capabilities & Features Demonstrated in Prototype v1

1. **Multi-Camera CCTV Surveillance Workstation:**
   * Toggle between 3 historical camera feeds (`CAM-01`: Main Entrance, `CAM-02`: Secure Lab Corridor, `CAM-03`: Server Vault B1).
   * Interactive video scrubber, play/pause controls, and live CCTV HUD overlay (camera ID, frame timecodes, active tracklet counter).

2. **Authorized Personnel Gallery (Vector Database):**
   * Pre-enrolled profiles:
     * `AUTH_001`: **Dr. Elena Rostova** (Quantum Cryptography, Clearance Level 4)
     * `AUTH_002`: **Marcus Sterling** (Data Center Infrastructure, Clearance Level 3)
     * `AUTH_003`: **Amina Patel** (Security Operations Director, Clearance Level 5)
     * `AUTH_004`: **David Kim** (Senior Network Engineer, Clearance Level 2)
   * **Enroll New Individuals:** Add custom names, badge numbers, department, and clearance level to generate new 512-D L2-normalized feature embeddings dynamically.

3. **Batch Video Ingestion & Pipeline Engine:**
   * Configure **Frame Decimation** (downsampling 25 FPS down to 1–10 FPS, cutting processing load by 85%).
   * Configure **Quality Filtering Threshold** (MagFace score rejecting motion blur and extreme head angles).
   * Select **Tracklet Grouping Strategy** (ByteTrack top-2 quality pooling vs single-frame vs exhaustive).
   * Execute batch pipeline with live multi-stage metrics (Frames Decoded, Faces Detected, Tracklets Formed, Vector Searches, Matches Confirmed).

4. **Interactive Timeline & Sightings Stream:**
   * Visual multi-camera chronological track lanes.
   * Click any sighting card or timeline marker to **seek the video immediately to that exact second** with the identified individual highlighted in a green bounding box.
   * Confidence threshold filter slider (&ge; 65% for High Confidence Match, 50–64% for Review Candidate).

5. **Incident Audit Export:**
   * One-click export to CSV with incident ID, camera ID, person ID, department, confidence score, and timestamp.

---

## 📁 File Structure
```
cctv-face-recognition-v1/
├── index.html     # Single Page Application layout & surveillance HUD
├── styles.css     # Dark surveillance UI styling, timeline tracks, and cards
├── app.js         # Core computer vision simulator, ByteTracker, ArcFace math, UI controller
├── server.js      # Zero-dependency native Node.js HTTP server
└── README.md      # Documentation & quick start guide
```
