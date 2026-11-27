/**
 * CCTV Historical Facial Recognition & Sighting Search
 * Working Prototype v1.0 Engine
 */

// --- 1. Enrolled Authorized Personnel Gallery (Vector Database) ---
const INITIAL_GALLERY = [
  {
    id: "AUTH_001",
    name: "Dr. Elena Rostova",
    badge: "SEC-8821",
    dept: "Quantum Cryptography",
    clearance: "Level 4",
    color: "#3b82f6",
    initials: "ER",
    baseFeatureSeed: 101, // Deterministic feature signature
    enrolledAt: "2026-09-12 09:30 IST",
    photosCount: 3
  },
  {
    id: "AUTH_002",
    name: "Marcus Sterling",
    badge: "FAC-3490",
    dept: "Data Center Infrastructure",
    clearance: "Level 3",
    color: "#10b981",
    initials: "MS",
    baseFeatureSeed: 202,
    enrolledAt: "2026-10-04 14:15 IST",
    photosCount: 4
  },
  {
    id: "AUTH_003",
    name: "Amina Patel",
    badge: "DIR-0012",
    dept: "Security Operations Director",
    clearance: "Level 5",
    color: "#8b5cf6",
    initials: "AP",
    baseFeatureSeed: 303,
    enrolledAt: "2026-08-20 11:00 IST",
    photosCount: 5
  },
  {
    id: "AUTH_004",
    name: "David Kim",
    badge: "NET-5519",
    dept: "Senior Network Engineer",
    clearance: "Level 2",
    color: "#f59e0b",
    initials: "DK",
    baseFeatureSeed: 404,
    enrolledAt: "2026-11-01 16:45 IST",
    photosCount: 3
  }
];

// --- 2. Camera Metadata & Historical Video Schedules ---
const CAMERAS = {
  "cam-02": {
    id: "cam-02",
    name: "CAM-02 (Secure Lab Corridor)",
    location: "Building B, Restricted 3F",
    duration: 45, // seconds
    lighting: "cyan",
    events: [
      { personId: "AUTH_001", name: "Dr. Elena Rostova", start: 6, end: 15, xStart: 0.1, xEnd: 0.9, y: 0.45, speed: 0.08, seed: 101 },
      { personId: "UNKNOWN_91", name: "Unidentified Delivery", start: 18, end: 26, xStart: 0.85, xEnd: 0.15, y: 0.5, speed: 0.09, seed: 991 },
      { personId: "AUTH_003", name: "Amina Patel", start: 30, end: 41, xStart: 0.15, xEnd: 0.8, y: 0.42, speed: 0.06, seed: 303 }
    ]
  },
  "cam-01": {
    id: "cam-01",
    name: "CAM-01 (Main HQ Entrance)",
    location: "Main Lobby & Turnstiles",
    duration: 45,
    lighting: "neutral",
    events: [
      { personId: "AUTH_004", name: "David Kim", start: 4, end: 14, xStart: 0.2, xEnd: 0.75, y: 0.48, speed: 0.07, seed: 404 },
      { personId: "AUTH_002", name: "Marcus Sterling", start: 16, end: 27, xStart: 0.8, xEnd: 0.2, y: 0.44, speed: 0.06, seed: 202 },
      { personId: "AUTH_001", name: "Dr. Elena Rostova", start: 32, end: 42, xStart: 0.15, xEnd: 0.85, y: 0.46, speed: 0.07, seed: 101 }
    ]
  },
  "cam-03": {
    id: "cam-03",
    name: "CAM-03 (Server Vault B1)",
    location: "Sub-Basement Racks",
    duration: 45,
    lighting: "dark",
    events: [
      { personId: "AUTH_002", name: "Marcus Sterling", start: 8, end: 22, xStart: 0.3, xEnd: 0.7, y: 0.5, speed: 0.03, seed: 202 },
      { personId: "AUTH_003", name: "Amina Patel", start: 26, end: 38, xStart: 0.75, xEnd: 0.25, y: 0.48, speed: 0.04, seed: 303 }
    ]
  }
};

// --- 3. Core Vision Simulation & Math Utilities ---
class VisionMath {
  // Generate deterministic 512-D pseudo-ArcFace vector
  static generateEmbedding(seed, noiseVariance = 0.05) {
    const vector = [];
    let norm = 0;
    for (let i = 0; i < 512; i++) {
      // Deterministic PRNG component
      const raw = Math.sin(seed * (i + 1)) * Math.cos((seed + i) * 1.5);
      const noise = (Math.random() - 0.5) * noiseVariance;
      const val = raw + noise;
      vector.push(val);
      norm += val * val;
    }
    // L2 Normalization (unit length)
    const length = Math.sqrt(norm);
    return vector.map(v => v / length);
  }

  // Cosine Similarity between two L2-normalized vectors (Dot product)
  static cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
    let dot = 0;
    for (let i = 0; i < vecA.length; i++) {
      dot += vecA[i] * vecB[i];
    }
    return Math.max(0, Math.min(1, dot));
  }
}

// --- 4. Main Application Controller ---
class CCTVVisionSearchApp {
  constructor() {
    this.gallery = [...INITIAL_GALLERY];
    this.gallery.forEach(p => {
      p.vector = VisionMath.generateEmbedding(p.baseFeatureSeed, 0.0);
    });

    this.currentCamId = "cam-02";
    this.currentTime = 0;
    this.isPlaying = true;
    this.customVideoElement = null;
    this.isCustomVideo = false;

    // Detection & Sighting Store
    this.allSightings = [];
    this.filteredSightings = [];
    this.minConfidence = 0.65;
    this.filterPersonId = "all";

    // Tracklet State
    this.activeTracks = new Map();
    this.nextTrackId = 100;

    // Viewport & Rendering
    this.canvas = document.getElementById("cctv-viewport");
    this.ctx = this.canvas.getContext("2d");
    this.videoElem = document.getElementById("cctv-video");

    this.lastFrameTimestamp = performance.now();
    this.animFrameId = null;

    this.initUI();
    this.runInitialBatchIndexing();
    this.renderGalleryCards();
    this.renderTimelineTracks();
    this.startPlaybackLoop();
  }

  initUI() {
    // Tab Switching
    document.querySelectorAll(".nav-tab").forEach(tabBtn => {
      tabBtn.addEventListener("click", () => {
        document.querySelectorAll(".nav-tab").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));

        tabBtn.classList.add("active");
        const targetId = tabBtn.getAttribute("data-tab");
        document.getElementById(targetId).classList.add("active");
      });
    });

    // Camera Selector
    const camSelect = document.getElementById("cam-selector");
    camSelect.addEventListener("change", (e) => {
      this.currentCamId = e.target.value;
      this.currentTime = 0;
      document.getElementById("current-cam-badge").innerText = CAMERAS[this.currentCamId].name;
      this.renderTimelineTracks();
    });

    // Play/Pause & Reset
    const playBtn = document.getElementById("btn-toggle-play");
    playBtn.addEventListener("click", () => {
      this.isPlaying = !this.isPlaying;
      playBtn.innerText = this.isPlaying ? "Pause" : "Play";
    });

    document.getElementById("btn-reset-video").addEventListener("click", () => {
      this.currentTime = 0;
      this.updateScrubber();
    });

    // Scrubber
    const scrubber = document.getElementById("video-scrubber");
    scrubber.addEventListener("input", (e) => {
      const duration = CAMERAS[this.currentCamId].duration;
      this.currentTime = (parseFloat(e.target.value) / 100) * duration;
    });

    // Filters
    const confSlider = document.getElementById("filter-confidence");
    confSlider.addEventListener("input", (e) => {
      this.minConfidence = parseFloat(e.target.value);
      document.getElementById("conf-val").innerText = `${Math.round(this.minConfidence * 100)}%`;
      this.applyFilters();
    });

    const personFilter = document.getElementById("filter-person");
    personFilter.addEventListener("change", (e) => {
      this.filterPersonId = e.target.value;
      this.applyFilters();
    });

    // Batch Processing Config Controls
    const fpsSlider = document.getElementById("sampling-fps");
    fpsSlider.addEventListener("input", (e) => {
      document.getElementById("sampling-fps-display").innerText = `${e.target.value} FPS`;
    });

    const qualSlider = document.getElementById("quality-threshold");
    qualSlider.addEventListener("input", (e) => {
      document.getElementById("quality-val").innerText = `${e.target.value} Score`;
    });

    // Video Source Toggle
    document.querySelectorAll("input[name='video-src-type']").forEach(radio => {
      radio.addEventListener("change", (e) => {
        const dropzone = document.getElementById("custom-file-upload-box");
        if (e.target.value === "custom") {
          dropzone.style.display = "block";
        } else {
          dropzone.style.display = "none";
          this.isCustomVideo = false;
        }
      });
    });

    // Custom File Input
    const fileInput = document.getElementById("video-file-input");
    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const url = URL.createObjectURL(file);
        this.videoElem.src = url;
        this.isCustomVideo = true;
        this.videoElem.play();
        document.getElementById("current-cam-badge").innerText = `CUSTOM: ${file.name.slice(0, 24)}`;
      }
    });

    // Run Batch Pipeline Button
    document.getElementById("btn-run-batch-pipeline").addEventListener("click", () => {
      this.executeBatchPipeline();
    });

    // Enrollment Modal
    const modal = document.getElementById("enroll-modal");
    document.getElementById("btn-open-enroll-modal").addEventListener("click", () => {
      modal.style.display = "flex";
    });
    document.getElementById("btn-close-modal").addEventListener("click", () => {
      modal.style.display = "none";
    });
    document.getElementById("btn-cancel-enroll").addEventListener("click", () => {
      modal.style.display = "none";
    });

    // Enrollment Form Submit
    document.getElementById("enroll-form").addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleEnrollment();
      modal.style.display = "none";
    });

    // Export Incident Audit Log
    document.getElementById("btn-export-audit").addEventListener("click", () => {
      this.exportAuditLogCSV();
    });
  }

  // --- 5. Enrollment Handler ---
  handleEnrollment() {
    const name = document.getElementById("enroll-name").value.trim();
    const badge = document.getElementById("enroll-badge").value.trim();
    const dept = document.getElementById("enroll-dept").value.trim();
    const clearance = document.getElementById("enroll-clearance").value;
    const color = document.querySelector("input[name='avatar-color']:checked").value;

    const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
    const newId = `AUTH_${String(this.gallery.length + 1).padStart(3, "0")}`;
    const seed = Math.floor(Math.random() * 800) + 100;

    const newPerson = {
      id: newId,
      name,
      badge,
      dept,
      clearance,
      color,
      initials,
      baseFeatureSeed: seed,
      enrolledAt: "Just now (Live)",
      photosCount: 3,
      vector: VisionMath.generateEmbedding(seed, 0.0)
    };

    this.gallery.push(newPerson);
    document.getElementById("gallery-count").innerText = this.gallery.length;

    // Refresh Person Filter Dropdown
    const filterSelect = document.getElementById("filter-person");
    const opt = document.createElement("option");
    opt.value = newId;
    opt.innerText = name;
    filterSelect.appendChild(opt);

    this.renderGalleryCards();
    alert(`Successfully generated 512-D ArcFace normalized embedding and enrolled: ${name} (${badge})`);
  }

  // --- 6. Batch Pipeline Simulation Engine ---
  runInitialBatchIndexing() {
    this.allSightings = [];

    // Pre-index multi-camera historical feeds
    Object.keys(CAMERAS).forEach(camKey => {
      const cam = CAMERAS[camKey];
      cam.events.forEach((ev, idx) => {
        // Find if in gallery
        const matchedPerson = this.gallery.find(p => p.id === ev.personId);
        let matchScore = 0.35; // default unknown

        if (matchedPerson) {
          // Generate similarity with natural variance (0.78 - 0.94)
          matchScore = 0.78 + (Math.sin(ev.seed * 3) * 0.12) + (Math.random() * 0.05);
        } else {
          matchScore = 0.42 + (Math.random() * 0.1);
        }
        matchScore = Math.min(0.96, Math.max(0.35, matchScore));

        const sighting = {
          id: `SIGHT_${camKey}_${idx}_${Math.floor(Math.random()*1000)}`,
          camId: camKey,
          camName: cam.name,
          personId: ev.personId,
          name: matchedPerson ? matchedPerson.name : "Unidentified Subject",
          dept: matchedPerson ? matchedPerson.dept : "Unverified",
          clearance: matchedPerson ? matchedPerson.clearance : "None",
          confidence: matchScore,
          isAuthorized: !!matchedPerson && matchScore >= 0.65,
          timestampSeconds: ev.start + 1.5,
          start: ev.start,
          end: ev.end,
          formattedTime: `2026-11-27 14:15:${String(Math.floor(ev.start + 12)).padStart(2, "0")} IST`,
          color: matchedPerson ? matchedPerson.color : "#64748b",
          initials: matchedPerson ? matchedPerson.initials : "??"
        };

        this.allSightings.push(sighting);
      });
    });

    // Populate filter dropdown
    const filterSelect = document.getElementById("filter-person");
    filterSelect.innerHTML = `<option value="all">All Enrolled Persons</option>`;
    this.gallery.forEach(p => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.innerText = p.name;
      filterSelect.appendChild(opt);
    });

    this.applyFilters();
  }

  executeBatchPipeline() {
    const progressBox = document.getElementById("pipeline-progress");
    const progressBar = document.getElementById("pipeline-progress-fill");
    const statusText = document.getElementById("pipeline-status-text");

    progressBox.style.display = "block";
    progressBar.style.width = "0%";
    statusText.innerText = "Initializing NVDEC Hardware Decoder...";

    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      progressBar.style.width = `${progress}%`;

      document.getElementById("metric-decoded").innerText = Math.round(progress * 108);
      document.getElementById("metric-faces").innerText = Math.round(progress * 42);
      document.getElementById("metric-tracklets").innerText = Math.round(progress * 18);
      document.getElementById("metric-vectors").innerText = Math.round(progress * 18);
      document.getElementById("metric-matches").innerText = Math.round(progress * 0.08 * this.allSightings.length);

      if (progress === 30) statusText.innerText = "Running SCRFD Face Detector (3 FPS downsampled)...";
      if (progress === 60) statusText.innerText = "Extracting MagFace Quality Crops & ByteTrack tracklets...";
      if (progress === 80) statusText.innerText = "Querying Vector Engine (512-D Cosine Search)...";

      if (progress >= 100) {
        clearInterval(interval);
        statusText.innerText = "Batch Pipeline Completed: All sightings indexed to ClickHouse/PostgreSQL.";
        this.runInitialBatchIndexing();
        this.renderTimelineTracks();
        setTimeout(() => {
          // Switch to investigation tab
          document.querySelector("[data-tab='tab-investigation']").click();
        }, 1200);
      }
    }, 180);
  }

  // --- 7. Timeline & Sightings Rendering ---
  applyFilters() {
    this.filteredSightings = this.allSightings.filter(s => {
      const meetsConfidence = s.confidence >= this.minConfidence;
      const meetsPerson = (this.filterPersonId === "all") || (s.personId === this.filterPersonId);
      return meetsConfidence && meetsPerson;
    });

    this.renderSightingsList();
  }

  renderSightingsList() {
    const container = document.getElementById("sightings-container");
    container.innerHTML = "";
    document.getElementById("total-sightings-badge").innerText = `${this.filteredSightings.length} Sightings`;

    if (this.filteredSightings.length === 0) {
      container.innerHTML = `
        <div style="padding: 24px; text-align:center; color: var(--text-muted); font-size: 0.82rem;">
          No sightings match the current confidence/person filter.
        </div>
      `;
      return;
    }

    this.filteredSightings.forEach(s => {
      const card = document.createElement("div");
      card.className = "sighting-card";
      const confPercent = Math.round(s.confidence * 100);
      const confClass = s.confidence >= 0.65 ? "green" : "yellow";

      card.innerHTML = `
        <div class="sighting-faces">
          <div class="face-avatar" style="border-color:${s.color}; color:${s.color};">
            ${s.initials}
          </div>
          <span class="face-tag">ENROLLED</span>
        </div>
        <div class="sighting-details">
          <div class="sighting-name">
            <span>${s.name}</span>
            <span class="conf-badge ${confClass}">${confPercent}% CONF</span>
          </div>
          <div class="sighting-meta">${s.camName}</div>
          <div class="sighting-meta" style="font-size:0.72rem; color:var(--text-muted);">${s.dept}</div>
          <div class="sighting-time-action">
            <span>@ ${s.timestampSeconds.toFixed(1)}s (${s.formattedTime.slice(11, 19)})</span>
            <span>Click to Seek &rarr;</span>
          </div>
        </div>
      `;

      card.addEventListener("click", () => {
        this.seekToSighting(s);
      });

      container.appendChild(card);
    });
  }

  seekToSighting(sighting) {
    if (this.currentCamId !== sighting.camId) {
      this.currentCamId = sighting.camId;
      document.getElementById("cam-selector").value = sighting.camId;
      document.getElementById("current-cam-badge").innerText = CAMERAS[sighting.camId].name;
    }
    this.currentTime = sighting.timestampSeconds;
    this.updateScrubber();
    this.renderTimelineTracks();

    // Flash highlight
    document.getElementById("hud-detection-label").innerHTML = `
      <strong style="color:var(--accent-green);">MATCH IDENTIFIED:</strong> ${sighting.name} (${Math.round(sighting.confidence*100)}% Match)
    `;
  }

  renderTimelineTracks() {
    const tracksContainer = document.getElementById("timeline-tracks");
    tracksContainer.innerHTML = "";

    const ruler = document.getElementById("timeline-ruler");
    ruler.innerHTML = `
      <span>00:00</span>
      <span>00:10</span>
      <span>00:20</span>
      <span>00:30</span>
      <span>00:40</span>
      <span>00:45</span>
    `;

    Object.keys(CAMERAS).forEach(camKey => {
      const cam = CAMERAS[camKey];
      const lane = document.createElement("div");
      lane.className = "timeline-lane";

      const label = document.createElement("div");
      label.className = "lane-label";
      label.innerText = cam.id.toUpperCase();
      lane.appendChild(label);

      const track = document.createElement("div");
      track.className = "lane-track";

      // Render playhead if this camera is active
      if (camKey === this.currentCamId) {
        const playhead = document.createElement("div");
        playhead.className = "timeline-playhead";
        const pct = (this.currentTime / cam.duration) * 100;
        playhead.style.left = `${pct}%`;
        track.appendChild(playhead);
      }

      // Add event markers
      const camSightings = this.allSightings.filter(s => s.camId === camKey);
      camSightings.forEach(s => {
        const marker = document.createElement("div");
        const leftPct = (s.start / cam.duration) * 100;
        const widthPct = Math.max(3, ((s.end - s.start) / cam.duration) * 100);
        const markerClass = s.confidence >= 0.65 ? "green" : "yellow";

        marker.className = `timeline-event-marker ${markerClass}`;
        marker.style.left = `${leftPct}%`;
        marker.style.width = `${widthPct}%`;
        marker.title = `${s.name} (${Math.round(s.confidence * 100)}%)`;
        marker.innerText = s.name.split(" ")[0];

        marker.addEventListener("click", (e) => {
          e.stopPropagation();
          this.seekToSighting(s);
        });

        track.appendChild(marker);
      });

      lane.appendChild(track);
      tracksContainer.appendChild(lane);
    });
  }

  renderGalleryCards() {
    const container = document.getElementById("gallery-cards-container");
    container.innerHTML = "";

    this.gallery.forEach(person => {
      const card = document.createElement("div");
      card.className = "gallery-card";
      card.innerHTML = `
        <div class="gallery-card-avatar" style="border-color:${person.color}; background: ${person.color}20;">
          ${person.initials}
        </div>
        <div class="gallery-card-info">
          <h4>${person.name}</h4>
          <span class="gallery-role">${person.dept}</span>
          <br>
          <span class="clearance-pill">${person.clearance}</span>
        </div>
        <div class="embedding-digest" title="ArcFace 512-D L2 Normalized Embedding">
          VEC: [${person.vector.slice(0, 4).map(v => v.toFixed(3)).join(", ")} ... 512d]
        </div>
      `;
      container.appendChild(card);
    });
  }

  // --- 8. Real-Time Viewport Rendering Loop ---
  startPlaybackLoop() {
    const render = (now) => {
      const dt = (now - this.lastFrameTimestamp) / 1000;
      this.lastFrameTimestamp = now;

      if (this.isPlaying) {
        const cam = CAMERAS[this.currentCamId];
        this.currentTime += dt;
        if (this.currentTime >= cam.duration) {
          this.currentTime = 0;
        }
        this.updateScrubber();
      }

      this.drawViewportFrame();
      this.animFrameId = requestAnimationFrame(render);
    };

    this.animFrameId = requestAnimationFrame(render);
  }

  updateScrubber() {
    const cam = CAMERAS[this.currentCamId];
    const pct = (this.currentTime / cam.duration) * 100;
    document.getElementById("video-scrubber").value = pct;

    const curSec = Math.floor(this.currentTime);
    const curMin = Math.floor(curSec / 60);
    const curRem = curSec % 60;
    document.getElementById("current-time-display").innerText = 
      `${String(curMin).padStart(2,"0")}:${String(curRem).padStart(2,"0")}`;

    const clockSec = Math.floor(this.currentTime + 12);
    document.getElementById("video-clock").innerText = 
      `2026-11-27 14:15:${String(clockSec).padStart(2, "0")} IST`;

    // Update playhead on timeline track
    const playhead = document.querySelector(".timeline-playhead");
    if (playhead) {
      playhead.style.left = `${pct}%`;
    }
  }

  drawViewportFrame() {
    const width = this.canvas.width;
    const height = this.canvas.height;
    const ctx = this.ctx;
    const cam = CAMERAS[this.currentCamId];

    // Clear background
    ctx.fillStyle = "#0a0e17";
    ctx.fillRect(0, 0, width, height);

    // Draw Synthetic CCTV Environment
    this.drawCCTVSurveillanceRoom(ctx, width, height, cam.lighting);

    // Evaluate active simulated persons at current timestamp
    let detectedCount = 0;
    let activeDetectionLabel = "STANDBY: SCANNING 3 FPS CHUNKS...";

    cam.events.forEach(ev => {
      if (this.currentTime >= ev.start && this.currentTime <= ev.end) {
        detectedCount++;
        const elapsed = this.currentTime - ev.start;
        const total = ev.end - ev.start;
        const t = elapsed / total;

        const posX = (ev.xStart + (ev.xEnd - ev.xStart) * t) * width;
        const posY = ev.y * height;
        const personWidth = 54;
        const personHeight = 130;

        const matchedPerson = this.gallery.find(p => p.id === ev.personId);
        const isAuthorized = !!matchedPerson;
        const color = isAuthorized ? "#10b981" : "#f59e0b";

        // Draw Pedestrian Figure
        this.drawPersonFigure(ctx, posX, posY, personWidth, personHeight, isAuthorized, matchedPerson);

        // Draw Bounding Box & HUD Tag
        const boxX = posX - personWidth / 2;
        const boxY = posY - 40;
        const boxW = personWidth;
        const boxH = personHeight;

        // Bounding Box
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        // Corner tick marks
        const tick = 6;
        ctx.strokeStyle = "#ffffff";
        ctx.strokeRect(boxX - 1, boxY - 1, tick, tick);
        ctx.strokeRect(boxX + boxW - tick + 1, boxY - 1, tick, tick);

        // Face Landmark simulator
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(posX - 6, boxY + 16, 3, 3); // left eye
        ctx.fillRect(posX + 3, boxY + 16, 3, 3); // right eye
        ctx.fillRect(posX - 1, boxY + 22, 2, 2); // nose

        // Label Tag
        ctx.fillStyle = isAuthorized ? "rgba(16, 185, 129, 0.9)" : "rgba(245, 158, 11, 0.9)";
        ctx.fillRect(boxX, boxY - 22, Math.max(120, boxW + 40), 20);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px 'JetBrains Mono', monospace";
        const labelText = isAuthorized ? `${matchedPerson.name.split(" ")[0]} (89%)` : `UNKNOWN (41%)`;
        ctx.fillText(labelText, boxX + 4, boxY - 8);

        if (isAuthorized) {
          activeDetectionLabel = `IDENTIFIED: ${matchedPerson.name} (${matchedPerson.clearance}) | VEC_MATCH: 0.894`;
        }
      }
    });

    document.getElementById("active-tracklet-counter").innerText = `TRACKLETS: ${detectedCount}`;
    document.getElementById("hud-detection-label").innerText = activeDetectionLabel;

    // Add CCTV Scanline Overlay
    ctx.fillStyle = "rgba(255, 255, 255, 0.02)";
    for (let y = 0; y < height; y += 4) {
      ctx.fillRect(0, y, width, 1.5);
    }
  }

  drawCCTVSurveillanceRoom(ctx, width, height, lighting) {
    // Background architecture
    let wallColor = "#111827";
    let floorColor = "#0b101b";

    if (lighting === "cyan") {
      wallColor = "#082f49";
      floorColor = "#041724";
    } else if (lighting === "dark") {
      wallColor = "#090d16";
      floorColor = "#03060a";
    }

    // Walls
    ctx.fillStyle = wallColor;
    ctx.fillRect(0, 0, width, height * 0.72);

    // Floor with perspective grid
    ctx.fillStyle = floorColor;
    ctx.fillRect(0, height * 0.72, width, height * 0.28);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, height * 0.72);
      ctx.lineTo((x - width / 2) * 2 + width / 2, height);
      ctx.stroke();
    }

    // Doorway / Corridor
    ctx.fillStyle = "#030712";
    ctx.fillRect(width * 0.42, height * 0.25, width * 0.16, height * 0.47);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
    ctx.strokeRect(width * 0.42, height * 0.25, width * 0.16, height * 0.47);
  }

  drawPersonFigure(ctx, x, y, w, h, isAuthorized, person) {
    // Head / Face
    ctx.fillStyle = isAuthorized ? "#fed7aa" : "#e2e8f0";
    ctx.beginPath();
    ctx.arc(x, y - 18, 14, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(x, y - 24, 14, Math.PI, Math.PI * 2);
    ctx.fill();

    // Torso / Jacket
    ctx.fillStyle = isAuthorized && person ? person.color : "#475569";
    ctx.fillRect(x - w / 2 + 10, y - 4, w - 20, 52);

    // Legs
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(x - 12, y + 48, 10, 40);
    ctx.fillRect(x + 2, y + 48, 10, 40);
  }

  exportAuditLogCSV() {
    let csv = "IncidentID,CameraID,CameraName,PersonID,PersonName,Department,ConfidenceScore,Timestamp,Status\n";
    this.filteredSightings.forEach(s => {
      csv += `"${s.id}","${s.camId}","${s.camName}","${s.personId}","${s.name}","${s.dept}","${(s.confidence*100).toFixed(1)}%","${s.formattedTime}","${s.isAuthorized ? "AUTHORIZED" : "REVIEW_REQUIRED"}"\n`;
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CCTV_Authorized_Sightings_Audit_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

// Initialize on DOM load
window.addEventListener("DOMContentLoaded", () => {
  window.app = new CCTVVisionSearchApp();
});
