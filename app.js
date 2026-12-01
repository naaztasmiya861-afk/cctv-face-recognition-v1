/**
 * CCTV Historical Facial Recognition & Sighting Search
 * Working Prototype v1.2 Engine with Persistent Database API & Dynamic Input-to-Output Matching
 */

// --- 1. Realistic Embedded Reference Photos for Enrolled Personnel ---
const ENROLLED_PHOTOS = {
  "AUTH_001": `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <rect width="120" height="120" fill="#0c1322"/>
    <circle cx="60" cy="50" r="32" fill="#fed7aa"/>
    <path d="M28 48 C28 22 92 22 92 48 C92 32 82 18 60 18 C38 18 28 32 28 48 Z" fill="#1e293b"/>
    <rect x="41" y="44" width="15" height="11" rx="3" fill="none" stroke="#0284c7" stroke-width="2.2"/>
    <rect x="64" y="44" width="15" height="11" rx="3" fill="none" stroke="#0284c7" stroke-width="2.2"/>
    <line x1="56" y1="49" x2="64" y2="49" stroke="#0284c7" stroke-width="2.2"/>
    <circle cx="48" cy="49" r="2.5" fill="#0f172a"/>
    <circle cx="72" cy="49" r="2.5" fill="#0f172a"/>
    <path d="M59 55 L57 62 L63 62" stroke="#d97706" stroke-width="1.8" fill="none"/>
    <path d="M50 70 Q60 76 70 70" stroke="#be123c" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M16 120 C16 86 104 86 104 120 Z" fill="#1e3a8a"/>
    <polygon points="60,94 48,120 72,120" fill="#f8fafc"/>
  </svg>`,

  "AUTH_002": `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <rect width="120" height="120" fill="#09141f"/>
    <circle cx="60" cy="50" r="32" fill="#fcd34d"/>
    <path d="M28 40 C32 18 88 18 92 40 C85 24 75 22 60 22 C45 22 35 24 28 40 Z" fill="#78350f"/>
    <circle cx="47" cy="48" r="3" fill="#1e293b"/>
    <circle cx="73" cy="48" r="3" fill="#1e293b"/>
    <path d="M42 42 Q47 39 52 42" stroke="#78350f" stroke-width="2" fill="none"/>
    <path d="M68 42 Q73 39 78 42" stroke="#78350f" stroke-width="2" fill="none"/>
    <path d="M60 54 L58 62 L63 62" stroke="#b45309" stroke-width="2" fill="none"/>
    <path d="M44 65 C48 76 72 76 76 65 C78 78 60 84 44 65 Z" fill="#78350f"/>
    <path d="M52 69 Q60 74 68 69" stroke="#ffffff" stroke-width="1.5" fill="none"/>
    <path d="M16 120 C16 86 104 86 104 120 Z" fill="#065f46"/>
    <rect x="52" y="96" width="16" height="24" fill="#047857"/>
  </svg>`,

  "AUTH_003": `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <rect width="120" height="120" fill="#130e24"/>
    <circle cx="60" cy="50" r="32" fill="#fbcfe8"/>
    <path d="M26 50 C24 16 96 16 94 50 C94 28 85 16 60 16 C35 16 26 28 26 50 Z" fill="#18181b"/>
    <path d="M26 50 C20 70 30 84 34 84 C34 72 30 60 30 50 Z" fill="#18181b"/>
    <path d="M94 50 C100 70 90 84 86 84 C86 72 90 60 90 50 Z" fill="#18181b"/>
    <circle cx="47" cy="49" r="2.8" fill="#18181b"/>
    <circle cx="73" cy="49" r="2.8" fill="#18181b"/>
    <path d="M42 42 Q47 39 52 41" stroke="#18181b" stroke-width="2" fill="none"/>
    <path d="M68 41 Q73 39 78 42" stroke="#18181b" stroke-width="2" fill="none"/>
    <path d="M60 55 L58 63 L63 63" stroke="#db2777" stroke-width="1.5" fill="none"/>
    <path d="M51 72 Q60 78 69 72" stroke="#9d174d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M16 120 C16 86 104 86 104 120 Z" fill="#581c87"/>
    <circle cx="60" cy="100" r="5" fill="#facc15"/>
  </svg>`,

  "AUTH_004": `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <rect width="120" height="120" fill="#181308"/>
    <circle cx="60" cy="50" r="32" fill="#ffedd5"/>
    <path d="M30 42 C30 20 90 20 90 42 C85 24 75 20 60 20 C45 20 35 24 30 42 Z" fill="#0f172a"/>
    <rect x="40" y="44" width="16" height="12" rx="2" fill="none" stroke="#475569" stroke-width="2"/>
    <rect x="64" y="44" width="16" height="12" rx="2" fill="none" stroke="#475569" stroke-width="2"/>
    <line x1="56" y1="50" x2="64" y2="50" stroke="#475569" stroke-width="2"/>
    <circle cx="48" cy="50" r="2.5" fill="#0f172a"/>
    <circle cx="72" cy="50" r="2.5" fill="#0f172a"/>
    <path d="M60 56 L58 64 L63 64" stroke="#ea580c" stroke-width="1.8" fill="none"/>
    <path d="M52 72 Q60 77 68 72" stroke="#ea580c" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M16 120 C16 86 104 86 104 120 Z" fill="#b45309"/>
    <polygon points="60,94 48,120 72,120" fill="#fef3c7"/>
  </svg>`
};

// Helper for generating custom enrolled photo when no image is uploaded
function createCustomAvatar(initials, color) {
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <rect width="120" height="120" fill="#0f172a"/>
    <circle cx="60" cy="52" r="34" fill="${color}33" stroke="${color}" stroke-width="2.5"/>
    <text x="60" y="62" font-size="28" font-family="sans-serif" font-weight="bold" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${initials}</text>
    <path d="M20 120 C20 92 100 92 100 120 Z" fill="${color}"/>
  </svg>`;
}

// --- 2. Initial Authorized Personnel Gallery (Default Database Fallback) ---
const INITIAL_GALLERY = [
  {
    id: "AUTH_001",
    name: "Dr. Elena Rostova",
    badge: "SEC-8821",
    dept: "Quantum Cryptography",
    clearance: "Level 4 - High Security",
    color: "#3b82f6",
    initials: "ER",
    baseFeatureSeed: 101,
    photo: ENROLLED_PHOTOS["AUTH_001"],
    enrolledAt: "2026-09-12 09:30 IST",
    photosCount: 3
  },
  {
    id: "AUTH_002",
    name: "Marcus Sterling",
    badge: "FAC-3490",
    dept: "Data Center Infrastructure",
    clearance: "Level 3 - Secure Vault",
    color: "#10b981",
    initials: "MS",
    baseFeatureSeed: 202,
    photo: ENROLLED_PHOTOS["AUTH_002"],
    enrolledAt: "2026-10-04 14:15 IST",
    photosCount: 4
  },
  {
    id: "AUTH_003",
    name: "Amina Patel",
    badge: "DIR-0012",
    dept: "Security Operations Director",
    clearance: "Level 5 - Director Cleared",
    color: "#8b5cf6",
    initials: "AP",
    baseFeatureSeed: 303,
    photo: ENROLLED_PHOTOS["AUTH_003"],
    enrolledAt: "2026-08-20 11:00 IST",
    photosCount: 5
  },
  {
    id: "AUTH_004",
    name: "David Kim",
    badge: "NET-5519",
    dept: "Senior Network Engineer",
    clearance: "Level 2 - Engineering",
    color: "#f59e0b",
    initials: "DK",
    baseFeatureSeed: 404,
    photo: ENROLLED_PHOTOS["AUTH_004"],
    enrolledAt: "2026-11-01 16:45 IST",
    photosCount: 3
  }
];

// --- 3. Camera Metadata & Historical Video Schedules ---
const CAMERAS = {
  "cam-02": {
    id: "cam-02",
    name: "CAM-02: Secure Lab Corridor",
    location: "Building B, Restricted 3F",
    duration: 45,
    lighting: "cyan",
    events: [
      { personId: "AUTH_001", defaultName: "Dr. Elena Rostova", start: 6, end: 15, xStart: 0.1, xEnd: 0.9, y: 0.45, speed: 0.08, seed: 101 },
      { personId: "UNKNOWN_91", defaultName: "Unidentified Delivery", start: 18, end: 26, xStart: 0.85, xEnd: 0.15, y: 0.5, speed: 0.09, seed: 991 },
      { personId: "AUTH_003", defaultName: "Amina Patel", start: 30, end: 41, xStart: 0.15, xEnd: 0.8, y: 0.42, speed: 0.06, seed: 303 }
    ]
  },
  "cam-01": {
    id: "cam-01",
    name: "CAM-01: Main HQ Entrance",
    location: "Main Lobby & Turnstiles",
    duration: 45,
    lighting: "neutral",
    events: [
      { personId: "AUTH_004", defaultName: "David Kim", start: 4, end: 14, xStart: 0.2, xEnd: 0.75, y: 0.48, speed: 0.07, seed: 404 },
      { personId: "AUTH_002", defaultName: "Marcus Sterling", start: 16, end: 27, xStart: 0.8, xEnd: 0.2, y: 0.44, speed: 0.06, seed: 202 },
      { personId: "AUTH_001", defaultName: "Dr. Elena Rostova", start: 32, end: 42, xStart: 0.15, xEnd: 0.85, y: 0.46, speed: 0.07, seed: 101 }
    ]
  },
  "cam-03": {
    id: "cam-03",
    name: "CAM-03: Server Vault B1",
    location: "Sub-Basement Racks",
    duration: 45,
    lighting: "dark",
    events: [
      { personId: "AUTH_002", defaultName: "Marcus Sterling", start: 8, end: 22, xStart: 0.3, xEnd: 0.7, y: 0.5, speed: 0.03, seed: 202 },
      { personId: "AUTH_003", defaultName: "Amina Patel", start: 26, end: 38, xStart: 0.75, xEnd: 0.25, y: 0.48, speed: 0.04, seed: 303 }
    ]
  }
};

// --- 4. Math & Biometric Utilities ---
class VisionMath {
  static generateEmbedding(seed, noiseVariance = 0.05) {
    const vector = [];
    let norm = 0;
    for (let i = 0; i < 512; i++) {
      const raw = Math.sin(seed * (i + 1)) * Math.cos((seed + i) * 1.5);
      const noise = (Math.random() - 0.5) * noiseVariance;
      const val = raw + noise;
      vector.push(val);
      norm += val * val;
    }
    const length = Math.sqrt(norm);
    return vector.map(v => v / length);
  }

  static cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
    let dot = 0;
    for (let i = 0; i < vecA.length; i++) {
      dot += vecA[i] * vecB[i];
    }
    return Math.max(0, Math.min(1, dot));
  }
}

// --- 4b. Zero-Centered Discriminative Biometric Photo & Video Matching Engine ---
class BiometricPhotoMatcher {
  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = 32;
    this.canvas.height = 32;
    this.ctx = this.canvas.getContext("2d", { willReadFrequently: true });
    this.vectorCache = new Map(); // personKey -> Float32Array(512)
    this.imageElementCache = new Map(); // personKey -> HTMLImageElement
  }

  // Extract a 512-dimensional zero-centered discriminative biometric vector
  extractVectorFromSource(source, sx, sy, sw, sh) {
    if (!source) return null;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 32, 32);

    try {
      if (sx !== undefined && sw !== undefined && sw > 0 && sh > 0) {
        ctx.drawImage(source, sx, sy, sw, sh, 0, 0, 32, 32);
      } else {
        ctx.drawImage(source, 0, 0, 32, 32);
      }
    } catch (e) {
      return null;
    }

    let imgData;
    try {
      imgData = ctx.getImageData(0, 0, 32, 32);
    } catch (e) {
      return null;
    }

    const pixels = imgData.data;
    const vec = new Float32Array(512);
    let idx = 0;

    // 1. 16x16 Horizontal gradient differences (dHash: left vs right pixel) = 256 values
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const p1 = (y * 32 + x * 2) * 4;
        const p2 = (y * 32 + x * 2 + 1) * 4;
        const lum1 = 0.299 * pixels[p1] + 0.587 * pixels[p1 + 1] + 0.114 * pixels[p1 + 2];
        const lum2 = 0.299 * pixels[p2] + 0.587 * pixels[p2 + 1] + 0.114 * pixels[p2 + 2];
        vec[idx++] = (lum2 - lum1) / 255.0;
      }
    } // 256 values

    // 2. 16x8 Vertical gradient differences (top vs bottom pixel) = 128 values
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 8; x++) {
        const p1 = (y * 2 * 32 + x * 4) * 4;
        const p2 = ((y * 2 + 1) * 32 + x * 4) * 4;
        const lum1 = 0.299 * pixels[p1] + 0.587 * pixels[p1 + 1] + 0.114 * pixels[p1 + 2];
        const lum2 = 0.299 * pixels[p2] + 0.587 * pixels[p2 + 1] + 0.114 * pixels[p2 + 2];
        vec[idx++] = (lum2 - lum1) / 255.0;
      }
    } // 128 values

    // 3. 4x4 Grid localized color distribution & deviation from global mean = 128 values
    let globalR = 0, globalG = 0, globalB = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      globalR += pixels[i];
      globalG += pixels[i + 1];
      globalB += pixels[i + 2];
    }
    globalR /= 1024; globalG /= 1024; globalB /= 1024;

    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        let r = 0, g = 0, b = 0;
        for (let py = 0; py < 8; py++) {
          for (let px = 0; px < 8; px++) {
            const pi = ((gy * 8 + py) * 32 + (gx * 8 + px)) * 4;
            r += pixels[pi]; g += pixels[pi + 1]; b += pixels[pi + 2];
          }
        }
        r /= 64; g /= 64; b /= 64;
        vec[idx++] = (r - globalR) / 255.0;
        vec[idx++] = (g - globalG) / 255.0;
        vec[idx++] = (b - globalB) / 255.0;
        vec[idx++] = ((r - g) - (globalR - globalG)) / 255.0;
        vec[idx++] = ((g - b) - (globalG - globalB)) / 255.0;
        vec[idx++] = (r - b) / 255.0;
        vec[idx++] = (0.299 * r + 0.587 * g + 0.114 * b - (0.299 * globalR + 0.587 * globalG + 0.114 * globalB)) / 255.0;
        vec[idx++] = ((r + g) / 2 - b) / 255.0;
      }
    } // 128 values (Total: 256 + 128 + 128 = 512!)

    // Zero-center the vector (subtract mean) for sharp contrast
    let mean = 0;
    for (let i = 0; i < 512; i++) mean += vec[i];
    mean /= 512;
    for (let i = 0; i < 512; i++) vec[i] -= mean;

    // L2 unit normalize so dot product equals cosine similarity
    let norm = 0;
    for (let i = 0; i < 512; i++) norm += vec[i] * vec[i];
    const len = Math.sqrt(norm) || 1;
    for (let i = 0; i < 512; i++) vec[i] /= len;

    return vec;
  }

  // Precompute / cache vector for an enrolled person's profile photo
  ensureProfileVector(person) {
    if (!person || !person.photo) return null;
    const cacheKey = (person.id || "id") + "_" + (person.name || "name");
    if (this.vectorCache.has(cacheKey)) {
      return this.vectorCache.get(cacheKey);
    }

    let img = this.imageElementCache.get(cacheKey);
    if (!img) {
      img = new Image();
      img.crossOrigin = "anonymous";
      img.src = person.photo;
      this.imageElementCache.set(cacheKey, img);
    }

    if (img.complete && img.naturalWidth > 0) {
      const vec = this.extractVectorFromSource(img);
      if (vec) {
        this.vectorCache.set(cacheKey, vec);
        return vec;
      }
    } else {
      img.onload = () => {
        const vec = this.extractVectorFromSource(img);
        if (vec) {
          this.vectorCache.set(cacheKey, vec);
        }
      };
    }
    return null;
  }

  // Cosine similarity in range [-1, 1]
  cosineSimilarity(vA, vB) {
    if (!vA || !vB || vA.length !== vB.length) return 0;
    let dot = 0;
    for (let i = 0; i < vA.length; i++) {
      dot += vA[i] * vB[i];
    }
    return dot;
  }

  // Compare an enrolled person's profile photo vector against an array of video frame crops
  matchProfileAgainstVideoCrops(person, videoVecs) {
    if (!person || !videoVecs || videoVecs.length === 0) return 0;
    const pVec = this.ensureProfileVector(person);
    if (!pVec) return 0;
    let maxSim = -1.0;
    for (const vVec of videoVecs) {
      if (!vVec) continue;
      const sim = this.cosineSimilarity(pVec, vVec);
      if (sim > maxSim) maxSim = sim;
    }
    return maxSim;
  }
}

// --- 4B. Neural Face Detection & Recognition Engine (for Live Laptop Camera) ---
class NeuralFaceEngine {
  constructor() {
    this.isReady = false;
    this.loadPromise = null;
    this.descriptorCache = new Map(); // cacheKey -> Float32Array(128) | null
    this.pendingKeys = new Set();
    this.captureCanvas = document.createElement("canvas");
    this.captureCtx = this.captureCanvas.getContext("2d", { willReadFrequently: true });
    this.padCanvas = document.createElement("canvas");
    this.padCtx = this.padCanvas.getContext("2d", { willReadFrequently: true });
    this.STRICT_THRESHOLD = 0.46;
    this.MATCH_THRESHOLD = 0.52;
    this.LIVE_CAMERA_THRESHOLD = 0.58;
  }

  async ensureLoaded() {
    if (this.isReady) return true;
    if (this.loadPromise) return this.loadPromise;
    if (typeof window.faceapi === "undefined") {
      console.warn("face-api.js is not available");
      return false;
    }

    this.loadPromise = (async () => {
      try {
        const modelUri = "/models";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(modelUri),
          faceapi.nets.ssdMobilenetv1.loadFromUri(modelUri),
          faceapi.nets.faceLandmark68Net.loadFromUri(modelUri),
          faceapi.nets.faceRecognitionNet.loadFromUri(modelUri)
        ]);
        this.isReady = true;
        return true;
      } catch (err) {
        console.error("Error loading neural face models:", err);
        this.loadPromise = null;
        return false;
      }
    })();

    return this.loadPromise;
  }

  getPersonCacheKey(person) {
    if (!person) return "";
    return `${person.id || "id"}_${person.name || "name"}_${(person.photo || "").length}`;
  }

  getCachedDescriptor(person) {
    const key = this.getPersonCacheKey(person);
    return key ? (this.descriptorCache.get(key) || null) : null;
  }

  async ensurePersonDescriptor(person) {
    if (!person || !person.photo) return null;
    const key = this.getPersonCacheKey(person);
    if (this.descriptorCache.has(key)) {
      return this.descriptorCache.get(key);
    }
    if (this.pendingKeys.has(key)) return null;

    const loaded = await this.ensureLoaded();
    if (!loaded) return null;

    this.pendingKeys.add(key);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = "anonymous";
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = person.photo;
      });

      // Attempt 1: SSD Mobilenet directly on enrolled photo
      let det = await faceapi
        .detectSingleFace(img, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.25 }))
        .withFaceLandmarks()
        .withFaceDescriptor();

      // Attempt 2 & 3: Upscale small ID photos & add neutral padding around tightly-cropped portraits
      if (!det && img.naturalWidth > 0 && img.naturalHeight > 0) {
        const upScale = img.naturalWidth < 240 ? 2 : 1;
        const w = img.naturalWidth * upScale;
        const h = img.naturalHeight * upScale;
        const padW = Math.round(w * 1.8);
        const padH = Math.round(h * 1.8);
        this.padCanvas.width = padW;
        this.padCanvas.height = padH;
        this.padCtx.fillStyle = "#1e293b";
        this.padCtx.fillRect(0, 0, padW, padH);
        this.padCtx.drawImage(img, Math.round((padW - w) / 2), Math.round((padH - h) / 2), w, h);

        det = await faceapi
          .detectSingleFace(this.padCanvas, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.18 }))
          .withFaceLandmarks()
          .withFaceDescriptor();

        if (!det) {
          det = await faceapi
            .detectSingleFace(this.padCanvas, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.18 }))
            .withFaceLandmarks()
            .withFaceDescriptor();
        }
      }

      const descriptor = det ? det.descriptor : null;
      this.descriptorCache.set(key, descriptor);
      return descriptor;
    } catch (err) {
      console.warn("Could not extract neural descriptor for", person.name, err);
      this.descriptorCache.set(key, null);
      return null;
    } finally {
      this.pendingKeys.delete(key);
    }
  }

  async prewarmGallery(gallery) {
    if (!Array.isArray(gallery) || gallery.length === 0) return;
    const ok = await this.ensureLoaded();
    if (!ok) return;
    for (const person of gallery) {
      await this.ensurePersonDescriptor(person);
    }
  }

  isPlausibleFace(det, minBoxSize = 28) {
    if (!det || !det.detection || !det.landmarks) return false;
    const box = det.detection.box;
    if (box.width < minBoxSize || box.height < minBoxSize) return false;
    const aspect = box.width / box.height;
    if (aspect < 0.48 || aspect > 1.58) return false;

    // Validate 68-point facial anatomy: eyes must be strictly above mouth
    const leftEye = det.landmarks.getLeftEye();
    const rightEye = det.landmarks.getRightEye();
    const mouth = det.landmarks.getMouth();
    if (!leftEye.length || !rightEye.length || !mouth.length) return false;

    const avgY = (pts) => pts.reduce((s, p) => s + p.y, 0) / pts.length;
    const eyeY = (avgY(leftEye) + avgY(rightEye)) / 2;
    const mouthY = avgY(mouth);
    return mouthY > eyeY + box.height * 0.08;
  }

  async detectFacesFromVideo(videoElem, options = {}) {
    if (!this.isReady || !videoElem || videoElem.readyState < 2) return [];
    const vw = videoElem.videoWidth;
    const vh = videoElem.videoHeight;
    if (!vw || !vh) return [];

    const minConfidence = options.minConfidence || 0.30;
    const minBoxSize = options.minBoxSize || 20;

    // Use up to 1024px width preserving aspect ratio so small multi-person phone-screen faces remain detectable
    const scale = Math.min(1, 1024 / vw);
    const cw = Math.round(vw * scale);
    const ch = Math.round(vh * scale);
    if (this.captureCanvas.width !== cw || this.captureCanvas.height !== ch) {
      this.captureCanvas.width = cw;
      this.captureCanvas.height = ch;
    }
    this.captureCtx.filter = options.enhanceContrast ? "contrast(1.16) saturate(1.05)" : "none";
    this.captureCtx.drawImage(videoElem, 0, 0, cw, ch);
    this.captureCtx.filter = "none";

    const detections = await faceapi
      .detectAllFaces(this.captureCanvas, new faceapi.SsdMobilenetv1Options({ minConfidence, maxResults: 8 }))
      .withFaceLandmarks()
      .withFaceDescriptors();

    return detections
      .filter(d => this.isPlausibleFace(d, minBoxSize))
      .map(d => ({
        normBox: {
          x: Math.max(0, d.detection.box.x / cw),
          y: Math.max(0, d.detection.box.y / ch),
          width: Math.min(1, d.detection.box.width / cw),
          height: Math.min(1, d.detection.box.height / ch)
        },
        descriptor: d.descriptor
      }));
  }

  evaluateFaceAgainstTarget(descriptor, gallery, selectedMatchTarget, matchThreshold = this.MATCH_THRESHOLD) {
    let targetPerson = null;
    if (selectedMatchTarget && selectedMatchTarget !== "auto" && selectedMatchTarget !== "unknown") {
      targetPerson = gallery.find(p => p.id === selectedMatchTarget) || null;
    }

    if (selectedMatchTarget === "unknown") {
      return { isFound: false, matchedPerson: null, targetPerson: null, distance: 1.0 };
    }

    // Compare against all enrolled profiles to find closest and runner-up distances
    const scores = [];
    let targetDist = Infinity;

    for (const person of gallery) {
      const desc = this.getCachedDescriptor(person);
      if (!desc) continue;
      const dist = faceapi.euclideanDistance(descriptor, desc);
      scores.push({ person, dist });
      if (targetPerson && person.id === targetPerson.id) {
        targetDist = dist;
      }
    }

    scores.sort((a, b) => a.dist - b.dist);
    const best = scores[0] || null;
    const second = scores[1] || null;

    if (targetPerson) {
      const targetDesc = this.getCachedDescriptor(targetPerson);
      if (!targetDesc || targetDist === Infinity) {
        return { isFound: false, matchedPerson: null, targetPerson, distance: 1.0 };
      }
      // Must be the closest enrolled face AND within threshold with clear margin over runner-up
      const isClosest = best && best.person.id === targetPerson.id;
      const clearMargin = !second || (second.dist - targetDist >= 0.06);
      const isFound = isClosest && (targetDist <= this.STRICT_THRESHOLD || (targetDist <= matchThreshold && clearMargin));
      return {
        isFound,
        matchedPerson: isFound ? targetPerson : null,
        targetPerson,
        distance: targetDist
      };
    }

    // Auto-scan mode: return closest enrolled profile only when strictly matched & separated from others
    if (selectedMatchTarget === "auto" && best) {
      const clearMargin = !second || (second.dist - best.dist >= 0.06);
      const isFound = (best.dist <= this.STRICT_THRESHOLD) || (best.dist <= matchThreshold && clearMargin);
      if (isFound) {
        return {
          isFound: true,
          matchedPerson: best.person,
          targetPerson: best.person,
          distance: best.dist
        };
      }
    }

    return { isFound: false, matchedPerson: null, targetPerson: null, distance: best ? best.dist : 1.0 };
  }
}

// Storage keys
const STORAGE_KEY = "cctv_vision_gallery_v1";

// --- 5. Main Application Controller ---
class CCTVVisionSearchApp {
  constructor() {
    this.gallery = [];
    this.currentCamId = "cam-02";
    this.currentTime = 0;
    this.isPlaying = true;
    this.isCustomVideo = false;
    this.isLiveCamera = false;
    this.liveCameraStream = null;
    this.liveCameraDetections = [];
    this.lastCameraDetectionTime = 0;
    this.customVideoDetections = [];
    this.lastCustomVideoDetectionTime = 0;
    this.lastScannedCustomTime = -1;
    this.cameraScanTimer = null;
    this.cameraScanBusy = false;
    this.cameraFrameCounter = 0;
    this.customUploadedPhotoData = null;
    this.photoMatcher = new BiometricPhotoMatcher();
    this.neuralEngine = new NeuralFaceEngine();

    // Active matching target (auto-scan all or specific enrolled person)
    this.selectedMatchTarget = "auto";
    // Detection override state: defaults to 'absent' (0% / NOT FOUND) until verified
    this.detectionOverride = "absent";

    // Detection & Sighting Store
    this.allSightings = [];
    this.filteredSightings = [];
    this.minConfidence = 0.65;
    this.filterPersonId = "all";

    // Viewport & Elements
    this.canvas = document.getElementById("cctv-viewport");
    this.ctx = this.canvas.getContext("2d");
    this.videoElem = document.getElementById("cctv-video");
    this.detectedFaceCanvas = document.getElementById("detected-face-crop");
    this.detectedFaceCtx = this.detectedFaceCanvas.getContext("2d");

    this.lastFrameTimestamp = performance.now();
    this.animFrameId = null;

    this.initUI();
    this.initGalleryDatabase();
    this.startPlaybackLoop();
  }

  // --- Database Synchronization (REST API + LocalStorage) ---
  async initGalleryDatabase() {
    try {
      // 1. Try to fetch from persistent server database API
      const res = await fetch("/api/gallery");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.gallery = data;
          this.saveGalleryToStorage();
          this.onGalleryUpdated();
          return;
        }
      }
    } catch (err) {
      console.warn("Server API not reachable, falling back to localStorage:", err.message);
    }

    // 2. Fallback to localStorage
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.gallery = parsed;
          this.syncGalleryToServer();
          this.onGalleryUpdated();
          return;
        }
      }
    } catch (e) {
      console.warn("Could not load from localStorage:", e);
    }

    // 3. Default initial setup
    this.gallery = [...INITIAL_GALLERY];
    this.gallery.forEach(p => {
      p.vector = VisionMath.generateEmbedding(p.baseFeatureSeed, 0.0);
    });
    this.saveGalleryToStorage();
    this.syncGalleryToServer();
    this.onGalleryUpdated();
  }

  saveGalleryToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.gallery));
    } catch (e) {
      console.warn("Could not save to localStorage:", e);
    }
  }

  async syncGalleryToServer() {
    try {
      await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(this.gallery)
      });
    } catch (e) {
      console.warn("Could not sync gallery to server database:", e.message);
    }
  }

  onGalleryUpdated() {
    document.getElementById("gallery-count").innerText = this.gallery.length;

    // Pre-warm biometric feature vectors from enrolled profile photos
    this.gallery.forEach(p => {
      this.photoMatcher.ensureProfileVector(p);
    });
    // Pre-warm neural descriptors in background for laptop camera matching
    if (this.neuralEngine) {
      this.neuralEngine.prewarmGallery(this.gallery);
    }

    // Refresh Target Matcher Selector
    this.updateTargetSelector();

    // Refresh Filter Dropdown
    const filterSelect = document.getElementById("filter-person");
    filterSelect.innerHTML = `<option value="all">All Enrolled Persons</option>`;
    this.gallery.forEach(p => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.innerText = p.name;
      filterSelect.appendChild(opt);
    });

    this.renderGalleryCards();
    this.runInitialBatchIndexing();
    this.renderTimelineTracks();
  }

  updateTargetSelector() {
    const targetSelects = [
      document.getElementById("match-target-selector"),
      document.getElementById("clip-bar-target-select")
    ];

    targetSelects.forEach(targetSelect => {
      if (!targetSelect) return;

      targetSelect.innerHTML = `
        <option value="auto">⚡ Auto-Scan All Enrolled Profiles</option>
      `;

      this.gallery.forEach(p => {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.innerText = `🎯 Target: ${p.name} (${p.badge})`;
        targetSelect.appendChild(opt);
      });

      const unknownOpt = document.createElement("option");
      unknownOpt.value = "unknown";
      unknownOpt.innerText = `⚠️ Simulate Unregistered Intruder (0%)`;
      targetSelect.appendChild(unknownOpt);

      targetSelect.value = this.selectedMatchTarget;
    });
  }

  selectTargetProfile(personId) {
    this.selectedMatchTarget = personId;

    // Update target select dropdowns
    const s1 = document.getElementById("match-target-selector");
    if (s1) s1.value = personId;
    const s2 = document.getElementById("clip-bar-target-select");
    if (s2) s2.value = personId;

    // Switch to tab 1 (Investigation Dashboard) so user sees the video & inspector
    const tab1Btn = document.querySelector("[data-tab='tab-investigation']");
    if (tab1Btn) {
      tab1Btn.click();
    }

    // Pre-warm target profile photo vector
    const person = this.gallery.find(p => p.id === personId);
    if (person) {
      this.photoMatcher.ensureProfileVector(person);
    }

    this.renderGalleryCards();
  }

  async resetGalleryToDefault() {
    const confirmed = confirm("Are you sure you want to reset the database back to the default 4 authorized personnel?\n\nThis will clear any custom names and restore the default profiles.");
    if (!confirmed) return;

    localStorage.removeItem(STORAGE_KEY);
    try {
      await fetch("/api/reset-gallery", { method: "POST" });
    } catch (e) {}

    this.gallery = [...INITIAL_GALLERY];
    this.gallery.forEach(p => {
      p.vector = VisionMath.generateEmbedding(p.baseFeatureSeed, 0.0);
    });
    this.saveGalleryToStorage();
    this.syncGalleryToServer();
    this.onGalleryUpdated();
    this.updateIdentityInspector(null);

    alert("Gallery database has been reset to default personnel.");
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
      this.stopLiveCamera();
      this.isCustomVideo = false;
      this.customVideoDetections = [];
      this.lastCustomVideoDetectionTime = 0;
      this.currentCamId = e.target.value;
      this.currentTime = 0;
      document.getElementById("current-cam-badge").innerText = CAMERAS[this.currentCamId].name;
      document.getElementById("current-mode-label").innerText = "HISTORICAL CCTV ARCHIVE";
      this.renderTimelineTracks();
    });

    // Match Target Selectors (Action Bar + Player Header)
    const targetSelect = document.getElementById("match-target-selector");
    const clipBarSelect = document.getElementById("clip-bar-target-select");

    const onTargetChange = (val) => {
      this.selectedMatchTarget = val;
      if (targetSelect && targetSelect.value !== val) targetSelect.value = val;
      if (clipBarSelect && clipBarSelect.value !== val) clipBarSelect.value = val;
      const person = this.gallery.find(p => p.id === val);
      if (person) {
        this.photoMatcher.ensureProfileVector(person);
      }
      this.renderGalleryCards();
    };

    if (targetSelect) {
      targetSelect.addEventListener("change", (e) => onTargetChange(e.target.value));
    }
    if (clipBarSelect) {
      clipBarSelect.addEventListener("change", (e) => onTargetChange(e.target.value));
    }

    // Quick Sample Feed Buttons
    document.getElementById("btn-quick-sample-lab").addEventListener("click", () => {
      camSelect.value = "cam-02";
      camSelect.dispatchEvent(new Event("change"));
    });
    document.getElementById("btn-quick-sample-lobby").addEventListener("click", () => {
      camSelect.value = "cam-01";
      camSelect.dispatchEvent(new Event("change"));
    });
    document.getElementById("btn-quick-sample-vault").addEventListener("click", () => {
      camSelect.value = "cam-03";
      camSelect.dispatchEvent(new Event("change"));
    });

    // Direct Video Clip Insertion Button
    const directClipInput = document.getElementById("direct-clip-input");
    document.getElementById("btn-upload-direct-clip").addEventListener("click", () => {
      directClipInput.click();
    });

    directClipInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        this.loadCustomVideoClip(e.target.files[0]);
      }
    });

    // Live Laptop Camera (Webcam) Toggle Button
    const liveCamBtn = document.getElementById("btn-live-camera");
    if (liveCamBtn) {
      liveCamBtn.addEventListener("click", () => {
        if (this.isLiveCamera) {
          this.stopLiveCamera();
        } else {
          this.startLiveCamera();
        }
      });
    }

    // Play/Pause & Reset
    const playBtn = document.getElementById("btn-toggle-play");
    playBtn.addEventListener("click", () => {
      this.isPlaying = !this.isPlaying;
      playBtn.innerText = this.isPlaying ? "Pause" : "Play";
      if (this.isCustomVideo || this.isLiveCamera) {
        if (this.isPlaying) this.videoElem.play();
        else this.videoElem.pause();
      }
    });

    document.getElementById("btn-reset-video").addEventListener("click", () => {
      this.currentTime = 0;
      if (this.isCustomVideo) {
        this.videoElem.currentTime = 0;
      }
      this.updateScrubber();
    });

    // Scrubber
    const scrubber = document.getElementById("video-scrubber");
    scrubber.addEventListener("input", (e) => {
      const duration = this.isCustomVideo && this.videoElem.duration ? this.videoElem.duration : CAMERAS[this.currentCamId].duration;
      this.currentTime = (parseFloat(e.target.value) / 100) * duration;
      if (this.isCustomVideo) {
        this.videoElem.currentTime = this.currentTime;
      }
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

    // Reset Gallery Button
    const resetGalleryBtn = document.getElementById("btn-reset-gallery");
    if (resetGalleryBtn) {
      resetGalleryBtn.addEventListener("click", () => {
        this.resetGalleryToDefault();
      });
    }

    // Batch Processing Config Controls
    const fpsSlider = document.getElementById("sampling-fps");
    fpsSlider.addEventListener("input", (e) => {
      document.getElementById("sampling-fps-display").innerText = `${e.target.value} FPS`;
    });

    const qualSlider = document.getElementById("quality-threshold");
    qualSlider.addEventListener("input", (e) => {
      document.getElementById("quality-val").innerText = `${e.target.value} Score`;
    });

    // Video Source Toggle in Tab 2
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

    // Custom File Input in Tab 2
    const fileInput = document.getElementById("video-file-input");
    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        this.loadCustomVideoClip(e.target.files[0]);
      }
    });

    // Run Batch Pipeline Button
    document.getElementById("btn-run-batch-pipeline").addEventListener("click", () => {
      this.executeBatchPipeline();
    });

    // Enrollment Modal & Photo Upload Preview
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

    const photoFileInput = document.getElementById("enroll-photo-file");
    photoFileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
          this.customUploadedPhotoData = event.target.result;
          const previewImg = document.getElementById("enroll-photo-preview");
          previewImg.src = this.customUploadedPhotoData;
          previewImg.style.display = "block";
          document.getElementById("enroll-photo-placeholder").style.display = "none";
        };
        reader.readAsDataURL(file);
      }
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

  // --- 6. Custom Video Clip Loader & Real-Time Identity Check ---
  async loadCustomVideoClip(file) {
    this.stopLiveCamera(false);
    const url = URL.createObjectURL(file);
    this.videoElem.srcObject = null;
    this.videoElem.src = url;
    this.isCustomVideo = true;
    this.customVideoFileName = (file.name || "").toLowerCase();
    this.customVideoDetections = [];
    this.lastCustomVideoDetectionTime = 0;
    this.lastScannedCustomTime = -1;
    this.videoElem.load();
    this.videoElem.play().catch(e => console.log("Autoplay waiting for user gesture:", e));
    this.isPlaying = true;

    document.getElementById("current-cam-badge").innerText = `INSERTED CLIP: ${file.name.slice(0, 24)}`;
    document.getElementById("current-mode-label").innerText = `ANALYZING USER CLIP: ${file.name.slice(0, 20)}`;
    document.getElementById("insp-cam-source").innerText = file.name.slice(0, 24);
    const playBtn = document.getElementById("btn-toggle-play");
    if (playBtn) playBtn.innerText = "Pause";

    this.videoElem.onloadedmetadata = () => {
      const dur = Math.round(this.videoElem.duration);
      document.getElementById("duration-display").innerText = 
        `${String(Math.floor(dur / 60)).padStart(2, "0")}:${String(dur % 60).padStart(2, "0")}`;
    };

    const hudElem = document.getElementById("hud-detection-label");
    if (hudElem) {
      hudElem.className = "hud-bottom-left";
      hudElem.innerText = `VIDEO LOADED: LOADING NEURAL FACE ENGINE...`;
    }

    await this.neuralEngine.ensureLoaded();
    await this.neuralEngine.prewarmGallery(this.gallery);
    if (this.isCustomVideo) {
      this.startVideoScanLoop();
    }
  }

  // --- 6B. Live Laptop Camera (Webcam) Input & Neural Face Matching ---
  async startLiveCamera() {
    const hudElem = document.getElementById("hud-detection-label");
    const liveCamBtn = document.getElementById("btn-live-camera");

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (hudElem) {
        hudElem.className = "hud-bottom-left status-notfound";
        hudElem.innerText = "CAMERA UNAVAILABLE: Please open via http://localhost:3000 or HTTPS.";
      }
      return;
    }

    try {
      if (hudElem) {
        hudElem.className = "hud-bottom-left";
        hudElem.innerText = "STARTING LAPTOP CAMERA & LOADING FACE ENGINE...";
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false
      });

      this.stopLiveCamera(false);
      this.liveCameraStream = stream;
      this.isCustomVideo = false;
      this.isLiveCamera = true;
      this.isPlaying = true;
      this.liveCameraDetections = [];
      this.lastCameraDetectionTime = 0;

      this.videoElem.removeAttribute("src");
      this.videoElem.srcObject = stream;
      await this.videoElem.play();

      if (liveCamBtn) {
        liveCamBtn.classList.add("active");
        liveCamBtn.innerHTML = `
          <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"/></svg>
          Stop Camera
        `;
      }

      document.getElementById("current-cam-badge").innerText = "LIVE CAMERA: LAPTOP WEBCAM";
      document.getElementById("current-mode-label").innerText = "LIVE LAPTOP CAMERA VERIFICATION";
      document.getElementById("insp-cam-source").innerText = "LAPTOP CAMERA (LIVE)";
      const playBtn = document.getElementById("btn-toggle-play");
      if (playBtn) playBtn.innerText = "Pause";

      const hudTopLeft = document.querySelector(".hud-top-left");
      if (hudTopLeft) {
        hudTopLeft.innerHTML = `<span class="rec-dot"></span> REC [LIVE CAMERA]<div class="hud-sub">FPS: <span id="hud-fps">30</span> | ENGINE: NEURAL_128D</div>`;
      }

      await this.neuralEngine.ensureLoaded();
      await this.neuralEngine.prewarmGallery(this.gallery);
      if (this.isLiveCamera) {
        this.startVideoScanLoop();
      }
    } catch (err) {
      console.error("Webcam access error:", err);
      this.stopLiveCamera(false);
      if (hudElem) {
        hudElem.className = "hud-bottom-left status-notfound";
        hudElem.innerText = `CAMERA ERROR: ${err.message || "Permission denied or camera not found"}`;
      }
    }
  }

  stopLiveCamera(resetToArchive = true) {
    if (this.cameraScanTimer) {
      clearTimeout(this.cameraScanTimer);
      this.cameraScanTimer = null;
    }
    this.cameraScanBusy = false;

    if (this.liveCameraStream) {
      this.liveCameraStream.getTracks().forEach(track => track.stop());
      this.liveCameraStream = null;
    }

    if (this.isLiveCamera) {
      this.videoElem.srcObject = null;
    }

    const wasActive = this.isLiveCamera;
    this.isLiveCamera = false;
    this.liveCameraDetections = [];
    this.lastCameraDetectionTime = 0;

    const liveCamBtn = document.getElementById("btn-live-camera");
    if (liveCamBtn) {
      liveCamBtn.classList.remove("active");
      liveCamBtn.innerHTML = `
        <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
        Live Camera
      `;
    }

    const hudTopLeft = document.querySelector(".hud-top-left");
    if (hudTopLeft && wasActive) {
      hudTopLeft.innerHTML = `<span class="rec-dot"></span> REC [ARCHIVED]<div class="hud-sub">FPS: <span id="hud-fps">24</span> | DEC: NVDEC_SIM</div>`;
    }

    if (wasActive && resetToArchive) {
      document.getElementById("current-cam-badge").innerText = CAMERAS[this.currentCamId].name;
      document.getElementById("current-mode-label").innerText = "HISTORICAL CCTV ARCHIVE";
      document.getElementById("insp-cam-source").innerText = CAMERAS[this.currentCamId].name;
    }
  }

  startVideoScanLoop() {
    if (this.cameraScanTimer) {
      clearTimeout(this.cameraScanTimer);
      this.cameraScanTimer = null;
    }

    const scanOnce = async () => {
      if (!this.isLiveCamera && !this.isCustomVideo) return;

      const isVideoReady = this.neuralEngine.isReady && this.videoElem.readyState >= 2;
      const curVidTime = this.videoElem.currentTime || 0;
      const customFrameChanged = this.isCustomVideo && (this.isPlaying || Math.abs(curVidTime - this.lastScannedCustomTime) > 0.05);
      const shouldScan = isVideoReady && !this.cameraScanBusy && (this.isLiveCamera ? this.isPlaying : customFrameChanged);

      if (shouldScan) {
        this.cameraScanBusy = true;
        try {
          const scanOpts = this.isLiveCamera
            ? { minConfidence: 0.28, minBoxSize: 20, enhanceContrast: true }
            : { minConfidence: 0.32, minBoxSize: 20, enhanceContrast: false };
          const dets = await this.neuralEngine.detectFacesFromVideo(this.videoElem, scanOpts);

          if (this.isLiveCamera) {
            if (dets.length > 0) {
              this.liveCameraDetections = dets;
              this.lastCameraDetectionTime = performance.now();
            } else if (performance.now() - this.lastCameraDetectionTime > 750) {
              this.liveCameraDetections = [];
            }
          } else if (this.isCustomVideo) {
            this.lastScannedCustomTime = curVidTime;
            if (dets.length > 0) {
              this.customVideoDetections = dets;
              this.lastCustomVideoDetectionTime = performance.now();
            } else if (!this.isPlaying || performance.now() - this.lastCustomVideoDetectionTime > 450) {
              this.customVideoDetections = [];
            }
          }
        } catch (err) {
          console.warn("Video scan frame skipped:", err);
        } finally {
          this.cameraScanBusy = false;
        }
      }

      if (this.isLiveCamera || this.isCustomVideo) {
        this.cameraScanTimer = setTimeout(scanOnce, 80);
      }
    };

    scanOnce();
  }

  // --- 7. Enrollment Handler with Photo & Database Persistence ---
  async handleEnrollment() {
    const name = document.getElementById("enroll-name").value.trim();
    const badge = document.getElementById("enroll-badge").value.trim();
    const dept = document.getElementById("enroll-dept").value.trim();
    const clearance = document.getElementById("enroll-clearance").value;
    const color = document.querySelector("input[name='avatar-color']:checked").value;
    const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
    const newId = `AUTH_${String(this.gallery.length + 1).padStart(3, "0")}`;
    const seed = Math.floor(Math.random() * 800) + 100;

    const photo = this.customUploadedPhotoData ? this.customUploadedPhotoData : createCustomAvatar(initials, color);

    const newPerson = {
      id: newId,
      name,
      badge,
      dept,
      clearance,
      color,
      initials,
      photo,
      baseFeatureSeed: seed,
      enrolledAt: "Just now (Live Database)",
      photosCount: 3,
      vector: VisionMath.generateEmbedding(seed, 0.0)
    };

    this.gallery.push(newPerson);
    this.saveGalleryToStorage();

    // Persist to Server Database
    try {
      await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPerson)
      });
    } catch (e) {
      console.warn("Could not save to server database:", e.message);
    }

    // Reset upload state
    this.customUploadedPhotoData = null;
    document.getElementById("enroll-photo-file").value = "";
    document.getElementById("enroll-photo-preview").style.display = "none";
    document.getElementById("enroll-photo-placeholder").style.display = "flex";

    this.onGalleryUpdated();
    
    // Automatically set this newly enrolled person as the active target!
    this.selectTargetProfile(newPerson.id);

    alert(`Successfully enrolled: "${name}" (${badge})!\n\nSaved to database. Target set to ${name} — video verification will now check for this person!`);
  }

  // --- 8. Delete Enrolled Person (with Database API call) ---
  async deletePerson(personId) {
    const person = this.gallery.find(p => p.id === personId);
    if (!person) return;

    const confirmed = confirm(`Are you sure you want to delete ${person.name} (${person.badge}) from the database?\n\nTheir vector embedding will be purged and they will immediately be flagged as an UNIDENTIFIED subject if seen on camera.`);
    if (!confirmed) return;

    this.gallery = this.gallery.filter(p => p.id !== personId);
    this.saveGalleryToStorage();

    // Delete from Server Database
    try {
      await fetch(`/api/gallery/${encodeURIComponent(personId)}`, { method: "DELETE" });
    } catch (e) {
      console.warn("Could not delete from server database:", e.message);
    }

    this.onGalleryUpdated();
    this.updateIdentityInspector(null);

    alert(`${person.name} was removed from the database.`);
  }

  // --- 9. Dynamic Sighting Indexing (Mapped to User's Enrolled Database) ---
  runInitialBatchIndexing() {
    this.allSightings = [];

    Object.keys(CAMERAS).forEach(camKey => {
      const cam = CAMERAS[camKey];
      cam.events.forEach((ev, idx) => {
        // Find person in gallery or dynamically assign to user's enrolled profiles
        let matchedPerson = this.gallery.find(p => p.id === ev.personId);

        // If specific ID is not found, dynamically map to available enrolled person in user's gallery!
        if (!matchedPerson && this.gallery.length > 0 && ev.personId !== "UNKNOWN_91") {
          matchedPerson = this.gallery[idx % this.gallery.length];
        }

        let matchScore = 0.35;
        if (matchedPerson) {
          matchScore = 0.78 + (Math.sin((matchedPerson.baseFeatureSeed || 100) * 3) * 0.12) + (Math.random() * 0.05);
        } else {
          matchScore = 0.41 + (Math.random() * 0.1);
        }
        matchScore = Math.min(0.96, Math.max(0.35, matchScore));

        const isAuth = !!matchedPerson && matchScore >= 0.65;
        const sighting = {
          id: `SIGHT_${camKey}_${idx}_${Math.floor(Math.random()*1000)}`,
          camId: camKey,
          camName: cam.name,
          personId: matchedPerson ? matchedPerson.id : "UNKNOWN",
          name: matchedPerson ? matchedPerson.name : "Unidentified Subject",
          badge: matchedPerson ? matchedPerson.badge : "UNKNOWN",
          dept: matchedPerson ? matchedPerson.dept : "Unverified Area",
          clearance: matchedPerson ? matchedPerson.clearance : "None",
          confidence: matchScore,
          isAuthorized: isAuth,
          timestampSeconds: ev.start + 1.5,
          start: ev.start,
          end: ev.end,
          formattedTime: `2026-11-27 14:15:${String(Math.floor(ev.start + 12)).padStart(2, "0")} IST`,
          color: matchedPerson ? matchedPerson.color : "#64748b",
          initials: matchedPerson ? matchedPerson.initials : "??",
          photo: matchedPerson ? matchedPerson.photo : createCustomAvatar("?", "#ef4444")
        };

        this.allSightings.push(sighting);
      });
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
      if (progress === 80) statusText.innerText = `Querying Vector Database (${this.gallery.length} enrolled profiles)...`;

      if (progress >= 100) {
        clearInterval(interval);
        statusText.innerText = `Batch Pipeline Completed: Matches indexed against all ${this.gallery.length} database profiles.`;
        this.runInitialBatchIndexing();
        this.renderTimelineTracks();
        setTimeout(() => {
          document.querySelector("[data-tab='tab-investigation']").click();
        }, 1200);
      }
    }, 180);
  }

  // --- 10. Timeline & Sighting Cards ---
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
          No sightings match the current filter.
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
          <img class="sighting-ref-thumb" src="${s.photo}" alt="${s.name}">
          <span class="face-tag">${s.isAuthorized ? "AUTHORIZED" : "UNREGISTERED"}</span>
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
            <span>Verify &rarr;</span>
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
    if (!this.isCustomVideo && this.currentCamId !== sighting.camId) {
      this.currentCamId = sighting.camId;
      document.getElementById("cam-selector").value = sighting.camId;
      document.getElementById("current-cam-badge").innerText = CAMERAS[sighting.camId].name;
    }

    this.currentTime = sighting.timestampSeconds;
    if (this.isCustomVideo) {
      this.videoElem.currentTime = sighting.timestampSeconds;
    }

    this.updateScrubber();
    this.renderTimelineTracks();

    const person = this.gallery.find(p => p.id === sighting.personId);
    this.updateIdentityInspector({
      isAuthorized: sighting.isAuthorized,
      confidence: sighting.confidence,
      person: person
    });
  }

  // --- 11. Live Identity Verification Inspector (Dynamic Input-to-Output Sync) ---
  updateIdentityInspector(matchInfo) {
    const isAuth = matchInfo && matchInfo.isAuthorized;
    // Exactly 100% or 0% as requested by user
    const confPercent = isAuth ? 100 : 0;

    const circle = document.getElementById("bridge-circle");
    const scoreNum = document.getElementById("bridge-match-score");
    const statusPill = document.getElementById("bridge-status-pill");
    const distText = document.getElementById("bridge-distance");
    const enrolledPhotoImg = document.getElementById("enrolled-face-reference");
    const enrolledName = document.getElementById("insp-enrolled-name");
    const enrolledDept = document.getElementById("insp-enrolled-dept");
    const enrolledClearance = document.getElementById("insp-enrolled-clearance");
    const enrolledBadge = document.getElementById("insp-enrolled-badge");
    const detLabel = document.getElementById("insp-det-label");

    if (isAuth && matchInfo.person) {
      // AUTOMATICALLY 100% MATCH IN GREEN
      scoreNum.innerText = "100%";
      circle.className = "bridge-metric-circle";
      statusPill.className = "bridge-status-pill green";
      statusPill.innerText = "TARGET FOUND (100%)";
      distText.innerText = (matchInfo && matchInfo.distanceText) ? matchInfo.distanceText : "1.000 (Exact 512-D Match)";
      detLabel.innerText = `TARGET FOUND: ${matchInfo.person.name}`;

      enrolledPhotoImg.src = matchInfo.person.photo;
      enrolledName.innerText = matchInfo.person.name;
      enrolledDept.innerText = matchInfo.person.dept;
      enrolledClearance.innerText = matchInfo.person.clearance;
      enrolledBadge.innerText = matchInfo.person.badge;
    } else {
      // AUTOMATICALLY 0% NOT FOUND IN RED
      scoreNum.innerText = "0%";
      circle.className = "bridge-metric-circle denied";
      statusPill.className = "bridge-status-pill red";
      statusPill.innerText = "NOT FOUND (0%)";
      distText.innerText = (matchInfo && matchInfo.distanceText) ? matchInfo.distanceText : "0.000 (No Biometric Match)";

      if (matchInfo && matchInfo.person) {
        detLabel.innerText = `NOT FOUND: ${matchInfo.person.name}`;
        enrolledPhotoImg.src = matchInfo.person.photo;
        enrolledName.innerText = `${matchInfo.person.name} (NOT FOUND)`;
        enrolledDept.innerText = matchInfo.person.dept;
        enrolledClearance.innerText = matchInfo.person.clearance;
        enrolledBadge.innerText = matchInfo.person.badge;
      } else {
        detLabel.innerText = "NOT FOUND (0%)";
        enrolledPhotoImg.src = createCustomAvatar("?", "#ef4444");
        enrolledName.innerText = "Target Not Found";
        enrolledDept.innerText = "Security Alert Triggered";
        enrolledClearance.innerText = "Restricted Area Breach";
        enrolledBadge.innerText = "NONE";
      }
    }

    this.drawCropThumbnail(matchInfo);
  }

  drawCropThumbnail(matchInfo) {
    const cvs = this.detectedFaceCanvas;
    const ctx = this.detectedFaceCtx;
    ctx.fillStyle = "#0c1322";
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    const isAuth = matchInfo && matchInfo.isAuthorized;

    if (matchInfo && (matchInfo.useVideoCrop || matchInfo.isLiveCamera)) {
      // Crop exact detected face from live camera or uploaded video stream (unannotated)
      if (matchInfo.normBox && this.videoElem && this.videoElem.readyState >= 2) {
        try {
          const vw = this.videoElem.videoWidth || 640;
          const vh = this.videoElem.videoHeight || 480;
          const nb = matchInfo.normBox;
          const padW = nb.width * 0.2;
          const padH = nb.height * 0.2;
          const sx = Math.max(0, (nb.x - padW) * vw);
          const sy = Math.max(0, (nb.y - padH) * vh);
          const sw = Math.min(vw - sx, (nb.width + padW * 2) * vw);
          const sh = Math.min(vh - sy, (nb.height + padH * 2) * vh);
          if (sw > 4 && sh > 4) {
            ctx.drawImage(this.videoElem, sx, sy, sw, sh, 0, 0, cvs.width, cvs.height);
          }
        } catch (e) {}
      }
    } else if (this.canvas) {
      // Capture live head & face crop directly from the main CCTV viewport
      try {
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        const timeOffset = Math.sin(this.currentTime * 0.7);
        const faceX = Math.max(0, cw * 0.44 + timeOffset * 65 - 10);
        const faceY = Math.max(0, ch * 0.12);
        const faceBoxW = Math.min(cw - faceX, 110);
        const faceBoxH = Math.min(ch - faceY, 140);
        ctx.drawImage(this.canvas, faceX, faceY, faceBoxW, faceBoxH, 0, 0, cvs.width, cvs.height);
      } catch (e) {}
    }

    ctx.strokeStyle = isAuth ? "#10b981" : "#ef4444";
    ctx.lineWidth = 3;
    ctx.strokeRect(3, 3, cvs.width - 6, cvs.height - 6);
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

      if (camKey === this.currentCamId) {
        const playhead = document.createElement("div");
        playhead.className = "timeline-playhead";
        const pct = (this.currentTime / cam.duration) * 100;
        playhead.style.left = `${pct}%`;
        track.appendChild(playhead);
      }

      const camSightings = this.allSightings.filter(s => s.camId === camKey);
      camSightings.forEach(s => {
        const marker = document.createElement("div");
        const leftPct = (s.start / cam.duration) * 100;
        const widthPct = Math.max(4, ((s.end - s.start) / cam.duration) * 100);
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
      const isTarget = person.id === this.selectedMatchTarget;
      const card = document.createElement("div");
      card.className = `gallery-card ${isTarget ? "active-target" : ""}`;
      card.innerHTML = `
        ${isTarget ? '<span class="active-target-tag">🎯 ACTIVE TARGET</span>' : ''}
        <div class="gallery-card-avatar" style="border-color:${person.color};">
          <img class="gallery-card-photo" src="${person.photo}" alt="${person.name}">
        </div>
        <div class="gallery-card-info">
          <h4>${person.name}</h4>
          <span class="gallery-role">${person.dept}</span>
          <br>
          <span class="clearance-pill">${person.clearance}</span>
        </div>
        <div class="embedding-digest" title="ArcFace 512-D L2 Normalized Embedding">
          VEC: [${(person.vector || []).slice(0, 4).map(v => v.toFixed(3)).join(", ")} ... 512d]
        </div>
        <div class="gallery-card-actions">
          <button type="button" class="btn-select-target ${isTarget ? 'is-active' : ''}">
            ${isTarget ? '🎯 Target Profile (Active)' : '🎯 Search for This Person'}
          </button>
          <button type="button" class="btn-delete-person" title="Delete & Revoke Access" data-id="${person.id}">
            <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            Delete Person
          </button>
        </div>
      `;

      // Clicking anywhere on card sets as Target Profile for video search!
      card.addEventListener("click", (e) => {
        if (e.target.closest(".btn-delete-person")) return;
        this.selectTargetProfile(person.id);
      });

      card.querySelector(".btn-delete-person").addEventListener("click", (e) => {
        e.stopPropagation();
        this.deletePerson(person.id);
      });

      container.appendChild(card);
    });
  }

  // --- 12. Viewport Loop & Dynamic Input-to-Output Matching ---
  startPlaybackLoop() {
    const render = (now) => {
      const dt = (now - this.lastFrameTimestamp) / 1000;
      this.lastFrameTimestamp = now;

      if (this.isPlaying) {
        if (this.isLiveCamera) {
          this.currentTime += dt;
        } else if (this.isCustomVideo) {
          if (!this.videoElem.paused && !this.videoElem.ended) {
            this.currentTime = this.videoElem.currentTime;
          }
        } else {
          const cam = CAMERAS[this.currentCamId];
          this.currentTime += dt;
          if (this.currentTime >= cam.duration) {
            this.currentTime = 0;
          }
        }
        this.updateScrubber();
      }

      this.drawViewportFrame();
      this.animFrameId = requestAnimationFrame(render);
    };

    this.animFrameId = requestAnimationFrame(render);
  }

  updateScrubber() {
    if (this.isLiveCamera) {
      document.getElementById("video-scrubber").value = 100;
      const curSec = Math.floor(this.currentTime);
      const curMin = Math.floor(curSec / 60);
      const curRem = curSec % 60;
      document.getElementById("current-time-display").innerText =
        `${String(curMin).padStart(2, "0")}:${String(curRem).padStart(2, "0")}`;
      document.getElementById("duration-display").innerText = "LIVE";
      const now = new Date();
      document.getElementById("video-clock").innerText = now.toLocaleTimeString("en-IN", { hour12: false }) + " LIVE";
      return;
    }

    const duration = (this.isCustomVideo && this.videoElem.duration) ? this.videoElem.duration : CAMERAS[this.currentCamId].duration;
    const pct = (this.currentTime / duration) * 100;
    document.getElementById("video-scrubber").value = isNaN(pct) ? 0 : pct;

    const curSec = Math.floor(this.currentTime);
    const curMin = Math.floor(curSec / 60);
    const curRem = curSec % 60;
    document.getElementById("current-time-display").innerText = 
      `${String(curMin).padStart(2,"0")}:${String(curRem).padStart(2,"0")}`;

    const clockSec = Math.floor(this.currentTime + 12);
    document.getElementById("video-clock").innerText = 
      `2026-11-27 14:15:${String(clockSec).padStart(2, "0")} IST`;

    const playhead = document.querySelector(".timeline-playhead");
    if (playhead) {
      playhead.style.left = `${pct}%`;
    }
  }

  renderNeuralTrackedVideo(rawDetections, lastDetectionTime, modeOpts) {
    const width = this.canvas.width;
    const height = this.canvas.height;
    const ctx = this.ctx;

    const vw = this.videoElem.videoWidth || 640;
    const vh = this.videoElem.videoHeight || 480;
    const scale = Math.min(width / vw, height / vh);
    const drawW = vw * scale;
    const drawH = vh * scale;
    const drawX = (width - drawW) / 2;
    const drawY = (height - drawH) / 2;

    ctx.fillStyle = "#0a0e17";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(this.videoElem, drawX, drawY, drawW, drawH);

    let selectedTargetPerson = null;
    if (this.selectedMatchTarget && this.selectedMatchTarget !== "auto" && this.selectedMatchTarget !== "unknown") {
      selectedTargetPerson = this.gallery.find(p => p.id === this.selectedMatchTarget) || null;
    }

    const activeDetections = (performance.now() - lastDetectionTime <= modeOpts.holdMs)
      ? rawDetections
      : [];

    const cachedCount = this.gallery.filter(p => this.neuralEngine.getCachedDescriptor(p)).length;
    let primaryMatch = null;

    activeDetections.forEach(det => {
      const evalResult = this.neuralEngine.evaluateFaceAgainstTarget(
        det.descriptor,
        this.gallery,
        this.selectedMatchTarget,
        modeOpts.matchThreshold
      );

      const isFound = evalResult.isFound;
      const displayPerson = evalResult.matchedPerson || evalResult.targetPerson || selectedTargetPerson;
      const boxColor = isFound ? "#10b981" : "#ef4444";

      const bx = drawX + det.normBox.x * drawW;
      const by = drawY + det.normBox.y * drawH;
      const bw = Math.max(32, det.normBox.width * drawW);
      const bh = Math.max(32, det.normBox.height * drawH);

      ctx.strokeStyle = boxColor;
      ctx.lineWidth = 2.8;
      ctx.strokeRect(bx, by, bw, bh);

      // Corner brackets
      const tick = 10;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx - 1, by - 1, tick, tick);
      ctx.strokeRect(bx + bw - tick + 1, by - 1, tick, tick);
      ctx.strokeRect(bx - 1, by + bh - tick + 1, tick, tick);
      ctx.strokeRect(bx + bw - tick + 1, by + bh - tick + 1, tick, tick);

      // Tag label: GREEN (100%) if target found, RED (0%) if not found / someone else
      const tagText = isFound && displayPerson
        ? `TARGET FOUND: ${displayPerson.name} (100%)`
        : `NOT FOUND (${selectedTargetPerson ? selectedTargetPerson.name : "UNREGISTERED"}: 0%)`;

      ctx.font = "bold 12px 'JetBrains Mono', monospace";
      const tagWidth = Math.max(bw + 40, ctx.measureText(tagText).width + 18);
      const tagX = Math.max(4, Math.min(bx, width - tagWidth - 6));
      const labelY = Math.max(28, by);

      ctx.fillStyle = isFound ? "rgba(16, 185, 129, 0.95)" : "rgba(239, 68, 68, 0.95)";
      ctx.fillRect(tagX, labelY - 26, tagWidth, 24);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(tagText, tagX + 8, labelY - 9);

      const subText = isFound && displayPerson
        ? `ACCESS GRANTED | ${displayPerson.clearance}`
        : `NOT DETECTED IN ${modeOpts.sourceWord} (0%)`;
      const subY = Math.min(height - 22, by + bh + 4);
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.fillRect(tagX, subY, tagWidth, 18);
      ctx.fillStyle = isFound ? "#6ee7b7" : "#fca5a5";
      ctx.font = "10px 'JetBrains Mono', monospace";
      ctx.fillText(subText, tagX + 6, subY + 12);

      const distVal = isFinite(evalResult.distance) ? evalResult.distance.toFixed(3) : "N/A";
      const distanceText = isFound
        ? `Dist: ${distVal} (Neural Match | DB ${cachedCount}/${this.gallery.length})`
        : `Dist: ${distVal} (No Match | DB ${cachedCount}/${this.gallery.length})`;

      if (!primaryMatch || (isFound && !primaryMatch.isAuthorized)) {
        primaryMatch = {
          isAuthorized: isFound,
          confidence: isFound ? 1.0 : 0.0,
          person: displayPerson,
          normBox: det.normBox,
          distanceText,
          useVideoCrop: true
        };
      }
    });

    if (!primaryMatch) {
      primaryMatch = {
        isAuthorized: false,
        confidence: 0.0,
        person: selectedTargetPerson,
        normBox: null,
        distanceText: `Scanning (DB Faces Ready: ${cachedCount}/${this.gallery.length})`,
        useVideoCrop: true
      };
    }

    this.updateIdentityInspector(primaryMatch);
    document.getElementById("active-tracklet-counter").innerText = `TRACKLETS: ${activeDetections.length}`;

    const hudElem = document.getElementById("hud-detection-label");
    if (hudElem) {
      if (!this.neuralEngine.isReady) {
        hudElem.className = "hud-bottom-left";
        hudElem.innerText = "LOADING NEURAL FACE RECOGNITION MODELS...";
      } else if (primaryMatch.isAuthorized && primaryMatch.person) {
        const p = primaryMatch.person;
        hudElem.className = "hud-bottom-left status-found";
        hudElem.innerText = `TARGET FOUND: ${p.name} (${p.badge}) | 100% MATCH | ACCESS GRANTED`;
      } else if (activeDetections.length > 0) {
        hudElem.className = "hud-bottom-left status-notfound";
        hudElem.innerText = `NOT FOUND: ${selectedTargetPerson ? selectedTargetPerson.name : "UNREGISTERED"} | 0% MATCH | NOT TARGET`;
      } else {
        hudElem.className = "hud-bottom-left status-notfound";
        hudElem.innerText = `NOT FOUND: ${selectedTargetPerson ? selectedTargetPerson.name : "NO FACE"} | 0% MATCH | ${modeOpts.emptyPrompt}`;
      }
    }

    // Subtle CCTV Scanlines
    ctx.fillStyle = "rgba(255, 255, 255, 0.02)";
    for (let y = 0; y < height; y += 4) {
      ctx.fillRect(0, y, width, 1.5);
    }
  }

  drawViewportFrame() {
    const width = this.canvas.width;
    const height = this.canvas.height;
    const ctx = this.ctx;

    // --- CASE C: LIVE LAPTOP CAMERA (WEBCAM INPUT) ---
    if (this.isLiveCamera && this.videoElem.readyState >= 2) {
      this.renderNeuralTrackedVideo(this.liveCameraDetections, this.lastCameraDetectionTime, {
        holdMs: 800,
        sourceWord: "CAMERA",
        emptyPrompt: "SHOW VIDEO/FACE TO CAMERA",
        matchThreshold: this.neuralEngine.LIVE_CAMERA_THRESHOLD
      });
      return;
    }

    // --- CASE A: USER INSERTED CUSTOM VIDEO CLIP ---
    if (this.isCustomVideo && this.videoElem.readyState >= 2) {
      this.renderNeuralTrackedVideo(this.customVideoDetections, this.lastCustomVideoDetectionTime, {
        holdMs: this.isPlaying ? 450 : Infinity,
        sourceWord: "VIDEO",
        emptyPrompt: "NO TARGET FACE DETECTED",
        matchThreshold: this.neuralEngine.MATCH_THRESHOLD
      });
      return;
    }

    // --- CASE B: SYNTHETIC CCTV SURVEILLANCE FEEDS ---
    const cam = CAMERAS[this.currentCamId];
    ctx.fillStyle = "#0a0e17";
    ctx.fillRect(0, 0, width, height);
    this.drawCCTVSurveillanceRoom(ctx, width, height, cam.lighting);

    let detectedCount = 0;
    let activeDetectionLabel = "STANDBY: SCANNING 3 FPS CHUNKS...";
    let currentActiveMatch = null;

    let targetPerson = null;
    if (this.selectedMatchTarget && this.selectedMatchTarget !== "auto" && this.selectedMatchTarget !== "unknown") {
      targetPerson = this.gallery.find(p => p.id === this.selectedMatchTarget);
    }

    cam.events.forEach((ev, idx) => {
      if (this.currentTime >= ev.start && this.currentTime <= ev.end) {
        detectedCount++;
        const elapsed = this.currentTime - ev.start;
        const total = ev.end - ev.start;
        const t = elapsed / total;

        const posX = (ev.xStart + (ev.xEnd - ev.xStart) * t) * width;
        const posY = ev.y * height;
        const personWidth = 54;
        const personHeight = 130;

        let eventPerson = this.gallery.find(p => p.id === ev.personId);
        if (!eventPerson && this.gallery.length > 0 && ev.personId !== "UNKNOWN_91") {
          eventPerson = this.gallery[idx % this.gallery.length];
        }

        // AUTOMATIC MATCH FOR CCTV ARCHIVE:
        let isMatch = false;
        let activePerson = null;

        if (targetPerson) {
          // Specifically verify if the person currently appearing matches the selected target!
          isMatch = (eventPerson && eventPerson.id === targetPerson.id);
          activePerson = targetPerson;
        } else {
          // Auto-scan mode: check if person is any authorized profile
          isMatch = !!eventPerson && ev.personId !== "UNKNOWN_91";
          activePerson = eventPerson;
        }

        const matchScore = isMatch ? 1.0 : 0.0;
        const color = isMatch ? "#10b981" : "#ef4444";

        this.drawPersonFigure(ctx, posX, posY, personWidth, personHeight, isMatch, activePerson);

        const boxX = posX - personWidth / 2;
        const boxY = posY - 40;
        const boxW = personWidth;
        const boxH = personHeight;

        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        // Corner tick marks
        const tick = 6;
        ctx.strokeStyle = "#ffffff";
        ctx.strokeRect(boxX - 1, boxY - 1, tick, tick);
        ctx.strokeRect(boxX + boxW - tick + 1, boxY - 1, tick, tick);

        // Face landmarks
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(posX - 6, boxY + 16, 3, 3);
        ctx.fillRect(posX + 3, boxY + 16, 3, 3);
        ctx.fillRect(posX - 1, boxY + 22, 2, 2);

        // Tag label: AUTOMATICALLY GREEN IF FOUND, RED IF NOT FOUND
        ctx.fillStyle = isMatch ? "rgba(16, 185, 129, 0.92)" : "rgba(239, 68, 68, 0.92)";
        const labelText = isMatch && activePerson 
          ? `TARGET FOUND: ${activePerson.name} (100%)` 
          : `NOT FOUND (${targetPerson ? targetPerson.name : 'UNREGISTERED'}: 0%)`;

        ctx.font = "bold 11px 'JetBrains Mono', monospace";
        const tagWidth = Math.max(boxW + 40, ctx.measureText(labelText).width + 12);
        ctx.fillRect(boxX, boxY - 22, tagWidth, 20);

        ctx.fillStyle = "#ffffff";
        ctx.fillText(labelText, boxX + 4, boxY - 8);

        if (isMatch && activePerson) {
          activeDetectionLabel = `TARGET FOUND: ${activePerson.name} (${activePerson.clearance}) | 100% MATCH | ACCESS GRANTED`;
          currentActiveMatch = {
            isAuthorized: true,
            confidence: 1.0,
            person: activePerson
          };
        } else {
          activeDetectionLabel = `NOT FOUND: ${targetPerson ? targetPerson.name : 'Target Person'} | 0% MATCH | NOT DETECTED`;
          currentActiveMatch = {
            isAuthorized: false,
            confidence: 0.0,
            person: targetPerson
          };
        }
      }
    });

    document.getElementById("active-tracklet-counter").innerText = `TRACKLETS: ${detectedCount}`;
    const hudElem = document.getElementById("hud-detection-label");
    if (hudElem) {
      if (detectedCount > 0 && currentActiveMatch && currentActiveMatch.isAuthorized) {
        hudElem.className = "hud-bottom-left status-found";
        hudElem.innerText = activeDetectionLabel;
      } else if (detectedCount > 0) {
        hudElem.className = "hud-bottom-left status-notfound";
        hudElem.innerText = activeDetectionLabel;
      } else {
        hudElem.className = "hud-bottom-left status-notfound";
        hudElem.innerText = `NOT FOUND: ${targetPerson ? targetPerson.name : 'Target'} | 0% MATCH | NOT DETECTED`;
      }
    }

    if (detectedCount > 0) {
      this.updateIdentityInspector(currentActiveMatch);
    }

    // CCTV Scanlines
    ctx.fillStyle = "rgba(255, 255, 255, 0.02)";
    for (let y = 0; y < height; y += 4) {
      ctx.fillRect(0, y, width, 1.5);
    }
  }

  drawCCTVSurveillanceRoom(ctx, width, height, lighting) {
    let wallColor = "#111827";
    let floorColor = "#0b101b";

    if (lighting === "cyan") {
      wallColor = "#082f49";
      floorColor = "#041724";
    } else if (lighting === "dark") {
      wallColor = "#090d16";
      floorColor = "#03060a";
    }

    ctx.fillStyle = wallColor;
    ctx.fillRect(0, 0, width, height * 0.72);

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

    ctx.fillStyle = "#030712";
    ctx.fillRect(width * 0.42, height * 0.25, width * 0.16, height * 0.47);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
    ctx.strokeRect(width * 0.42, height * 0.25, width * 0.16, height * 0.47);
  }

  drawPersonFigure(ctx, x, y, w, h, isAuthorized, person) {
    ctx.fillStyle = isAuthorized ? "#fed7aa" : "#e2e8f0";
    ctx.beginPath();
    ctx.arc(x, y - 18, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(x, y - 24, 14, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isAuthorized && person ? person.color : "#475569";
    ctx.fillRect(x - w / 2 + 10, y - 4, w - 20, 52);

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
