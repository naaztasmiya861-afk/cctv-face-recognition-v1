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

// --- 4B. SCRFD & RetinaFace Detection + ArcFace 512-D Cosine Recognition Engine ---
const ARCFACE_REF_PTS = [
  [38.2946, 51.6963],
  [73.5318, 51.5014],
  [56.0252, 71.7366],
  [41.5493, 92.3655],
  [70.7299, 92.2041]
];

const DETECTOR_INPUT_SIZE = 640;

class NeuralFaceEngine {
  constructor() {
    this.isReady = false;
    this.loadPromise = null;
    this.lastError = "";
    this.scrfdSession = null;
    this.scrfdInputName = "input.1";
    this.scrfdOutputNames = [];
    this.retinaSession = null;
    this.retinaInputName = "input";
    this.retinaOutputNames = [];
    this.arcfaceSession = null;
    this.arcfaceInputName = "input.1";
    this.arcfaceOutputName = "516";
    this._ortQueue = Promise.resolve();
    this.descriptorCache = new Map(); // cacheKey -> Float32Array(512) | null
    this.pendingKeys = new Set();
    this.detCanvas = document.createElement("canvas");
    this.detCanvas.width = DETECTOR_INPUT_SIZE;
    this.detCanvas.height = DETECTOR_INPUT_SIZE;
    this.detCtx = this.detCanvas.getContext("2d", { willReadFrequently: true });
    this.scrfdTensorBuf = new Float32Array(3 * DETECTOR_INPUT_SIZE * DETECTOR_INPUT_SIZE);
    this.retinaTensorBuf = new Float32Array(3 * DETECTOR_INPUT_SIZE * DETECTOR_INPUT_SIZE);
    this.retinaPriors = this.buildRetinaPriors(DETECTOR_INPUT_SIZE);
    this.frameCanvas = document.createElement("canvas");
    this.frameCtx = this.frameCanvas.getContext("2d", { willReadFrequently: true });
    this.padCanvas = document.createElement("canvas");
    this.padCtx = this.padCanvas.getContext("2d", { willReadFrequently: true });
    this.tileCanvas = document.createElement("canvas");
    this.tileCtx = this.tileCanvas.getContext("2d", { willReadFrequently: true });
    this.tileCursor = 0;
    this.alignCanvas = document.createElement("canvas");
    this.alignCanvas.width = 112;
    this.alignCanvas.height = 112;
    this.alignCtx = this.alignCanvas.getContext("2d", { willReadFrequently: true });
    // Cosine distance = 1 - cosineSimilarity(u, v) on 512-D ArcFace unit embeddings
    this.STRICT_THRESHOLD = 0.46;
    this.MATCH_THRESHOLD = 0.56;
    this.LIVE_CAMERA_THRESHOLD = 0.60;
    this.MARGIN_THRESHOLD = 0.06;
  }

  buildRetinaPriors(size = DETECTOR_INPUT_SIZE) {
    const strides = [8, 16, 32];
    const minSizes = [[16, 32], [64, 128], [256, 512]];
    const priors = [];
    for (let k = 0; k < strides.length; k++) {
      const step = strides[k];
      const fw = Math.ceil(size / step);
      const fh = Math.ceil(size / step);
      for (let i = 0; i < fh; i++) {
        for (let j = 0; j < fw; j++) {
          for (const ms of minSizes[k]) {
            priors.push([
              ((j + 0.5) * step) / size,
              ((i + 0.5) * step) / size,
              ms / size,
              ms / size
            ]);
          }
        }
      }
    }
    return priors;
  }

  async ensureLoaded() {
    if (this.isReady) return true;
    if (this.loadPromise) return this.loadPromise;
    if (typeof window.ort === "undefined") {
      this.lastError = "ONNX RUNTIME WEB NOT LOADED";
      return false;
    }

    this.loadPromise = (async () => {
      try {
        const modelUri = "/models";
        window.ort.env.wasm.wasmPaths = "/ort/";
        window.ort.env.wasm.numThreads = 1;

        const [scrfdSession, retinaSession, arcSession] = await Promise.all([
          window.ort.InferenceSession.create(`${modelUri}/det_500m.onnx`, {
            executionProviders: ["wasm"]
          }),
          window.ort.InferenceSession.create(`${modelUri}/retinaface_mnet025.onnx`, {
            executionProviders: ["wasm"]
          }).catch((err) => {
            console.warn("RetinaFace model not found, continuing without it", err);
            return null;
          }),
          window.ort.InferenceSession.create(`${modelUri}/w600k_mbf.onnx`, {
            executionProviders: ["wasm"]
          })
        ]);

        this.scrfdSession = scrfdSession;
        this.scrfdInputName = scrfdSession.inputNames[0] || "input.1";
        this.scrfdOutputNames = scrfdSession.outputNames || [];

        this.retinaSession = retinaSession;
        if (retinaSession) {
          this.retinaInputName = retinaSession.inputNames[0] || "input";
          this.retinaOutputNames = retinaSession.outputNames || [];
        }

        this.arcfaceSession = arcSession;
        this.arcfaceInputName = arcSession.inputNames[0] || "input.1";
        this.arcfaceOutputName = arcSession.outputNames[0] || "516";
        this.isReady = true;
        this.lastError = "";

        const modelsPill = document.getElementById("models-status-pill");
        if (modelsPill) {
          modelsPill.innerText = "SCRFD + RetinaFace + ArcFace Ready";
          modelsPill.classList.add("loaded");
        }
        return true;
      } catch (err) {
        console.error("Error loading SCRFD / RetinaFace / ArcFace ONNX models:", err);
        this.lastError = "FAILED TO LOAD SCRFD / RETINAFACE / ARCFACE ONNX WEIGHTS";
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
    if (!person) return null;
    const key = this.getPersonCacheKey(person);
    if (key && this.descriptorCache.has(key)) {
      return this.descriptorCache.get(key) || null;
    }
    // Only trust a persisted 512-D vector when explicitly tagged by the current ArcFace extractor
    if (person.vectorModel === "arcface_w600k_mbf_v1" && Array.isArray(person.vector) && person.vector.length === 512) {
      const vec = new Float32Array(person.vector);
      if (key) this.descriptorCache.set(key, vec);
      return vec;
    }
    return null;
  }

  getExtraPhotoKey(person, photo, index) {
    return `${person.id || "id"}_extra_${index}_${photo.length}`;
  }

  // Face descriptors from every enrolled photo of this person
  getCachedDescriptors(person) {
    const list = [];
    const main = this.getCachedDescriptor(person);
    if (main) list.push(main);
    (person?.extraPhotos || []).forEach((photo, i) => {
      const extra = this.descriptorCache.get(this.getExtraPhotoKey(person, photo, i));
      if (extra) list.push(extra);
    });
    return list;
  }

  async ensureExtraDescriptors(person) {
    const photos = person?.extraPhotos || [];
    if (!photos.length || !(await this.ensureLoaded())) return;
    for (let i = 0; i < photos.length; i++) {
      const key = this.getExtraPhotoKey(person, photos[i], i);
      if (this.descriptorCache.has(key) || this.pendingKeys.has(key)) continue;
      this.pendingKeys.add(key);
      try {
        const det = await this.extractDescriptorFromPhoto(photos[i]);
        this.descriptorCache.set(key, det ? det.descriptor : null);
      } catch (err) {
        console.warn("Could not read an extra photo for", person.name, err);
        this.descriptorCache.set(key, null);
      } finally {
        this.pendingKeys.delete(key);
      }
    }
  }

  async extractDescriptorFromPhoto(photo) {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = photo;
    });
    return this.extractDescriptorFromSource(img);
  }

  cosineSimilarity(a, b) {
    if (!a || !b || a.length !== b.length || a.length === 0) return -1;
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
      const va = a[i];
      const vb = b[i];
      dot += va * vb;
      normA += va * va;
      normB += vb * vb;
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom > 1e-8 ? dot / denom : -1;
  }

  cosineDistance(a, b) {
    const sim = this.cosineSimilarity(a, b);
    if (!Number.isFinite(sim)) return 1.0;
    return 1.0 - Math.max(-1.0, Math.min(1.0, sim));
  }

  computeSimilarityTransform(srcPts, dstPts) {
    const n = srcPts.length;
    let sx = 0, sy = 0, dx = 0, dy = 0;
    for (let i = 0; i < n; i++) {
      sx += srcPts[i][0];
      sy += srcPts[i][1];
      dx += dstPts[i][0];
      dy += dstPts[i][1];
    }
    const msx = sx / n;
    const msy = sy / n;
    const mdx = dx / n;
    const mdy = dy / n;
    let varSrc = 0;
    let covA = 0;
    let covB = 0;
    for (let i = 0; i < n; i++) {
      const ux = srcPts[i][0] - msx;
      const uy = srcPts[i][1] - msy;
      const vx = dstPts[i][0] - mdx;
      const vy = dstPts[i][1] - mdy;
      varSrc += ux * ux + uy * uy;
      covA += ux * vx + uy * vy;
      covB += ux * vy - uy * vx;
    }
    if (varSrc < 1e-6) {
      return { a: 1, b: 0, tx: mdx - msx, ty: mdy - msy };
    }
    const a = covA / varSrc;
    const b = covB / varSrc;
    const tx = mdx - (a * msx - b * msy);
    const ty = mdy - (b * msx + a * msy);
    return { a, b, tx, ty };
  }

  runOrtSession(session, feeds) {
    const exec = async () => session.run(feeds);
    const next = this._ortQueue.then(exec, exec);
    this._ortQueue = next.catch(() => { });
    return next;
  }

  async runArcFaceSession(tensor) {
    const outMap = await this.runOrtSession(this.arcfaceSession, { [this.arcfaceInputName]: tensor });
    return outMap[this.arcfaceOutputName].data;
  }

  applyBoxNMS(dets, iouThreshold = 0.40) {
    if (!Array.isArray(dets) || dets.length <= 1) return dets || [];
    const sorted = [...dets].sort((a, b) => b.score - a.score);
    const keep = [];
    for (const det of sorted) {
      const dup = keep.some(k => this.computeBoxIoU(k.box, det.box) >= iouThreshold);
      if (!dup) keep.push(det);
    }
    return keep;
  }

  prepareDetectorInput(sourceEl, enhanceContrast = false) {
    const sw = sourceEl.videoWidth || sourceEl.naturalWidth || sourceEl.width || 0;
    const sh = sourceEl.videoHeight || sourceEl.naturalHeight || sourceEl.height || 0;
    if (!sw || !sh) return null;

    const size = DETECTOR_INPUT_SIZE;
    const detScale = Math.min(size / sw, size / sh);
    const dw = Math.max(1, Math.round(sw * detScale));
    const dh = Math.max(1, Math.round(sh * detScale));

    this.detCtx.fillStyle = "#000000";
    this.detCtx.fillRect(0, 0, size, size);
    this.detCtx.filter = enhanceContrast ? "contrast(1.16) saturate(1.05)" : "none";
    this.detCtx.drawImage(sourceEl, 0, 0, sw, sh, 0, 0, dw, dh);
    this.detCtx.filter = "none";

    return {
      imgData: this.detCtx.getImageData(0, 0, size, size).data,
      detScale,
      srcW: sw,
      srcH: sh
    };
  }

  normalizeDecodedDetection(x1, y1, x2, y2, pts, score, detScale, srcW, srcH, detectorName) {
    const bx1 = Math.max(0, Math.min(srcW, x1 / detScale));
    const by1 = Math.max(0, Math.min(srcH, y1 / detScale));
    const bx2 = Math.max(0, Math.min(srcW, x2 / detScale));
    const by2 = Math.max(0, Math.min(srcH, y2 / detScale));
    const bw = bx2 - bx1;
    const bh = by2 - by1;
    if (bw <= 4 || bh <= 4) return null;
    const fivePts = pts.map(([px, py]) => [px / detScale, py / detScale]);
    return {
      box: { x: bx1, y: by1, width: bw, height: bh },
      fivePts,
      score,
      detector: detectorName
    };
  }

  async detectWithScrfd(prep, minConf = 0.40) {
    if (!this.scrfdSession || !prep) return [];
    const { imgData, detScale, srcW, srcH } = prep;
    const size = DETECTOR_INPUT_SIZE;
    const plane = size * size;
    const buf = this.scrfdTensorBuf;

    for (let p = 0; p < plane; p++) {
      const idx = p * 4;
      buf[p] = (imgData[idx] - 127.5) / 128.0;
      buf[plane + p] = (imgData[idx + 1] - 127.5) / 128.0;
      buf[2 * plane + p] = (imgData[idx + 2] - 127.5) / 128.0;
    }

    const tensor = new window.ort.Tensor("float32", buf, [1, 3, size, size]);
    const outMap = await this.runOrtSession(this.scrfdSession, { [this.scrfdInputName]: tensor });

    const byStride = { 8: {}, 16: {}, 32: {} };
    const anchorToStride = { 12800: 8, 3200: 16, 800: 32 };
    for (const name of this.scrfdOutputNames) {
      const t = outMap[name];
      if (!t || !t.dims || t.dims.length < 2) continue;
      const stride = anchorToStride[t.dims[0]];
      if (!stride) continue;
      if (t.dims[1] === 1) byStride[stride].scores = t.data;
      else if (t.dims[1] === 4) byStride[stride].bboxes = t.data;
      else if (t.dims[1] === 10) byStride[stride].kps = t.data;
    }

    const raw = [];
    for (const stride of [8, 16, 32]) {
      const head = byStride[stride];
      if (!head.scores || !head.bboxes || !head.kps) continue;
      const cols = size / stride;
      for (let i = 0; i < head.scores.length; i++) {
        const sc = head.scores[i];
        if (sc < minConf) continue;
        const cell = Math.floor(i / 2);
        const cx = (cell % cols) * stride;
        const cy = Math.floor(cell / cols) * stride;
        const bOff = i * 4;
        const kOff = i * 10;
        const det = this.normalizeDecodedDetection(
          cx - head.bboxes[bOff] * stride,
          cy - head.bboxes[bOff + 1] * stride,
          cx + head.bboxes[bOff + 2] * stride,
          cy + head.bboxes[bOff + 3] * stride,
          [0, 1, 2, 3, 4].map(k => [
            cx + head.kps[kOff + k * 2] * stride,
            cy + head.kps[kOff + k * 2 + 1] * stride
          ]),
          sc,
          detScale,
          srcW,
          srcH,
          "scrfd"
        );
        if (det) raw.push(det);
      }
    }
    return this.applyBoxNMS(raw, 0.40);
  }

  async detectWithRetinaFace(prep, minConf = 0.50) {
    if (!this.retinaSession || !prep) return [];
    const { imgData, detScale, srcW, srcH } = prep;
    const size = DETECTOR_INPUT_SIZE;
    const plane = size * size;
    const buf = this.retinaTensorBuf;

    for (let p = 0; p < plane; p++) {
      const idx = p * 4;
      buf[p] = imgData[idx + 2] - 104.0;
      buf[plane + p] = imgData[idx + 1] - 117.0;
      buf[2 * plane + p] = imgData[idx] - 123.0;
    }

    const tensor = new window.ort.Tensor("float32", buf, [1, 3, size, size]);
    const outMap = await this.runOrtSession(this.retinaSession, { [this.retinaInputName]: tensor });
    const loc = (outMap.loc || outMap[this.retinaOutputNames[0]])?.data;
    const conf = (outMap.conf || outMap[this.retinaOutputNames[1]])?.data;
    const landms = (outMap.landmarks || outMap[this.retinaOutputNames[2]])?.data;
    if (!loc || !conf || !landms) return [];

    const raw = [];
    const priors = this.retinaPriors;
    for (let i = 0; i < priors.length; i++) {
      const sc = conf[i * 2 + 1];
      if (sc < minConf) continue;
      const [px, py, pw, ph] = priors[i];
      const lOff = i * 4;
      const cx = px + loc[lOff] * 0.1 * pw;
      const cy = py + loc[lOff + 1] * 0.1 * ph;
      const bw = pw * Math.exp(loc[lOff + 2] * 0.2);
      const bh = ph * Math.exp(loc[lOff + 3] * 0.2);
      const kOff = i * 10;
      const pts = [0, 1, 2, 3, 4].map(k => [
        (px + landms[kOff + k * 2] * 0.1 * pw) * size,
        (py + landms[kOff + k * 2 + 1] * 0.1 * ph) * size
      ]);
      const det = this.normalizeDecodedDetection(
        (cx - bw / 2) * size,
        (cy - bh / 2) * size,
        (cx + bw / 2) * size,
        (cy + bh / 2) * size,
        pts,
        sc,
        detScale,
        srcW,
        srcH,
        "retinaface"
      );
      if (det) raw.push(det);
    }
    return this.applyBoxNMS(raw, 0.40);
  }

  async detectDualScans(sourceEl, opts = {}) {
    const prep = this.prepareDetectorInput(sourceEl, !!opts.enhanceContrast);
    if (!prep) return [];
    const scrfdMin = opts.scrfdMinConf ?? 0.40;
    const retinaMin = opts.retinaMinConf ?? Math.max(0.50, scrfdMin);
    const scrfdDets = await this.detectWithScrfd(prep, scrfdMin);
    if (opts.yieldBetween) await this.yieldToUI();
    let retinaDets = [];
    if (opts.useRetina !== false) {
      retinaDets = await this.detectWithRetinaFace(prep, retinaMin);
      if (opts.yieldBetween) await this.yieldToUI();
    }
    return this.applyBoxNMS([...scrfdDets, ...retinaDets], 0.42);
  }

  async extractArcFaceFromPoints(sourceEl, srcPts) {
    if (!this.arcfaceSession || !sourceEl || !srcPts || srcPts.length < 5) return null;

    const { a, b, tx, ty } = this.computeSimilarityTransform(srcPts, ARCFACE_REF_PTS);
    this.alignCtx.setTransform(1, 0, 0, 1, 0, 0);
    this.alignCtx.fillStyle = "#000000";
    this.alignCtx.fillRect(0, 0, 112, 112);
    this.alignCtx.setTransform(a, b, -b, a, tx, ty);
    this.alignCtx.drawImage(sourceEl, 0, 0);
    this.alignCtx.setTransform(1, 0, 0, 1, 0, 0);

    const imgData = this.alignCtx.getImageData(0, 0, 112, 112).data;
    const planeSize = 112 * 112;
    const tensorData = new Float32Array(3 * planeSize);
    for (let p = 0; p < planeSize; p++) {
      const idx = p * 4;
      tensorData[p] = (imgData[idx] - 127.5) / 127.5;
      tensorData[planeSize + p] = (imgData[idx + 1] - 127.5) / 127.5;
      tensorData[2 * planeSize + p] = (imgData[idx + 2] - 127.5) / 127.5;
    }

    const inputTensor = new window.ort.Tensor("float32", tensorData, [1, 3, 112, 112]);
    const rawVec = await this.runArcFaceSession(inputTensor);
    if (!rawVec || rawVec.length !== 512) return null;

    // L2-normalize to unit sphere so cosineSimilarity = dot(u, v)
    let normSq = 0;
    for (let i = 0; i < 512; i++) normSq += rawVec[i] * rawVec[i];
    const norm = Math.sqrt(normSq);
    if (norm <= 1e-8) return null;
    const unitVec = new Float32Array(512);
    for (let i = 0; i < 512; i++) unitVec[i] = rawVec[i] / norm;
    return unitVec;
  }

  async ensurePersonDescriptor(person) {
    const main = await this.ensureMainDescriptor(person);
    await this.ensureExtraDescriptors(person);
    return main;
  }

  async ensureMainDescriptor(person) {
    if (!person || !person.photo) return null;
    const key = this.getPersonCacheKey(person);
    if (this.descriptorCache.has(key)) {
      return this.descriptorCache.get(key);
    }
    if (person.vectorModel === "arcface_w600k_mbf_v1" && Array.isArray(person.vector) && person.vector.length === 512) {
      const vec = new Float32Array(person.vector);
      this.descriptorCache.set(key, vec);
      return vec;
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

      const det = await this.extractDescriptorFromSource(img);
      const descriptor = det ? det.descriptor : null;
      this.descriptorCache.set(key, descriptor);

      if (descriptor) {
        person.vector = Array.from(descriptor);
        person.vectorModel = "arcface_w600k_mbf_v1";
        fetch("/api/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(person)
        }).catch(() => { });
      }

      return descriptor;
    } catch (err) {
      console.warn("Could not extract ArcFace 512-D descriptor for", person.name, err);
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

  isPlausibleFace(box, fivePts, minBoxSize = 20) {
    if (!box || !Array.isArray(fivePts) || fivePts.length < 5) return false;
    if (box.width < minBoxSize || box.height < minBoxSize) return false;
    const aspect = box.width / box.height;
    if (aspect < 0.52 || aspect > 1.42) return false;

    const [leftEye, rightEye, nose, leftMouth, rightMouth] = fivePts;
    const eyeY = (leftEye[1] + rightEye[1]) / 2;
    const noseY = nose[1];
    const mouthY = (leftMouth[1] + rightMouth[1]) / 2;

    if (Math.abs(rightEye[0] - leftEye[0]) < box.width * 0.14) return false;
    if (Math.abs(leftEye[1] - rightEye[1]) > box.height * 0.30) return false;
    if (noseY <= eyeY || noseY >= mouthY) return false;
    return mouthY > eyeY + box.height * 0.10;
  }

  /**
   * Lighting- and complexion-agnostic structural texture validation.
   * Replaces chrominance skin-tone filters so darker complexions and cool/IR/dim lighting are never dropped.
   */
  hasValidFaceStructureAndTexture(ctx, canvasW, canvasH, box) {
    try {
      const ix = Math.max(0, Math.round(box.x + box.width * 0.18));
      const iy = Math.max(0, Math.round(box.y + box.height * 0.18));
      const iw = Math.min(canvasW - ix, Math.round(box.width * 0.64));
      const ih = Math.min(canvasH - iy, Math.round(box.height * 0.64));
      if (iw < 8 || ih < 8) return false;

      const data = ctx.getImageData(ix, iy, iw, ih).data;
      const total = iw * ih;
      const halfW = Math.floor(iw / 2);
      let sumL = 0;
      let sumL2 = 0;
      let leftSum = 0;
      let rightSum = 0;
      let leftCount = 0;
      let rightCount = 0;
      let usablePixels = 0;

      for (let py = 0; py < ih; py++) {
        for (let px = 0; px < iw; px++) {
          const i = (py * iw + px) * 4;
          const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          sumL += luma;
          sumL2 += luma * luma;
          if (luma >= 8 && luma <= 248) usablePixels++;
          if (px < halfW) {
            leftSum += luma;
            leftCount++;
          } else {
            rightSum += luma;
            rightCount++;
          }
        }
      }

      const mean = sumL / total;
      const stdDev = Math.sqrt(Math.max(0, sumL2 / total - mean * mean));
      if (stdDev < 8.5 || (usablePixels / total) < 0.35) return false;

      const leftMean = leftCount > 0 ? leftSum / leftCount : mean;
      const rightMean = rightCount > 0 ? rightSum / rightCount : mean;
      const bilateralDiff = Math.abs(leftMean - rightMean);
      return bilateralDiff < Math.max(65, stdDev * 2.4);
    } catch (e) {
      return true;
    }
  }

  computeEyeOpenProxy(srcCtx, srcW, srcH, box, eyePt) {
    if (!srcCtx || !eyePt || box.height < 44) return null;
    const rx = Math.max(4, Math.round(box.width * 0.08));
    const ry = Math.max(3, Math.round(box.height * 0.05));
    const sx = Math.max(0, Math.round(eyePt[0] - rx));
    const sy = Math.max(0, Math.round(eyePt[1] - ry));
    const pw = Math.min(srcW - sx, rx * 2);
    const ph = Math.min(srcH - sy, ry * 2);
    if (pw < 5 || ph < 5) return null;

    const data = srcCtx.getImageData(sx, sy, pw, ph).data;
    const midY0 = Math.floor(ph * 0.3);
    const midY1 = Math.ceil(ph * 0.7);
    let innerSum = 0, innerCount = 0;
    let outerSum = 0, outerCount = 0;
    for (let y = 0; y < ph; y++) {
      for (let x = 0; x < pw; x++) {
        const i = (y * pw + x) * 4;
        const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        if (y >= midY0 && y <= midY1) {
          innerSum += luma;
          innerCount++;
        } else {
          outerSum += luma;
          outerCount++;
        }
      }
    }
    if (!innerCount || !outerCount) return null;
    const contrast = Math.max(0, (outerSum / outerCount - innerSum / innerCount) / 90);
    return 0.18 + Math.min(0.12, contrast * 0.14);
  }

  computeLivenessTelemetry(srcCtx, srcW, srcH, box, fivePts) {
    try {
      if (!box || !Array.isArray(fivePts) || fivePts.length < 5) return { ear: null, yaw: null };
      const leftEar = this.computeEyeOpenProxy(srcCtx, srcW, srcH, box, fivePts[0]);
      const rightEar = this.computeEyeOpenProxy(srcCtx, srcW, srcH, box, fivePts[1]);
      const ear = (leftEar !== null && rightEar !== null)
        ? (leftEar + rightEar) / 2
        : (leftEar ?? rightEar ?? null);
      const yaw = box.width > 0 ? (fivePts[2][0] - box.x) / box.width : null;
      return { ear, yaw };
    } catch (e) {
      return { ear: null, yaw: null };
    }
  }

  computeSimilarityPercent(distance) {
    if (!Number.isFinite(distance) || distance < 0) return 0;
    const raw = Math.max(0, Math.min(0.99, 1 - Math.min(distance, 1.0)));
    return Math.round(raw * 100);
  }

  async extractDescriptorFromSource(inputEl) {
    const ok = await this.ensureLoaded();
    if (!ok || !inputEl) return null;
    try {
      let srcEl = inputEl;
      let dets = await this.detectDualScans(srcEl, { scrfdMinConf: 0.34, retinaMinConf: 0.42, useRetina: true });
      let best = dets[0] || null;

      const iw = inputEl.naturalWidth || inputEl.width || 0;
      const ih = inputEl.naturalHeight || inputEl.height || 0;
      if (!best && iw > 0 && ih > 0) {
        const upScale = iw < 240 ? 2 : 1;
        const w = iw * upScale;
        const h = ih * upScale;
        const padW = Math.round(w * 1.8);
        const padH = Math.round(h * 1.8);
        this.padCanvas.width = padW;
        this.padCanvas.height = padH;
        this.padCtx.fillStyle = "#1e293b";
        this.padCtx.fillRect(0, 0, padW, padH);
        this.padCtx.drawImage(inputEl, Math.round((padW - w) / 2), Math.round((padH - h) / 2), w, h);
        srcEl = this.padCanvas;

        dets = await this.detectDualScans(srcEl, { scrfdMinConf: 0.22, retinaMinConf: 0.30, useRetina: true });
        best = dets[0] || null;
      }

      if (!best || !best.fivePts) return null;
      const descriptor = await this.extractArcFaceFromPoints(srcEl, best.fivePts);
      if (!descriptor) return null;
      return { descriptor, box: best.box, fivePts: best.fivePts, score: best.score };
    } catch (e) {
      return null;
    }
  }

  computeBoxIoU(a, b) {
    const x1 = Math.max(a.x, b.x);
    const y1 = Math.max(a.y, b.y);
    const x2 = Math.min(a.x + a.width, b.x + b.width);
    const y2 = Math.min(a.y + a.height, b.y + b.height);
    const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
    if (inter <= 0) return 0;
    const union = a.width * a.height + b.width * b.height - inter;
    return union > 0 ? inter / union : 0;
  }

  yieldToUI() {
    return new Promise(resolve => setTimeout(resolve, 0));
  }

  async detectFacesFromVideo(videoElem, options = {}) {
    if (!this.isReady || !videoElem || videoElem.readyState < 2) return [];
    const vw = videoElem.videoWidth;
    const vh = videoElem.videoHeight;
    if (!vw || !vh) return [];

    const minConfidence = options.minConfidence || 0.42;
    const retinaMinConf = options.retinaMinConf || Math.max(0.50, minConfidence);
    const minBoxSize = options.minBoxSize || 18;

    // Freeze one crisp frame snapshot so async yields & zoomed tile crops stay aligned
    const frameScale = Math.min(1, 1280 / vw);
    const fw = Math.round(vw * frameScale);
    const fh = Math.round(vh * frameScale);
    if (this.frameCanvas.width !== fw || this.frameCanvas.height !== fh) {
      this.frameCanvas.width = fw;
      this.frameCanvas.height = fh;
    }
    this.frameCtx.filter = options.enhanceContrast ? "contrast(1.16) saturate(1.05)" : "none";
    this.frameCtx.drawImage(videoElem, 0, 0, fw, fh);
    this.frameCtx.filter = "none";

    const candidates = [];
    const pushCandidates = (dets, srcCtx, srcW, srcH, srcOffsetX, srcOffsetY) => {
      dets.forEach(d => {
        if (!this.isPlausibleFace(d.box, d.fivePts, minBoxSize)) return;
        if (options.validateTexture && !this.hasValidFaceStructureAndTexture(srcCtx, srcW, srcH, d.box)) return;
        const normBox = {
          x: Math.max(0, (srcOffsetX + d.box.x) / fw),
          y: Math.max(0, (srcOffsetY + d.box.y) / fh),
          width: Math.min(1, d.box.width / fw),
          height: Math.min(1, d.box.height / fh)
        };
        if (options.minVideoBoxPx && normBox.height * vh < options.minVideoBoxPx) return;
        const frameFivePts = d.fivePts.map(([px, py]) => [srcOffsetX + px, srcOffsetY + py]);
        const liveness = this.computeLivenessTelemetry(srcCtx, srcW, srcH, d.box, d.fivePts);
        candidates.push({
          normBox,
          score: d.score || 0,
          frameFivePts,
          ear: liveness.ear,
          yaw: liveness.yaw
        });
      });
    };

    const fullDets = await this.detectDualScans(this.frameCanvas, {
      scrfdMinConf: minConfidence,
      retinaMinConf,
      useRetina: true,
      yieldBetween: true
    });
    pushCandidates(fullDets, this.frameCtx, fw, fh, 0, 0);

    // Zoomed 3x2 tiles using SCRFD on frozen frameCanvas for small/distant street faces
    if (options.tiledScan && fw >= 480 && fh >= 270) {
      const srcTileW = Math.round(fw * 0.38);
      const srcTileH = Math.round(fh * 0.58);
      if (this.tileCanvas.width !== srcTileW || this.tileCanvas.height !== srcTileH) {
        this.tileCanvas.width = srcTileW;
        this.tileCanvas.height = srcTileH;
      }

      const xStarts = [0, Math.round((fw - srcTileW) / 2), fw - srcTileW];
      const yStarts = [0, fh - srcTileH];
      const allTiles = [];
      for (const oy of yStarts) {
        for (const ox of xStarts) {
          allTiles.push({ ox, oy });
        }
      }

      const tilesToRun = (candidates.length === 0 || options.forceTiled)
        ? allTiles
        : [allTiles[this.tileCursor % allTiles.length], allTiles[(this.tileCursor + 1) % allTiles.length]];
      this.tileCursor = (this.tileCursor + tilesToRun.length) % allTiles.length;

      const tileMinConf = Math.max(0.46, minConfidence);
      for (const { ox, oy } of tilesToRun) {
        this.tileCtx.drawImage(this.frameCanvas, ox, oy, srcTileW, srcTileH, 0, 0, srcTileW, srcTileH);
        const tilePrep = this.prepareDetectorInput(this.tileCanvas, false);
        const tileDets = await this.detectWithScrfd(tilePrep, tileMinConf);
        pushCandidates(tileDets, this.tileCtx, srcTileW, srcTileH, ox, oy);
        await this.yieldToUI();
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    const maxEmbeds = options.maxEmbeds || 10;
    const merged = [];
    for (const item of candidates) {
      if (merged.length >= maxEmbeds) break;
      const duplicate = merged.some(m => this.computeBoxIoU(m.normBox, item.normBox) >= 0.35);
      if (duplicate) continue;

      const descriptor = await this.extractArcFaceFromPoints(this.frameCanvas, item.frameFivePts);
      await this.yieldToUI();
      if (!descriptor) continue;
      merged.push({
        faceCrop: this.cropFace(this.frameCanvas, item.normBox),
        normBox: item.normBox,
        score: item.score,
        descriptor,
        ear: item.ear,
        yaw: item.yaw
      });
    }
    return merged;
  }

  cropFace(frame, box) {
    const w = frame.width;
    const h = frame.height;
    const sx = Math.max(0, (box.x - box.width * 0.22) * w);
    const sy = Math.max(0, (box.y - box.height * 0.22) * h);
    const sw = Math.min(w - sx, box.width * 1.44 * w);
    const sh = Math.min(h - sy, box.height * 1.44 * h);
    if (sw <= 4 || sh <= 4) return "";
    const canvas = document.createElement("canvas");
    canvas.width = 120;
    canvas.height = 120;
    canvas.getContext("2d").drawImage(frame, sx, sy, sw, sh, 0, 0, 120, 120);
    return canvas.toDataURL("image/jpeg", 0.86);
  }

  evaluateFaceAgainstTarget(descriptor, gallery, selectedMatchTarget, matchThreshold = this.MATCH_THRESHOLD, detScore = 1.0, minMatchScore = 0.0) {
    const isMultiArray = Array.isArray(selectedMatchTarget);
    const targetIds = isMultiArray ? selectedMatchTarget.filter(Boolean) : [];
    const targetIdSet = isMultiArray ? new Set(targetIds) : null;

    let targetPerson = null;
    if (!isMultiArray && selectedMatchTarget && selectedMatchTarget !== "auto" && selectedMatchTarget !== "unknown") {
      targetPerson = gallery.find(p => p.id === selectedMatchTarget) || null;
    }

    if (selectedMatchTarget === "unknown") {
      return { isFound: false, matchedPerson: null, targetPerson: null, distance: 1.0 };
    }

    const qualityOk = detScore >= minMatchScore;

    // Compare 512-D ArcFace embeddings via Cosine Distance (1 - cosineSimilarity)
    const scores = [];
    let targetDist = Infinity;

    for (const person of gallery) {
      const descs = this.getCachedDescriptors(person);
      if (!descs.length) continue;
      // The closest of the person's photos counts
      const dist = Math.min(...descs.map(d => this.cosineDistance(descriptor, d)));
      scores.push({ person, dist });
      if (targetPerson && person.id === targetPerson.id) {
        targetDist = dist;
      }
    }

    scores.sort((a, b) => a.dist - b.dist);
    const best = scores[0] || null;
    const second = scores[1] || null;

    if (targetIdSet && targetIdSet.size > 0) {
      const bestSelected = scores.find(s => targetIdSet.has(s.person.id)) || null;
      if (!bestSelected) {
        const fallbackPerson = gallery.find(p => targetIdSet.has(p.id)) || null;
        return { isFound: false, matchedPerson: null, targetPerson: fallbackPerson, distance: 1.0 };
      }
      const isClosest = best && best.person.id === bestSelected.person.id;
      const minStrictMargin = Math.min(0.04, this.MARGIN_THRESHOLD);
      const strictMarginOk = !second || (second.dist - bestSelected.dist >= minStrictMargin);
      const clearMargin = !second || (second.dist - bestSelected.dist >= this.MARGIN_THRESHOLD);
      const isFound = qualityOk && isClosest && ((bestSelected.dist <= this.STRICT_THRESHOLD && strictMarginOk) || (bestSelected.dist <= matchThreshold && clearMargin));
      return {
        isFound,
        matchedPerson: isFound ? bestSelected.person : null,
        targetPerson: bestSelected.person,
        distance: bestSelected.dist
      };
    }

    if (targetPerson) {
      if (targetDist === Infinity) {
        return { isFound: false, matchedPerson: null, targetPerson, distance: 1.0 };
      }
      if (targetPerson.isAdHoc) {
        const isFound = qualityOk && targetDist <= matchThreshold;
        return {
          isFound,
          matchedPerson: isFound ? targetPerson : null,
          targetPerson,
          distance: targetDist
        };
      }
      const isClosest = best && best.person.id === targetPerson.id;
      const minStrictMargin = Math.min(0.04, this.MARGIN_THRESHOLD);
      const strictMarginOk = !second || (second.dist - targetDist >= minStrictMargin);
      const clearMargin = !second || (second.dist - targetDist >= this.MARGIN_THRESHOLD);
      const isFound = qualityOk && isClosest && ((targetDist <= this.STRICT_THRESHOLD && strictMarginOk) || (targetDist <= matchThreshold && clearMargin));
      return {
        isFound,
        matchedPerson: isFound ? targetPerson : null,
        targetPerson,
        distance: targetDist
      };
    }

    if (selectedMatchTarget === "auto" && best) {
      const minStrictMargin = Math.min(0.04, this.MARGIN_THRESHOLD);
      const strictMarginOk = !second || (second.dist - best.dist >= minStrictMargin);
      const clearMargin = !second || (second.dist - best.dist >= this.MARGIN_THRESHOLD);
      const isFound = qualityOk && ((best.dist <= this.STRICT_THRESHOLD && strictMarginOk) || (best.dist <= matchThreshold && clearMargin));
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

const MAX_ENROLL_PHOTOS = 5;
const MAX_SEARCH_PEOPLE = 3;

// Read a photo and shrink it (longest side 800 px) so several fit in the database
function readPhotoResized(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 800 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}

// Storage keys
const STORAGE_KEY = "cctv_vision_gallery_v1";

// --- 5. Main Application Controller ---
class CCTVVisionSearchApp {
  constructor() {
    this.gallery = [];
    this.currentCamId = "cam-02";
    this.currentTime = 0;
    this.isPlaying = false;
    this.isCustomVideo = false;
    this.isLiveCamera = false;
    this.liveCameraStream = null;
    this.liveCameraDetections = [];
    this.lastCameraDetectionTime = 0;
    this.customVideoDetections = [];
    this.lastCustomVideoDetectionTime = 0;
    this.lastScannedCustomTime = -1;
    this.confirmedClipMatch = null;
    this.pendingClipHit = null;
    this.liveMatchHold = null;
    this.uploadedClips = [];
    this.activeUploadedClipIndex = -1;
    this.adHocSearchTarget = null;
    this.histSearch = {
      status: "idle",
      runId: 0,
      results: [],
      resumeResolver: null,
      pausedAtMs: 0,
      totalPausedMs: 0,
      activeScanVideo: null
    };
    this.liveLiveness = {
      targetKey: null,
      openedSeen: false,
      blinkSeen: false,
      baseYaw: null,
      maxYawDelta: 0,
      passed: false,
      passedAt: 0,
      lastSeenAt: 0
    };
    this.cameraWallState = null;
    this.selectedAlertIds = new Set();
    this.deletedAlertIds = new Set();
    this.visibleAlertIds = [];
    this.authenticatedOfficer = null;
    this._dataBootstrapped = false;
    this._officersListenersBound = false;
    this._recListenersBound = false;
    this.cameraScanTimer = null;
    this.cameraScanBusy = false;
    this.cameraFrameCounter = 0;
    this.customUploadedPhotoData = null;
    this.photoMatcher = new BiometricPhotoMatcher();
    this.neuralEngine = new NeuralFaceEngine();

    // Active matching target (auto-scan all or specific enrolled person)
    this.selectedMatchTarget = "auto";
    // Detection override state: defaults to 'absent' (NOT FOUND) until verified
    this.detectionOverride = "absent";

    // Detection & Sighting Store
    this.allSightings = [];
    this.filteredSightings = [];
    this.minConfidence = 0.4;
    this.filterPersonId = "all";
    this.searchQuery = "";

    // Viewport & Elements
    this.canvas = document.getElementById("cctv-viewport");
    this.ctx = this.canvas.getContext("2d");
    this.liveCanvas = document.getElementById("live-cctv-viewport");
    this.liveCtx = this.liveCanvas ? this.liveCanvas.getContext("2d") : null;
    this.videoElem = document.getElementById("cctv-video");
    this.detectedFaceCanvas = document.getElementById("detected-face-crop");
    this.detectedFaceCtx = this.detectedFaceCanvas.getContext("2d");
    this.liveFaceCropCanvas = document.getElementById("live-face-crop");
    this.liveFaceCropCtx = this.liveFaceCropCanvas ? this.liveFaceCropCanvas.getContext("2d") : null;

    this.lastFrameTimestamp = performance.now();
    this.animFrameId = null;

    this.initUI();
    this.initAuth();
    this.startPlaybackLoop();
  }

  createEmptyLivenessState() {
    return {
      targetKey: this.selectedMatchTarget,
      openedSeen: false,
      blinkSeen: false,
      baseYaw: null,
      maxYawDelta: 0,
      passed: false,
      passedAt: 0,
      lastSeenAt: 0
    };
  }

  resetLiveLiveness() {
    this.liveLiveness = this.createEmptyLivenessState();
    this.syncLiveLivenessPill();
  }

  syncLiveLivenessPill() {
    const pill = document.getElementById("live-liveness-pill");
    if (!pill) return;
    if (!this.isLiveCamera) {
      pill.className = "live-liveness-pill idle";
      pill.innerText = "Liveness: Standby";
      return;
    }
    const st = this.liveLiveness;
    if (st && st.passed) {
      const reason = st.blinkSeen ? "Blink Verified" : "3D Motion Verified";
      pill.className = "live-liveness-pill verified";
      pill.innerText = `Liveness: ${reason}`;
    } else if (st && st.lastSeenAt > 0 && performance.now() - st.lastSeenAt < 3000) {
      pill.className = "live-liveness-pill pending";
      pill.innerText = "Liveness: Blink or Turn Head";
    } else {
      pill.className = "live-liveness-pill pending";
      pill.innerText = "Liveness: Awaiting Face";
    }
  }

  updateLiveLiveness(det) {
    const now = performance.now();
    if (!det || (this.liveLiveness.lastSeenAt > 0 && now - this.liveLiveness.lastSeenAt > 3500) || this.liveLiveness.targetKey !== this.selectedMatchTarget) {
      this.liveLiveness = this.createEmptyLivenessState();
    }
    const st = this.liveLiveness;
    st.targetKey = this.selectedMatchTarget;
    st.lastSeenAt = now;

    if (typeof det.ear === "number" && Number.isFinite(det.ear)) {
      if (det.ear >= 0.225) {
        st.openedSeen = true;
      }
      if (st.openedSeen && det.ear < 0.205) {
        st.blinkSeen = true;
      }
    }

    if (typeof det.yaw === "number" && Number.isFinite(det.yaw)) {
      if (st.baseYaw === null) {
        st.baseYaw = det.yaw;
      } else {
        st.maxYawDelta = Math.max(st.maxYawDelta, Math.abs(det.yaw - st.baseYaw));
      }
    }

    if (st.blinkSeen || st.maxYawDelta >= 0.075) {
      st.passed = true;
      if (!st.passedAt) st.passedAt = now;
    }
    this.syncLiveLivenessPill();
    return st.passed;
  }

  async bootstrapAuthenticatedData() {
    if (!this._dataBootstrapped) {
      this._dataBootstrapped = true;
      await this.initRecognitionSettings();
      await this.initOfficersSettings();
      await this.initGalleryDatabase();
      this.loadAlertHistory();
    } else {
      this.loadAlertHistory();
      await Promise.all([
        this.initRecognitionSettings(),
        this.loadOfficersList().then(() => this.renderOfficersAccess()),
        this.initGalleryDatabase()
      ]);
    }
  }

  async initAuth() {
    const authScreen = document.getElementById("auth-screen");
    const appShell = document.getElementById("app-shell");
    const authForm = document.getElementById("auth-form");
    const idInput = document.getElementById("auth-officer-id");
    const passInput = document.getElementById("auth-password");
    const errorBox = document.getElementById("auth-error-msg");
    const togglePassBtn = document.getElementById("btn-toggle-password");
    const fillDemoBtn = document.getElementById("btn-fill-demo");
    const signOutBtn = document.getElementById("btn-sign-out");
    const badgeElem = document.getElementById("officer-session-badge");

    const hideLoader = () => {
      const loader = document.getElementById("app-loader");
      if (loader) loader.style.display = "none";
    };

    const showApp = async (officer) => {
      const officerId = typeof officer === "string" ? officer : (officer?.id || "OFF-10482");
      this.authenticatedOfficer = typeof officer === "object" ? officer : { id: officerId };
      if (badgeElem) badgeElem.innerText = officerId;
      if (authScreen) authScreen.style.display = "none";
      if (appShell) appShell.style.display = "flex";
      try {
        await this.bootstrapAuthenticatedData();
      } finally {
        hideLoader();
      }
    };

    const TAB_SESSION_KEY = "vs_tab_active";

    const showLogin = () => {
      hideLoader();
      if (appShell) appShell.style.display = "none";
      if (authScreen) authScreen.style.display = "flex";
      if (errorBox) {
        errorBox.style.display = "none";
        errorBox.innerText = "";
      }
      if (idInput) idInput.value = "";
      if (passInput) passInput.value = "";
    };

    this._mountLogoutAbort = new AbortController();

    if (togglePassBtn && passInput) {
      togglePassBtn.addEventListener("click", () => {
        const nextType = passInput.type === "password" ? "text" : "password";
        passInput.type = nextType;
        togglePassBtn.classList.toggle("active", nextType === "text");
      });
    }

    if (fillDemoBtn && idInput && passInput) {
      fillDemoBtn.addEventListener("click", () => {
        idInput.value = "OFF-10482";
        passInput.value = "Vision@2026";
        if (errorBox) errorBox.style.display = "none";
      });
    }

    if (authForm) {
      authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (this._mountLogoutAbort) {
          this._mountLogoutAbort.abort();
        }
        const enteredId = (idInput ? idInput.value : "").trim().toUpperCase();
        const enteredPass = passInput ? passInput.value : "";

        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ officerId: enteredId, password: enteredPass })
          });
          const data = await res.json();
          if (res.ok && data.authenticated && data.officer) {
            try { sessionStorage.setItem(TAB_SESSION_KEY, "1"); } catch { }
            if (errorBox) errorBox.style.display = "none";
            await showApp(data.officer);
          } else {
            if (errorBox) {
              errorBox.innerText = data.error || "Invalid Officer ID or password.";
              errorBox.style.display = "block";
            }
          }
        } catch (err) {
          if (errorBox) {
            errorBox.innerText = "Unable to reach authentication server.";
            errorBox.style.display = "block";
          }
        }
      });
    }

    if (signOutBtn) {
      signOutBtn.addEventListener("click", async () => {
        try { sessionStorage.removeItem(TAB_SESSION_KEY); } catch { }
        try {
          await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
        } catch (err) { }
        this.authenticatedOfficer = null;
        this.cancelHistoricalSearch(true);
        this.stopLiveCamera(false);
        if (this.isCustomVideo && this.videoElem) {
          this.videoElem.pause();
        }
        this.isPlaying = false;
        showLogin();
      });
    }

    // Keep session across page reload in same tab, but always require Sign In on fresh browser/tab visits
    let hasTabSession = false;
    try {
      hasTabSession = sessionStorage.getItem(TAB_SESSION_KEY) === "1";
    } catch { }

    if (hasTabSession) {
      try {
        const res = await fetch("/api/auth/me", { credentials: "same-origin" });
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.officer) {
            await showApp(data.officer);
            return;
          }
        }
      } catch { }
      try { sessionStorage.removeItem(TAB_SESSION_KEY); } catch { }
      showLogin();
    } else {
      showLogin();
      fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        signal: this._mountLogoutAbort.signal
      }).catch(() => { });
    }
  }

  async loadOfficersList() {
    try {
      const res = await fetch("/api/officers", { credentials: "same-origin" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          this.officers = data;
          return;
        }
      }
    } catch (e) { }
    if (!Array.isArray(this.officers)) {
      this.officers = [];
    }
  }

  async initOfficersSettings() {
    await this.loadOfficersList();
    this.renderOfficersAccess();

    if (this._officersListenersBound) return;
    this._officersListenersBound = true;

    const addBtn = document.getElementById("btn-add-officer");
    const modal = document.getElementById("add-officer-modal");
    const closeBtn = document.getElementById("btn-close-officer-modal");
    const cancelBtn = document.getElementById("btn-cancel-officer");
    const form = document.getElementById("add-officer-form");
    const idInput = document.getElementById("new-officer-id");
    const nameInput = document.getElementById("new-officer-name");
    const passInput = document.getElementById("new-officer-pass");

    const hideModal = () => {
      if (modal) modal.style.display = "none";
      if (form) form.reset();
    };

    if (addBtn && modal) {
      addBtn.addEventListener("click", () => {
        modal.style.display = "flex";
        if (idInput) idInput.focus();
      });
    }
    if (closeBtn) closeBtn.addEventListener("click", hideModal);
    if (cancelBtn) cancelBtn.addEventListener("click", hideModal);

    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const id = (idInput ? idInput.value : "").trim().toUpperCase();
        const name = (nameInput ? nameInput.value : "").trim() || "Officer Name";
        const password = (passInput ? passInput.value : "").trim() || "Vision@2026";
        if (!id) return;

        try {
          const res = await fetch("/api/officers", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ id, name, password })
          });
          const data = await res.json();
          if (res.ok && Array.isArray(data.officers)) {
            this.officers = data.officers;
            this.renderOfficersAccess();
            hideModal();
          } else {
            alert(data.error || "Could not add officer.");
          }
        } catch (err) {
          alert("Server error while saving officer.");
        }
      });
    }
  }

  renderOfficersAccess() {
    const container = document.getElementById("officers-list");
    if (!container) return;
    container.innerHTML = "";

    (this.officers || []).forEach((officer) => {
      const initials = (officer.id || "OF").replace(/[^A-Z0-9]/gi, "").slice(0, 2).toUpperCase() || "OF";
      const row = document.createElement("div");
      row.className = "officer-row";
      row.innerHTML = `
        <div class="officer-left">
          <div class="officer-avatar">${initials}</div>
          <div class="officer-meta">
            <span class="officer-id">${officer.id}</span>
            <span class="officer-name">${officer.name || "Officer Name"}</span>
          </div>
        </div>
        <div class="officer-actions">
          <span class="officer-status-pill ${officer.active ? "active" : "disabled"}">${officer.active ? "Active" : "Disabled"}</span>
          <button type="button" class="btn-officer-toggle">${officer.active ? "Disable" : "Enable"}</button>
        </div>
      `;

      const toggleBtn = row.querySelector(".btn-officer-toggle");
      if (toggleBtn) {
        toggleBtn.addEventListener("click", async () => {
          try {
            const res = await fetch("/api/officers", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              credentials: "same-origin",
              body: JSON.stringify({ id: officer.id, active: !officer.active })
            });
            const data = await res.json();
            if (!res.ok) {
              alert(data.error || "Cannot update officer status.");
              return;
            }
            if (Array.isArray(data.officers)) {
              this.officers = data.officers;
              this.renderOfficersAccess();
            }
          } catch (err) {
            alert("Server error updating officer status.");
          }
        });
      }
      container.appendChild(row);
    });
  }

  async initRecognitionSettings() {
    const defaults = { strict: 0.46, video: 0.52, live: 0.58, margin: 0.06 };

    const sliders = {
      strict: document.getElementById("rec-strict-slider"),
      video: document.getElementById("rec-video-slider"),
      live: document.getElementById("rec-live-slider"),
      margin: document.getElementById("rec-margin-slider")
    };
    const vals = {
      strict: document.getElementById("rec-strict-val"),
      video: document.getElementById("rec-video-val"),
      live: document.getElementById("rec-live-val"),
      margin: document.getElementById("rec-margin-val")
    };
    const saveBtn = document.getElementById("btn-save-recognition");
    const resetBtn = document.getElementById("btn-reset-recognition");
    const statusBadge = document.getElementById("rec-save-status");

    const applyToEngine = (cfg) => {
      if (!this.neuralEngine) return;
      this.neuralEngine.STRICT_THRESHOLD = cfg.strict;
      this.neuralEngine.MATCH_THRESHOLD = cfg.video;
      this.neuralEngine.LIVE_CAMERA_THRESHOLD = cfg.live;
      this.neuralEngine.MARGIN_THRESHOLD = cfg.margin;
    };

    const syncUI = (cfg) => {
      ["strict", "video", "live", "margin"].forEach((k) => {
        const num = Number(cfg[k]);
        if (sliders[k]) sliders[k].value = num.toFixed(2);
        if (vals[k]) vals[k].innerText = num.toFixed(2);
      });
    };

    let current = { ...defaults };
    try {
      const res = await fetch("/api/settings", { credentials: "same-origin" });
      if (res.ok) {
        const stored = await res.json();
        if (stored && typeof stored === "object") {
          current = {
            strict: Number.isFinite(Number(stored.strict)) ? Number(stored.strict) : defaults.strict,
            video: Number.isFinite(Number(stored.video)) ? Number(stored.video) : defaults.video,
            live: Number.isFinite(Number(stored.live)) ? Number(stored.live) : defaults.live,
            margin: Number.isFinite(Number(stored.margin)) ? Number(stored.margin) : defaults.margin
          };
        }
      }
    } catch (e) { }

    applyToEngine(current);
    syncUI(current);

    if (this._recListenersBound) return;
    this._recListenersBound = true;

    ["strict", "video", "live", "margin"].forEach((k) => {
      if (sliders[k] && vals[k]) {
        sliders[k].addEventListener("input", () => {
          vals[k].innerText = Number(sliders[k].value).toFixed(2);
          if (statusBadge) statusBadge.style.display = "none";
        });
      }
    });

    if (saveBtn) {
      saveBtn.addEventListener("click", async () => {
        const nextCfg = {
          strict: sliders.strict ? Number(sliders.strict.value) : defaults.strict,
          video: sliders.video ? Number(sliders.video.value) : defaults.video,
          live: sliders.live ? Number(sliders.live.value) : defaults.live,
          margin: sliders.margin ? Number(sliders.margin.value) : defaults.margin
        };
        applyToEngine(nextCfg);
        try {
          await fetch("/api/settings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify(nextCfg)
          });
        } catch (e) { }
        if (statusBadge) {
          statusBadge.style.display = "inline-flex";
          setTimeout(() => { statusBadge.style.display = "none"; }, 2200);
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", async () => {
        syncUI(defaults);
        applyToEngine(defaults);
        try {
          await fetch("/api/settings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify(defaults)
          });
        } catch (e) { }
        if (statusBadge) {
          statusBadge.style.display = "inline-flex";
          setTimeout(() => { statusBadge.style.display = "none"; }, 2200);
        }
      });
    }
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
    try {
      window.dispatchEvent(new CustomEvent("vision-gallery-updated"));
    } catch (e) { }

    // Refresh Filter Dropdown (if present)
    const filterSelect = document.getElementById("filter-person");
    if (filterSelect) {
      filterSelect.innerHTML = `<option value="all">All Enrolled Persons</option>`;
      this.gallery.forEach(p => {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.innerText = p.name;
        filterSelect.appendChild(opt);
      });
    }

    this.renderGalleryCards();
    this.runInitialBatchIndexing();
    this.renderTimelineTracks();
    this.renderCommandDashboard();
  }

  getSearchGallery() {
    return this.adHocSearchTarget ? [...this.gallery, this.adHocSearchTarget] : this.gallery;
  }

  updateTargetSelector() {
    const targetSelects = [
      document.getElementById("match-target-selector"),
      document.getElementById("clip-bar-target-select"),
      document.getElementById("live-target-selector")
    ];

    targetSelects.forEach(targetSelect => {
      if (!targetSelect) return;

      targetSelect.innerHTML = `
        <option value="auto">-- Select Target Person --</option>
      `;

      if (this.adHocSearchTarget) {
        const adHocOpt = document.createElement("option");
        adHocOpt.value = this.adHocSearchTarget.id;
        adHocOpt.innerText = `Photo: ${this.adHocSearchTarget.name}`;
        targetSelect.appendChild(adHocOpt);
      }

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
    this.renderPeopleChoices();
  }

  // People to search for: the ticked ones, otherwise the Target dropdown
  getSearchTargetIds() {
    const enrolled = id => this.gallery.some(p => p.id === id);
    const ticked = [...(this.multiTargets || [])].filter(enrolled);
    if (ticked.length) return ticked;
    return enrolled(this.selectedMatchTarget) ? [this.selectedMatchTarget] : [];
  }

  // With 2-3 people ticked, the side shows their profiles and the bottom one result per person.
  // With 0-1 ticked, both inspectors stay exactly as before.
  renderMultiInspectors(force = false) {
    const side = document.getElementById("detected-face-crop")?.closest(".live-inspector-card");
    const bottom = document.getElementById("inv-bot-circle")?.closest(".verification-comparison-box");
    if (!side || !bottom) return;

    const ids = this.isLiveCamera ? [] : this.getSearchTargetIds();
    const key = ids.length > 1 ? ids.join(",") : "";
    const rebuild = key !== (this.multiInspectorKey || "");
    if (!rebuild && (!key || (!force && performance.now() - this.multiInspectorAt < 300))) return;
    this.multiInspectorAt = performance.now();

    if (rebuild) {
      this.multiInspectorKey = key;
      document.querySelectorAll("[data-multi]").forEach(el => el.remove());
      side.style.display = key ? "none" : "";
      bottom.style.display = key ? "none" : "";
      if (!key) return;
      side.before(this.buildProfileList(ids));
      let lastBottom = bottom;
      ids.forEach(id => {
        lastBottom.after(lastBottom = this.copyInspector(bottom, id));
        lastBottom.style.marginTop = "12px";
      });
    }

    // Highlight the person currently shown in the video preview
    document.querySelectorAll("[data-profile]").forEach(row => {
      const active = row.dataset.profile === this.selectedMatchTarget;
      row.style.borderLeftColor = active ? "#2563eb" : "transparent";
      row.style.background = active ? "#f1f5ff" : "";
    });

    ids.forEach(id => this.fillInspectorCopies(id));
  }

  buildProfileList(ids) {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.multi = "profiles";

    const title = document.createElement("h3");
    title.innerText = `Selected profiles (${ids.length})`;
    title.style.marginBottom = "8px";
    card.appendChild(title);

    ids.forEach(id => {
      const person = this.gallery.find(p => p.id === id);
      const row = document.createElement("div");
      row.dataset.profile = id;
      row.style.cssText = "display:flex;gap:14px;align-items:center;padding:10px;cursor:pointer;"
        + "border-left:3px solid transparent;border-bottom:1px solid var(--border-color)";
      row.addEventListener("click", () => this.showAsTarget(id));

      const img = document.createElement("img");
      img.src = person.photo || "";
      img.alt = person.name;
      img.style.cssText = "width:72px;height:72px;object-fit:cover;border-radius:8px;flex-shrink:0";

      const info = document.createElement("div");
      const name = document.createElement("strong");
      name.innerText = person.name;
      const details = document.createElement("div");
      details.style.fontSize = "0.82rem";
      details.innerText = [person.dept, person.clearance, person.badge].filter(Boolean).join(" | ");

      info.append(name, details);
      row.append(img, info);
      card.appendChild(row);
    });
    return card;
  }

  copyInspector(source, personId) {
    const copy = source.cloneNode(true);
    copy.style.display = "";
    copy.dataset.multi = personId;
    copy.querySelectorAll("[id]").forEach(el => {
      el.dataset.role = el.id;
      el.removeAttribute("id");
    });
    // Canvases do not copy their picture, so use images instead
    copy.querySelectorAll("canvas").forEach(canvas => {
      const img = document.createElement("img");
      img.className = "inspector-crop-canvas";
      img.alt = "Face detected in video";
      img.dataset.role = canvas.dataset.role;
      canvas.replaceWith(img);
    });
    return copy;
  }

  // Once a person is found, keep their best match until a new upload or a new search
  getPersonMatch(person) {
    const clips = this.isCustomVideo ? this.uploadedClips : null;
    if (!this.foundMatches || this.foundClips !== clips || this.foundRunId !== this.histSearch.runId) {
      this.foundMatches = new Map();
      this.foundClips = clips;
      this.foundRunId = this.histSearch.runId;
    }
    const kept = this.foundMatches.get(person.id);
    const now = this.getLatestPersonMatch(person);
    if (now.found && (!kept || now.pct > kept.pct)) {
      this.foundMatches.set(person.id, now);
      return now;
    }
    return kept || now;
  }

  // The search result if there is one, else the current frame
  getLatestPersonMatch(person) {
    const search = this.histSearch;
    const searched = search.clips === this.uploadedClips
      && ["running", "paused", "completed"].includes(search.status)
      && (search.targets || []).some(t => t.id === person.id);

    if (searched) {
      const windows = search.results.filter(r => r.personId === person.id);
      if (windows.length) {
        const best = windows.reduce((a, b) => (b.bestSimilarity > a.bestSimilarity ? b : a));
        return {
          found: true,
          pct: best.bestSimilarity,
          crop: best.thumbnail,
          note: `Best at ${this.formatHitTime(best.bestTime)} in ${best.clipName}`
        };
      }
      return { found: false, pct: 0, crop: "", note: search.status === "completed" ? "Not found in video" : "Searching..." };
    }

    const desc = this.neuralEngine.getCachedDescriptors(person);
    let best = null;
    if (this.isCustomVideo && desc.length) {
      (this.customVideoDetections || []).forEach(det => {
        const res = this.neuralEngine.evaluateFaceAgainstTarget(det.descriptor, this.gallery, person.id,
          this.neuralEngine.MATCH_THRESHOLD, det.score !== undefined ? det.score : 1, 0.46);
        if (!best || res.distance < best.res.distance) best = { det, res };
      });
    }
    if (!best) {
      return { found: false, pct: 0, crop: "", note: this.isCustomVideo ? "Not in this frame" : "Insert a video clip" };
    }
    return {
      found: best.res.isFound,
      pct: this.neuralEngine.computeSimilarityPercent(best.res.distance),
      crop: best.det.faceCrop || "",
      note: best.res.isFound
        ? `Found at ${this.formatHitTime(this.lastScannedCustomTime)} | Distance ${best.res.distance.toFixed(3)}`
        : `Current frame | Distance ${best.res.distance.toFixed(3)}`
    };
  }

  fillInspectorCopies(personId) {
    const person = this.gallery.find(p => p.id === personId);
    if (!person) return;
    const match = this.getPersonMatch(person);
    const status = match.found ? `TARGET FOUND (${match.pct}%)` : `NOT FOUND (${match.pct}%)`;
    const name = match.found ? person.name : `${person.name} (NOT FOUND)`;
    const label = `${match.found ? "TARGET FOUND" : "NOT FOUND"}: ${person.name}`;
    const source = document.getElementById("insp-cam-source")?.innerText || "";

    document.querySelectorAll(`[data-multi="${personId}"]`).forEach(copy => {
      const each = (roles, fn) => roles.forEach(role =>
        copy.querySelectorAll(`[data-role="${role}"]`).forEach(fn));
      const text = (roles, value) => each(roles, el => {
        if (el.innerText !== String(value)) el.innerText = value;
      });
      const image = (roles, src) => each(roles, el => {
        el.style.display = "block";
        el.style.visibility = src ? "visible" : "hidden";
        if (src && el.getAttribute("src") !== src) el.src = src;
      });

      image(["enrolled-face-reference", "inv-bot-ref-img"], person.photo);
      image(["detected-face-crop", "inv-bot-face-crop"], match.crop);
      text(["bridge-status-pill", "inv-bot-status-pill"], status);
      text(["inv-bot-match-score"], `${match.pct}%`);
      text(["insp-enrolled-name", "inv-bot-enrolled-name"], name);
      text(["insp-enrolled-dept", "inv-bot-enrolled-dept"], person.dept || "");
      text(["insp-enrolled-badge", "inv-bot-badge"], person.badge || "");
      text(["insp-enrolled-clearance", "inv-bot-enrolled-clearance"], person.clearance || "");
      text(["insp-det-label", "inv-bot-det-label"], label);
      text(["bridge-distance", "inv-bot-distance"], match.note);
      text(["insp-cam-source", "inv-bot-cam-source"], source);
      // Pose and resolution are not measured per person, so hide those lines
      each(["insp-det-pose", "insp-det-res"], el => { el.parentElement.style.display = "none"; });

      const tone = match.found ? "green" : "red";
      each(["bridge-status-pill", "inv-bot-status-pill"], el => { el.className = `bridge-status-pill ${tone}`; });
      each(["inv-bot-circle"], el => { el.className = `bridge-metric-circle${match.found ? "" : " denied"}`; });
    });
  }

  // Target dropdown: tick up to 3 people, or pick the intruder simulation
  renderPeopleChoices() {
    this.renderMultiInspectors(true);
    const host = document.getElementById("target-multi");
    if (!host) return;

    if (!this.targetMenuBound) {
      this.targetMenuBound = true;
      document.addEventListener("click", (e) => {
        const box = document.getElementById("target-multi");
        if (this.targetMenuOpen && box && !e.composedPath().includes(box)) {
          this.targetMenuOpen = false;
          this.renderPeopleChoices();
        }
      });
    }

    const chosen = this.getSearchTargetIds();
    const intruder = this.selectedMatchTarget === "unknown";
    const people = chosen.map(id => this.gallery.find(p => p.id === id));
    const choose = value => {
      const select = document.getElementById("clip-bar-target-select");
      if (!select) return;
      select.value = value;
      select.dispatchEvent(new Event("change"));
    };

    host.innerHTML = "";
    host.style.position = "relative";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "select-input";
    button.style.cssText = "text-align:left;min-width:260px;max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer";
    button.innerText = (people.length === 0
      ? (intruder ? "⚠️ Simulate Unregistered Intruder (0%)" : "-- Select Target Person --")
      : people.length === 1
        ? `👤 Target: ${people[0].name} (${people[0].badge})`
        : `👤 Targets: ${people.map(p => p.name).join(", ")}`) + "  ▾";
    button.addEventListener("click", () => {
      this.targetMenuOpen = !this.targetMenuOpen;
      this.targetDraft = new Set(chosen); // ticks are only applied when Select is clicked
      this.renderPeopleChoices();
    });
    host.appendChild(button);
    if (!this.targetMenuOpen) return;

    const draft = this.targetDraft || new Set(chosen);
    const panel = document.createElement("div");
    panel.style.cssText = "position:absolute;top:calc(100% + 4px);left:0;z-index:60;min-width:340px;width:max-content;padding:6px;white-space:nowrap;"
      + "background:var(--bg-card,#fff);border:1px solid var(--border-color,#d0d7e2);border-radius:10px;"
      + "box-shadow:0 8px 24px rgba(15,23,42,.18)";
    const row = (extra = "") => {
      const el = document.createElement("div");
      el.style.cssText = "display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:6px;cursor:pointer;" + extra;
      el.addEventListener("mouseenter", () => { el.style.background = "rgba(37,99,235,.08)"; });
      el.addEventListener("mouseleave", () => { el.style.background = ""; });
      return el;
    };

    const clear = row("color:#64748b");
    clear.innerText = "-- Select Target Person --";
    clear.addEventListener("click", () => { this.targetMenuOpen = false; choose("auto"); });
    panel.appendChild(clear);

    this.gallery.forEach(person => {
      const isOn = draft.has(person.id);
      const full = !isOn && draft.size >= MAX_SEARCH_PEOPLE;
      const item = row(full ? "opacity:.45" : "");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = isOn;
      box.disabled = full;
      box.style.pointerEvents = "none";
      item.append(box, document.createTextNode(`👤 Target: ${person.name} (${person.badge})`));
      item.addEventListener("click", () => {
        if (isOn) draft.delete(person.id);
        else if (!full) draft.add(person.id);
        this.targetDraft = draft;
        this.renderPeopleChoices();
      });
      panel.appendChild(item);
    });

    const sim = row("border-top:1px solid var(--border-color,#e2e8f0);margin-top:4px");
    sim.innerText = "⚠️ Simulate Unregistered Intruder (0%)";
    sim.addEventListener("click", () => { this.targetMenuOpen = false; choose("unknown"); });
    panel.appendChild(sim);

    const hint = document.createElement("div");
    hint.style.cssText = "padding:6px 10px 2px;font-size:.75rem;color:#64748b";
    hint.innerText = `Select up to ${MAX_SEARCH_PEOPLE} people`;
    panel.appendChild(hint);

    // Appears once someone is ticked
    if (draft.size > 0) {
      const apply = document.createElement("button");
      apply.type = "button";
      apply.className = "btn btn-primary";
      apply.style.cssText = "width:100%;margin-top:6px";
      apply.innerText = `Select (${draft.size})`;
      apply.addEventListener("click", () => {
        this.multiTargets = new Set(draft);
        this.targetMenuOpen = false;
        this.targetDraft = null;
        this.showAsTarget([...draft][0]);
      });
      panel.appendChild(apply);
    }
    host.appendChild(panel);
  }

  togglePerson(id, ticked) {
    const chosen = new Set(this.getSearchTargetIds());
    if (ticked && chosen.size >= MAX_SEARCH_PEOPLE) {
      this.setHistStatusPill(`You can select up to ${MAX_SEARCH_PEOPLE} people`, "error");
      this.renderPeopleChoices();
      return;
    }
    if (ticked) chosen.add(id);
    else chosen.delete(id);
    this.multiTargets = chosen;
    this.showAsTarget([...chosen][0] || "auto");
  }

  // Point the video preview and Target dropdowns at one person
  async showAsTarget(id) {
    this.selectedMatchTarget = id;
    this.confirmedClipMatch = null;
    this.pendingClipHit = null;
    this.lastScannedCustomTime = -1;
    ["match-target-selector", "clip-bar-target-select", "live-target-selector"].forEach(elId => {
      const el = document.getElementById(elId);
      if (el) el.value = id;
    });
    this.renderPeopleChoices();
    const targetIds = this.getSearchTargetIds();
    if (targetIds.length && this.neuralEngine && this.neuralEngine.isReady) {
      for (const tid of targetIds) {
        const person = this.gallery.find(p => p.id === tid);
        if (person && !person.isAdHoc) await this.neuralEngine.ensurePersonDescriptor(person);
      }
    }
    if (this.isCustomVideo && (id !== "auto" || targetIds.length > 0)) this.startVideoScanLoop();
  }

  resetTargetToDefault() {
    this.selectedMatchTarget = "auto";
    this.multiTargets = new Set();
    this.renderPeopleChoices();
    this.confirmedClipMatch = null;
    this.pendingClipHit = null;
    this.liveMatchHold = null;
    this.adHocSearchTarget = null;
    this.syncAdHocTargetUI();
    this.resetLiveLiveness();
    ["match-target-selector", "clip-bar-target-select", "live-target-selector"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = "auto";
    });
    this.renderGalleryCards();
    this.syncLiveCameraStandbyUI();
  }

  selectTargetProfile(personId) {
    this.selectedMatchTarget = personId;
    this.confirmedClipMatch = null;
    this.pendingClipHit = null;
    this.resetLiveLiveness();

    // Update target select dropdowns (stay on current Personnel tab without redirecting to Investigation)
    const s1 = document.getElementById("match-target-selector");
    if (s1) s1.value = personId;
    const s2 = document.getElementById("clip-bar-target-select");
    if (s2) s2.value = personId;
    const s3 = document.getElementById("live-target-selector");
    if (s3) s3.value = personId;
    this.syncLiveCameraStandbyUI();

    // Pre-warm target profile photo vector
    const person = this.gallery.find(p => p.id === personId);
    if (person) {
      this.photoMatcher.ensureProfileVector(person);
    }

    this.liveMatchHold = null;
    this.renderGalleryCards();
  }

  async resetGalleryToDefault() {
    const confirmed = confirm("Are you sure you want to reset the database back to the default 4 authorized personnel?\n\nThis will clear any custom names and restore the default profiles.");
    if (!confirmed) return;

    localStorage.removeItem(STORAGE_KEY);
    try {
      await fetch("/api/reset-gallery", { method: "POST" });
    } catch (e) { }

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
    // Formatted Header Date
    const dateBadge = document.getElementById("header-date-badge");
    if (dateBadge) {
      const now = new Date();
      const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
      dateBadge.innerText = `${String(now.getDate()).padStart(2, "0")} ${months[now.getMonth()]} ${now.getFullYear()}`;
    }

    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const closeSidebar = () => {
      if (sidebar) sidebar.classList.remove("sidebar-open");
      if (backdrop) backdrop.classList.remove("active");
    };

    const mobileMenuBtn = document.getElementById("btn-mobile-menu");
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener("click", () => {
        if (sidebar) sidebar.classList.toggle("sidebar-open");
        if (backdrop) backdrop.classList.toggle("active");
      });
    }
    if (backdrop) {
      backdrop.addEventListener("click", closeSidebar);
    }

    const modelsPill = document.getElementById("models-status-pill");
    if (modelsPill && !this.neuralEngine.isReady) {
      modelsPill.innerText = "Loading ArcFace...";
    }

    const switchToTab = (tabId, titleText) => {
      document.querySelectorAll(".nav-tab").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));

      const matchingBtn = document.querySelector(`.nav-tab[data-tab="${tabId}"]`);
      if (matchingBtn) matchingBtn.classList.add("active");
      const targetPane = document.getElementById(tabId);
      if (targetPane) targetPane.classList.add("active");

      const pageTitle = document.getElementById("top-page-title");
      if (pageTitle && titleText) pageTitle.innerText = titleText;
      closeSidebar();
    };

    // Sidebar Tab Switching
    document.querySelectorAll(".nav-tab").forEach(tabBtn => {
      tabBtn.addEventListener("click", () => {
        const targetId = tabBtn.getAttribute("data-tab");
        if (!targetId) return;
        const preserveTarget = !!this._preserveTargetOnTabSwitch;
        this._preserveTargetOnTabSwitch = false;

        if (targetId !== "tab-live-camera" && this.isLiveCamera) {
          this.stopLiveCamera(true);
        }

        if ((targetId === "tab-investigation" || targetId === "tab-live-camera") && !preserveTarget) {
          this.resetTargetToDefault();
          if (targetId === "tab-investigation" && this.isCustomVideo) {
            this.videoElem.pause();
            this.isPlaying = false;
            const playBtn = document.getElementById("btn-toggle-play");
            if (playBtn) playBtn.innerText = "Play";
          }
        }

        const title = tabBtn.getAttribute("data-title") || tabBtn.innerText.trim();
        switchToTab(targetId, title);
        const modeEl = document.getElementById("current-mode-label");
        if (targetId === "tab-live-camera") {
          if (modeEl) modeEl.innerText = "LIVE CAMERA VERIFICATION";
          this.syncLiveCameraStandbyUI();
          if (!this.isLiveCamera) this.startLiveCamera();
        } else if (modeEl && !this.isLiveCamera) {
          modeEl.innerText = this.isCustomVideo
            ? `ANALYZING USER CLIP: ${(this.customVideoFileName || "").slice(0, 20)}`
            : "HISTORICAL CCTV ARCHIVE";
        }
      });
    });

    // Open Investigation button on Command Dashboard
    const openInvBtn = document.getElementById("btn-open-investigation");
    if (openInvBtn) {
      openInvBtn.addEventListener("click", () => {
        const invNav = document.querySelector(".nav-tab[data-tab='tab-investigation']");
        if (invNav) invNav.click();
      });
    }

    // Interactive 2x2 Camera Wall Tiles
    document.querySelectorAll(".camera-tile").forEach(tile => {
      const openTile = () => {
        const cam = tile.getAttribute("data-cam");
        if (cam === "webcam") {
          switchToTab("tab-live-camera", "Live camera: laptop webcam");
          this.syncLiveCameraStandbyUI();
          if (!this.isLiveCamera) this.startLiveCamera();
        } else if (cam && CAMERAS[cam]) {
          switchToTab("tab-investigation", "Investigation");
          const camSel = document.getElementById("cam-selector");
          if (camSel) {
            camSel.value = cam;
            camSel.dispatchEvent(new Event("change"));
          }
        }
      };
      tile.addEventListener("click", openTile);
      tile.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openTile();
        }
      });
    });

    // Global Search Bar (name, badge or camera)
    const searchInput = document.getElementById("dashboard-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = (e.target.value || "").trim().toLowerCase();
        this.applyFilters();
        this.renderGalleryCards();
        this.renderCommandDashboard();
      });
    }

    const alertsSelectAll = document.getElementById("alerts-select-all");
    if (alertsSelectAll) {
      alertsSelectAll.addEventListener("change", (e) => {
        const checked = !!e.target.checked;
        (this.visibleAlertIds || []).forEach(id => {
          if (checked) this.selectedAlertIds.add(id);
          else this.selectedAlertIds.delete(id);
        });
        this.renderCommandDashboard();
      });
    }

    const deleteAlertsBtn = document.getElementById("btn-delete-alerts");
    if (deleteAlertsBtn) {
      deleteAlertsBtn.addEventListener("click", () => this.deleteSelectedAlerts());
    }

    // Camera Selector
    const camSelect = document.getElementById("cam-selector");
    camSelect.addEventListener("change", (e) => {
      this.cancelHistoricalSearch(true);
      this.stopLiveCamera();
      this.isCustomVideo = false;
      this.customVideoDetections = [];
      this.lastCustomVideoDetectionTime = 0;
      this.confirmedClipMatch = null;
      this.pendingClipHit = null;
      this.currentCamId = e.target.value;
      this.currentTime = 0;
      this.videoElem.pause();
      this.isPlaying = false;
      const playToggle = document.getElementById("btn-toggle-play");
      if (playToggle) playToggle.innerText = "Play";
      document.getElementById("current-cam-badge").innerText = CAMERAS[this.currentCamId].name;
      document.getElementById("current-mode-label").innerText = "HISTORICAL CCTV ARCHIVE";
      this.renderHistClipQueue();
      this.syncHistSearchControls();
      this.renderTimelineTracks();
    });

    // Match Target Selectors (Action Bar + Player Header + Live Camera Page)
    const targetSelect = document.getElementById("match-target-selector");
    const clipBarSelect = document.getElementById("clip-bar-target-select");
    const liveTargetSelect = document.getElementById("live-target-selector");

    const onTargetChange = (val) => {
      if (this.isLiveCamera && this.selectedMatchTarget !== val) {
        this.finalizeLiveAlertIfUnmatched();
      }
      this.selectedMatchTarget = val;
      this.multiTargets = new Set(this.gallery.some(p => p.id === val) ? [val] : []);
      this.renderPeopleChoices();
      this.confirmedClipMatch = null;
      this.pendingClipHit = null;
      this.liveMatchHold = null;
      this.resetLiveLiveness();
      this.resetLiveAlertState(val);
      if (targetSelect && targetSelect.value !== val) targetSelect.value = val;
      if (clipBarSelect && clipBarSelect.value !== val) clipBarSelect.value = val;
      if (liveTargetSelect && liveTargetSelect.value !== val) liveTargetSelect.value = val;
      const person = this.getSearchGallery().find(p => p.id === val);
      if (person && !person.isAdHoc) {
        this.photoMatcher.ensureProfileVector(person);
      }
      this.renderGalleryCards();
      this.syncLiveCameraStandbyUI();

      if (this.isCustomVideo && val && val !== "auto" && val !== "unknown") {
        this.startVideoScanLoop();
      }
    };

    if (targetSelect) {
      targetSelect.addEventListener("change", (e) => onTargetChange(e.target.value));
    }
    if (clipBarSelect) {
      clipBarSelect.addEventListener("change", (e) => onTargetChange(e.target.value));
    }
    if (liveTargetSelect) {
      liveTargetSelect.addEventListener("change", (e) => onTargetChange(e.target.value));
    }

    const liveCamToggleBtn = document.getElementById("btn-live-cam-toggle");
    if (liveCamToggleBtn) {
      liveCamToggleBtn.addEventListener("click", () => {
        if (this.isLiveCamera) {
          this.stopLiveCamera(true);
        } else {
          this.startLiveCamera();
        }
      });
    }

    // Quick Sample Feed Buttons (optional)
    const sampleLabBtn = document.getElementById("btn-quick-sample-lab");
    if (sampleLabBtn) {
      sampleLabBtn.addEventListener("click", () => {
        camSelect.value = "cam-02";
        camSelect.dispatchEvent(new Event("change"));
      });
    }
    const sampleLobbyBtn = document.getElementById("btn-quick-sample-lobby");
    if (sampleLobbyBtn) {
      sampleLobbyBtn.addEventListener("click", () => {
        camSelect.value = "cam-01";
        camSelect.dispatchEvent(new Event("change"));
      });
    }
    const sampleVaultBtn = document.getElementById("btn-quick-sample-vault");
    if (sampleVaultBtn) {
      sampleVaultBtn.addEventListener("click", () => {
        camSelect.value = "cam-03";
        camSelect.dispatchEvent(new Event("change"));
      });
    }

    // Direct Video Clip Insertion Button
    const directClipInput = document.getElementById("direct-clip-input");
    document.getElementById("btn-upload-direct-clip").addEventListener("click", () => {
      directClipInput.click();
    });

    directClipInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files.length > 0) {
        const files = Array.from(e.target.files);
        e.target.value = "";
        this.loadCustomVideoBatch(files);
      }
    });

    this.initHistoricalSearchUI();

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
      this.confirmedClipMatch = null;
      this.pendingClipHit = null;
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

    // Filters (if present)
    const confSlider = document.getElementById("filter-confidence");
    if (confSlider) {
      confSlider.addEventListener("input", (e) => {
        this.minConfidence = parseFloat(e.target.value);
        const confVal = document.getElementById("conf-val");
        if (confVal) confVal.innerText = `${Math.round(this.minConfidence * 100)}%`;
        this.applyFilters();
      });
    }

    const personFilter = document.getElementById("filter-person");
    if (personFilter) {
      personFilter.addEventListener("change", (e) => {
        this.filterPersonId = e.target.value;
        this.applyFilters();
      });
    }

    // Recognition settings and officer access are initialized after authenticated session checks.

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
      const files = Array.from(e.target.files || []).slice(0, MAX_ENROLL_PHOTOS);
      if (!files.length) return;
      const tooMany = e.target.files.length > MAX_ENROLL_PHOTOS;
      // Kept as a promise so submitting early still gets every photo
      this.enrollPhotosPromise = Promise.all(files.map(readPhotoResized))
        .then(list => list.filter(Boolean));
      this.enrollPhotosPromise.then(photos => {
        const info = document.getElementById("enroll-photo-count");
        if (info) {
          info.innerText = `${photos.length} photo${photos.length === 1 ? "" : "s"} selected`
            + (tooMany ? ` (only the first ${MAX_ENROLL_PHOTOS} are used)` : "");
        }
        if (!photos.length) return;
        const previewImg = document.getElementById("enroll-photo-preview");
        previewImg.src = photos[0];
        previewImg.style.display = "block";
        document.getElementById("enroll-photo-placeholder").style.display = "none";
      });
    });

    // Enrollment Form Submit
    document.getElementById("enroll-form").addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleEnrollment();
      modal.style.display = "none";
    });

    // Export Incident Audit Log
    document.getElementById("btn-export-audit").addEventListener("click", () => {
      this.exportSearchCSV();
    });
    document.getElementById("btn-export-pdf").addEventListener("click", () => {
      this.exportSearchPDF();
    });
  }

  // --- 6. Custom Video Clip Loader & Real-Time Identity Check ---
  async loadCustomVideoBatch(files) {
    if (!files || files.length === 0) return;
    this.cancelHistoricalSearch(true);

    // Revoke previously loaded batch object URLs
    if (Array.isArray(this.uploadedClips)) {
      this.uploadedClips.forEach(c => {
        if (c && c.url) {
          try { URL.revokeObjectURL(c.url); } catch { }
        }
      });
    }
    if (this.customVideoObjectUrl) {
      try { URL.revokeObjectURL(this.customVideoObjectUrl); } catch { }
      this.customVideoObjectUrl = null;
    }

    this.uploadedClips = files.map((file, idx) => ({
      id: `clip_${Date.now()}_${idx}`,
      name: file.name || `video_${idx + 1}.mp4`,
      file,
      url: URL.createObjectURL(file),
      lastModified: file.lastModified || 0,
      duration: 0
    }));
    this.activeUploadedClipIndex = 0;
    this.renderHistClipQueue();
    this.syncHistSearchControls();

    // Clear previous search results on new video upload
    this.histSearch.results = [];
    this.renderHistResults();
    const progRow = document.getElementById("hist-progress-row");
    if (progRow) progRow.style.display = "none";
    this.setHistStatusPill(this.uploadedClips.length > 1 ? `${this.uploadedClips.length} videos ready` : "Video ready", "");

    await this.activateUploadedClip(0);
  }

  async activateUploadedClip(index) {
    const clip = this.uploadedClips[index];
    if (!clip) return;
    this.activeUploadedClipIndex = index;
    this.renderHistClipQueue();
    await this.loadCustomVideoClip(clip);
  }

  async loadCustomVideoClip(fileOrClip) {
    this.stopLiveCamera(false);
    if (this.cameraScanTimer) {
      clearTimeout(this.cameraScanTimer);
      this.cameraScanTimer = null;
    }
    this.cameraScanBusy = false;

    const isClipObj = fileOrClip && typeof fileOrClip === "object" && fileOrClip.url && fileOrClip.file;
    const file = isClipObj ? fileOrClip.file : fileOrClip;
    let url = isClipObj ? fileOrClip.url : null;

    if (!isClipObj) {
      if (this.customVideoObjectUrl) {
        try { URL.revokeObjectURL(this.customVideoObjectUrl); } catch { }
        this.customVideoObjectUrl = null;
      }
      url = URL.createObjectURL(file);
      this.customVideoObjectUrl = url;
    }

    this.videoElem.srcObject = null;
    this.videoElem.src = url;
    this.isCustomVideo = true;
    this.customVideoFileName = (file.name || "").toLowerCase();
    this.customVideoDetections = [];
    this.lastCustomVideoDetectionTime = 0;
    this.lastScannedCustomTime = -1;
    this.videoScanSeq = 0;
    this.confirmedClipMatch = null;
    this.pendingClipHit = null;
    this.videoElem.load();
    this.videoElem.onended = () => {
      if (this.isCustomVideo) {
        this.isPlaying = false;
        const btn = document.getElementById("btn-toggle-play");
        if (btn) btn.innerText = "Play";
        if (this.videoElem.duration) {
          this.currentTime = this.videoElem.duration;
          this.updateScrubber();
        }
      }
    };
    const hasTarget = !!(this.selectedMatchTarget && this.selectedMatchTarget !== "auto" && this.selectedMatchTarget !== "unknown");
    const playBtn = document.getElementById("btn-toggle-play");

    document.getElementById("current-cam-badge").innerText = `INSERTED CLIP: ${file.name.slice(0, 24)}`;
    document.getElementById("current-mode-label").innerText = `ANALYZING USER CLIP: ${file.name.slice(0, 20)}`;
    document.getElementById("insp-cam-source").innerText = file.name.slice(0, 24);

    // Video stays paused until the user clicks Play
    this.videoElem.pause();
    this.isPlaying = false;
    if (playBtn) playBtn.innerText = "Play";

    this.videoElem.onloadedmetadata = () => {
      const dur = Number.isFinite(this.videoElem.duration) ? this.videoElem.duration : 0;
      if (isClipObj) fileOrClip.duration = dur;
      document.getElementById("duration-display").innerText = this.formatDuration(dur);
      this.currentTime = this.videoElem.currentTime || 0;
      this.updateScrubber();
    };

    const hudElem = document.getElementById("hud-detection-label");
    if (hudElem) {
      hudElem.className = "hud-bottom-left";
      hudElem.innerText = hasTarget
        ? "VIDEO LOADED: LOADING NEURAL FACE ENGINE..."
        : "VIDEO READY: CHOOSE A TARGET ABOVE TO START";
    }

    await this.neuralEngine.ensureLoaded();
    const targetIds = this.getSearchTargetIds();
    const idsToPrepare = targetIds.length ? targetIds : (hasTarget ? [this.selectedMatchTarget] : []);
    for (const tid of idsToPrepare) {
      const targetPerson = this.getSearchGallery().find(p => p.id === tid);
      if (targetPerson && !targetPerson.isAdHoc) {
        await this.neuralEngine.ensurePersonDescriptor(targetPerson);
      }
    }
    // Prewarm remaining gallery profiles in the background so playback starts immediately
    this.neuralEngine.prewarmGallery(this.gallery).catch(() => { });
    if (this.isCustomVideo && this.selectedMatchTarget && this.selectedMatchTarget !== "auto" && this.selectedMatchTarget !== "unknown") {
      this.startVideoScanLoop();
    }
  }

  // --- 6A. Historical Full-Video Search (Step 2) ---
  initHistoricalSearchUI() {
    const uploadPhotoBtn = document.getElementById("btn-hist-upload-photo");
    const photoInput = document.getElementById("hist-target-photo-input");
    const clearPhotoBtn = document.getElementById("btn-hist-clear-photo");
    const searchBtn = document.getElementById("btn-hist-search");
    const pauseBtn = document.getElementById("btn-hist-pause");
    const resumeBtn = document.getElementById("btn-hist-resume");
    const cancelBtn = document.getElementById("btn-hist-cancel");

    if (uploadPhotoBtn && photoInput) {
      uploadPhotoBtn.addEventListener("click", () => photoInput.click());
      photoInput.addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          e.target.value = "";
          this.handleHistoricalTargetPhotoUpload(file);
        }
      });
    }

    if (clearPhotoBtn) {
      clearPhotoBtn.addEventListener("click", () => this.clearAdHocSearchTarget(true));
    }

    if (searchBtn) {
      searchBtn.addEventListener("click", () => this.startHistoricalSearch());
    }
    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => this.pauseHistoricalSearch());
    }
    if (resumeBtn) {
      resumeBtn.addEventListener("click", () => this.resumeHistoricalSearch());
    }
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => this.cancelHistoricalSearch(false));
    }

    this.syncAdHocTargetUI();
    this.syncHistSearchControls();
  }

  renderHistClipQueue() {
    const queueRow = document.getElementById("hist-clip-queue-row");
    if (!queueRow) return;
    if (!this.isCustomVideo || !Array.isArray(this.uploadedClips) || this.uploadedClips.length <= 1) {
      queueRow.style.display = "none";
      queueRow.innerHTML = "";
      return;
    }

    queueRow.style.display = "flex";
    queueRow.innerHTML = "";
    this.uploadedClips.forEach((clip, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `hist-clip-pill ${idx === this.activeUploadedClipIndex ? "active" : ""}`;
      btn.title = clip.name;
      const shortName = clip.name.length > 22 ? `${clip.name.slice(0, 19)}...` : clip.name;
      btn.innerText = `${idx + 1}. ${shortName}`;
      btn.addEventListener("click", () => {
        if (this.histSearch.status === "running" || this.histSearch.status === "paused") return;
        this.activateUploadedClip(idx);
      });
      queueRow.appendChild(btn);
    });
  }

  setHistStatusPill(text, tone = "") {
    const pill = document.getElementById("hist-search-status-pill");
    if (!pill) return;
    pill.innerText = text;
    pill.className = tone ? `hist-status-pill ${tone}` : "hist-status-pill";
  }

  syncAdHocTargetUI() {
    const chip = document.getElementById("hist-adhoc-chip");
    const thumb = document.getElementById("hist-adhoc-thumb");
    const nameEl = document.getElementById("hist-adhoc-name");
    if (!chip) return;

    if (this.adHocSearchTarget) {
      chip.style.display = "inline-flex";
      if (thumb) thumb.src = this.adHocSearchTarget.photo;
      if (nameEl) nameEl.innerText = this.adHocSearchTarget.name;
    } else {
      chip.style.display = "none";
      if (thumb) thumb.removeAttribute("src");
    }
  }

  clearAdHocSearchTarget(refreshTarget = true) {
    if (this.adHocSearchTarget) {
      const oldKey = this.neuralEngine.getPersonCacheKey(this.adHocSearchTarget);
      if (oldKey) this.neuralEngine.descriptorCache.delete(oldKey);
    }
    this.adHocSearchTarget = null;
    this.syncAdHocTargetUI();
    if (refreshTarget && this.selectedMatchTarget === "__ADHOC_TARGET__") {
      this.selectedMatchTarget = "auto";
    }
    this.updateTargetSelector();
    this.syncLiveCameraStandbyUI();
    if (this.histSearch.status !== "running" && this.histSearch.status !== "paused") {
      this.setHistStatusPill("Ready", "");
    }
  }

  async handleHistoricalTargetPhotoUpload(file) {
    if (!file) return;
    this.setHistStatusPill("Reading target photo...", "running");

    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve(ev.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = dataUrl;
      });

      const det = await this.neuralEngine.extractDescriptorFromSource(img);
      if (!det || !det.descriptor) {
        this.setHistStatusPill("No clear face found in photo", "error");
        return;
      }

      if (this.adHocSearchTarget) {
        const oldKey = this.neuralEngine.getPersonCacheKey(this.adHocSearchTarget);
        if (oldKey) this.neuralEngine.descriptorCache.delete(oldKey);
      }

      const rawName = (file.name || "Uploaded Photo").replace(/\.[^.]+$/, "");
      const cleanName = rawName.slice(0, 28) || "Uploaded Photo";
      this.adHocSearchTarget = {
        id: "__ADHOC_TARGET__",
        name: cleanName,
        badge: "PHOTO",
        dept: "Uploaded Photo Query",
        clearance: "Unenrolled Target",
        photo: dataUrl,
        vector: Array.from(det.descriptor),
        vectorModel: "arcface_w600k_mbf_v1",
        isAdHoc: true
      };

      this.selectedMatchTarget = "__ADHOC_TARGET__";
      this.confirmedClipMatch = null;
      this.pendingClipHit = null;
      this.updateTargetSelector();
      this.syncAdHocTargetUI();
      this.renderGalleryCards();
      this.syncLiveCameraStandbyUI();
      this.setHistStatusPill(`Target photo ready: ${cleanName}`, "done");

      if (this.isCustomVideo && this.neuralEngine.isReady) {
        this.lastScannedCustomTime = -1;
        this.startVideoScanLoop();
      }
    } catch (err) {
      console.warn("Target photo processing failed:", err);
      this.setHistStatusPill("Could not read uploaded photo", "error");
    }
  }

  syncHistSearchControls() {
    const searchBtn = document.getElementById("btn-hist-search");
    const pauseBtn = document.getElementById("btn-hist-pause");
    const resumeBtn = document.getElementById("btn-hist-resume");
    const cancelBtn = document.getElementById("btn-hist-cancel");
    const intervalSel = document.getElementById("hist-scan-interval");
    const uploadPhotoBtn = document.getElementById("btn-hist-upload-photo");

    const st = this.histSearch.status;
    const isRunning = st === "running";
    const isPaused = st === "paused";
    const isBusy = isRunning || isPaused;
    const clipCount = (this.isCustomVideo && Array.isArray(this.uploadedClips)) ? this.uploadedClips.length : 0;

    if (searchBtn) {
      searchBtn.disabled = isBusy;
      searchBtn.innerText = clipCount > 1 ? `Search ${clipCount} videos` : "Search video";
    }
    if (pauseBtn) pauseBtn.disabled = !isRunning;
    if (resumeBtn) resumeBtn.disabled = !isPaused;
    if (cancelBtn) cancelBtn.disabled = !isBusy;
    if (intervalSel) intervalSel.disabled = isBusy;
    if (uploadPhotoBtn) uploadPhotoBtn.disabled = isBusy;
    this.renderCameraWall();
  }

  formatEtaRemaining(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "Estimating...";
    const safe = Math.max(1, Math.round(seconds));
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, "0")}m left`;
    if (mins > 0) return `${mins}m ${String(secs).padStart(2, "0")}s left`;
    return `${secs}s left`;
  }

  updateHistProgressUI(pct, scannedSec, totalSec, suffixText) {
    const row = document.getElementById("hist-progress-row");
    const fill = document.getElementById("hist-progress-fill");
    const textEl = document.getElementById("hist-progress-text");
    if (!row || !fill || !textEl) return;

    row.style.display = "flex";
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    fill.style.width = `${clamped}%`;
    const useHours = totalSec >= 3600;
    const leftStr = this.formatDuration(scannedSec, useHours);
    const rightStr = this.formatDuration(totalSec, useHours);
    textEl.innerText = `${clamped}% | ${leftStr} / ${rightStr} | ${suffixText}`;
  }

  async waitHistPauseOrCancel(runId) {
    if (runId !== this.histSearch.runId || this.histSearch.status === "cancelled") {
      return false;
    }
    if (this.histSearch.status === "paused") {
      await new Promise(resolve => {
        this.histSearch.resumeResolver = resolve;
      });
    }
    return runId === this.histSearch.runId && this.histSearch.status === "running";
  }

  pauseHistoricalSearch() {
    if (this.histSearch.status !== "running") return;
    this.histSearch.status = "paused";
    this.histSearch.pausedAtMs = performance.now();
    this.setHistStatusPill("Paused", "paused");
    this.syncHistSearchControls();
  }

  resumeHistoricalSearch() {
    if (this.histSearch.status !== "paused") return;
    if (this.histSearch.pausedAtMs > 0) {
      this.histSearch.totalPausedMs += Math.max(0, performance.now() - this.histSearch.pausedAtMs);
      this.histSearch.pausedAtMs = 0;
    }
    this.histSearch.status = "running";
    this.setHistStatusPill("Searching...", "running");
    this.syncHistSearchControls();
    if (typeof this.histSearch.resumeResolver === "function") {
      const resolve = this.histSearch.resumeResolver;
      this.histSearch.resumeResolver = null;
      resolve();
    }
  }

  cancelHistoricalSearch(silent = false) {
    const wasBusy = this.histSearch.status === "running" || this.histSearch.status === "paused";
    this.histSearch.runId += 1;
    this.histSearch.status = "cancelled";
    if (this.histSearch.activeScanVideo) {
      try {
        this.histSearch.activeScanVideo.pause();
        this.histSearch.activeScanVideo.removeAttribute("src");
        this.histSearch.activeScanVideo.load();
      } catch { }
      this.histSearch.activeScanVideo = null;
    }
    if (typeof this.histSearch.resumeResolver === "function") {
      const resolve = this.histSearch.resumeResolver;
      this.histSearch.resumeResolver = null;
      resolve();
    }
    this.histSearch.pausedAtMs = 0;
    if (!silent && wasBusy) {
      this.setHistStatusPill("Cancelled", "error");
      const summaryEl = document.getElementById("hist-results-summary");
      const sectionEl = document.getElementById("hist-results-section");
      if (sectionEl) sectionEl.style.display = "flex";
      if (summaryEl) {
        const count = this.histSearch.results.length;
        summaryEl.innerText = `Search cancelled (${count} sighting window${count === 1 ? "" : "s"} found before stop)`;
      }
    }
    this.syncHistSearchControls();
  }

  getHistTargetLabel() {
    const t = this.selectedMatchTarget || "auto";
    if (t === "__ADHOC_TARGET__") return "Uploaded photo";
    if (t === "auto") return "Anyone enrolled";
    const p = this.gallery.find(x => x.id === t);
    return p ? p.name : "Target";
  }

  probeVideoDuration(url) {
    return new Promise((resolve) => {
      const v = document.createElement("video");
      v.muted = true;
      v.playsInline = true;
      v.preload = "metadata";
      let settled = false;
      const done = (dur) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        v.onloadedmetadata = null;
        v.onerror = null;
        v.removeAttribute("src");
        v.load();
        resolve(Number.isFinite(dur) && dur > 0 ? dur : 0);
      };
      const timer = setTimeout(() => done(0), 6000);
      v.onloadedmetadata = () => done(v.duration);
      v.onerror = () => done(0);
      v.src = url;
    });
  }

  seekVideoToTime(videoEl, targetSec, timeoutMs = 4500) {
    return new Promise((resolve) => {
      if (!videoEl) {
        resolve(false);
        return;
      }
      const clamped = Math.max(0, targetSec);
      if (Math.abs((videoEl.currentTime || 0) - clamped) < 0.02 && videoEl.readyState >= 2) {
        resolve(true);
        return;
      }
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        videoEl.removeEventListener("seeked", onSeeked);
        videoEl.removeEventListener("error", onErr);
        resolve(ok);
      };
      const onSeeked = () => done(true);
      const onErr = () => done(false);
      const timer = setTimeout(() => done(videoEl.readyState >= 2), timeoutMs);
      videoEl.addEventListener("seeked", onSeeked, { once: true });
      videoEl.addEventListener("error", onErr, { once: true });
      videoEl.currentTime = clamped;
    });
  }

  captureFaceThumbFromVideo(videoEl, normBox) {
    if (!videoEl || !normBox || videoEl.readyState < 2) return "";
    try {
      const vw = videoEl.videoWidth || 640;
      const vh = videoEl.videoHeight || 480;
      const padW = normBox.width * 0.22;
      const padH = normBox.height * 0.22;
      const sx = Math.max(0, (normBox.x - padW) * vw);
      const sy = Math.max(0, (normBox.y - padH) * vh);
      const sw = Math.min(vw - sx, (normBox.width + padW * 2) * vw);
      const sh = Math.min(vh - sy, (normBox.height + padH * 2) * vh);
      if (sw <= 4 || sh <= 4) return "";
      const cvs = document.createElement("canvas");
      cvs.width = 96;
      cvs.height = 96;
      cvs.getContext("2d").drawImage(videoEl, sx, sy, sw, sh, 0, 0, 96, 96);
      return cvs.toDataURL("image/jpeg", 0.86);
    } catch {
      return "";
    }
  }

  recordHistoricalMatchHit({ clipIndex, clipName, clipDuration, camId, timeSec, person, simPct, dist, thumbnail, intervalSec }) {
    const mergeGap = Math.max(2.5, intervalSec * 2.1);
    const list = this.histSearch.results;
    const personId = person ? person.id : "TARGET";
    const last = [...list].reverse().find(r => r.clipIndex === clipIndex && r.camId === camId && r.personId === personId) || null;

    if (
      last &&
      last.clipIndex === clipIndex &&
      last.camId === camId &&
      last.personId === personId &&
      timeSec >= last.endTime &&
      timeSec - last.endTime <= mergeGap
    ) {
      last.endTime = timeSec;
      last.hitCount += 1;
      if (!Array.isArray(last.hits)) last.hits = [];
      const prevHit = last.hits[last.hits.length - 1];
      if (prevHit && prevHit.t === timeSec) {
        prevHit.sim = Math.max(prevHit.sim, simPct);
      } else if (last.hits.length < 2000) {
        last.hits.push({ t: timeSec, sim: simPct });
      }
      if (simPct > last.bestSimilarity || (simPct === last.bestSimilarity && dist < last.bestDist)) {
        last.bestSimilarity = simPct;
        last.bestDist = dist;
        last.bestTime = timeSec;
        if (thumbnail) last.thumbnail = thumbnail;
      }
    } else {
      list.push({
        id: `hist_${clipIndex}_${personId}_${Math.round(timeSec * 100)}_${list.length}`,
        clipIndex,
        clipName,
        clipDuration,
        camId: camId || null,
        personId,
        personName: person ? person.name : "Target",
        startTime: timeSec,
        endTime: timeSec,
        bestTime: timeSec,
        bestSimilarity: simPct,
        bestDist: dist,
        thumbnail: thumbnail || (person ? person.photo : ""),
        hitCount: 1,
        hits: [{ t: timeSec, sim: simPct }]
      });
    }
    this.renderHistResults();
  }

  formatHitTime(t, useHours = false) {
    const tenths = Math.round(Math.max(0, t) * 10);
    const base = this.formatDuration(Math.floor(tenths / 10), useHours);
    const d = tenths % 10;
    return d ? `${base}.${d}` : base;
  }

  renderHistResults() {
    this.renderMultiInspectors(true);
    this.renderCommandDashboard();
    const section = document.getElementById("hist-results-section");
    const summary = document.getElementById("hist-results-summary");
    const listEl = document.getElementById("hist-results-list");
    if (!section || !listEl) return;

    const results = this.histSearch.results || [];
    const st = this.histSearch.status;

    if (st === "idle" && results.length === 0) {
      section.style.display = "none";
      return;
    }

    section.style.display = "flex";
    if (summary) {
      const momentCount = results.reduce((n, r) => n + (Array.isArray(r.hits) ? r.hits.length : 1), 0);
      const momentText = ` (${momentCount} matching moment${momentCount === 1 ? "" : "s"})`;
      if (st === "running" || st === "paused") {
        summary.innerText = `${results.length} sighting window${results.length === 1 ? "" : "s"} found so far${momentText}`;
      } else if (st === "completed") {
        summary.innerText = results.length > 0
          ? `${results.length} sighting window${results.length === 1 ? "" : "s"} found${momentText}`
          : "No matching sightings found in video";
        const targets = this.histSearch.targets || [];
        if (targets.length > 1) {
          summary.innerText = targets.map(t => {
            const found = results.filter(r => r.personId === t.id).length;
            const missing = t.usable === false ? "no usable photo" : "Not found";
            return `${t.name}: ${found ? `found (${found} window${found === 1 ? "" : "s"})` : missing}`;
          }).join(" | ");
        }
      }
    }

    listEl.innerHTML = "";
    results.forEach((seg) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "hist-result-card";

      const useHours = (seg.clipDuration || 0) >= 3600;
      const startLabel = this.formatHitTime(seg.startTime, useHours);
      const endLabel = this.formatHitTime(seg.endTime, useHours);
      const rangeText = Math.abs(seg.endTime - seg.startTime) >= 0.4 ? `${startLabel} - ${endLabel}` : startLabel;
      const isStrong = seg.bestDist <= this.neuralEngine.STRICT_THRESHOLD || seg.bestSimilarity >= 65;
      const tierLabel = isStrong ? "Strong" : "Possible";
      const tierClass = isStrong ? "strong" : "possible";

      const img = document.createElement("img");
      img.className = "hist-result-thumb";
      img.alt = seg.personName || "Detected face";
      if (seg.thumbnail) img.src = seg.thumbnail;

      const body = document.createElement("div");
      body.className = "hist-result-body";

      const topRow = document.createElement("div");
      topRow.className = "hist-result-top";
      const timeSpan = document.createElement("span");
      timeSpan.className = "hist-result-time";
      timeSpan.innerText = rangeText;
      const badge = document.createElement("span");
      badge.className = `hist-tier-badge ${tierClass}`;
      badge.innerText = tierLabel;
      topRow.appendChild(timeSpan);
      topRow.appendChild(badge);

      const meta = document.createElement("div");
      meta.className = "hist-result-meta";
      const multiClipPrefix = (this.uploadedClips && this.uploadedClips.length > 1 && seg.clipName)
        ? `${seg.clipName.slice(0, 20)} | `
        : "";
      const namePrefix = (this.histSearch.targets || []).length > 1 ? `${seg.personName} | ` : "";
      const hitTotal = Array.isArray(seg.hits) ? seg.hits.length : 1;
      meta.innerText = `${multiClipPrefix}${namePrefix}Best match ${seg.bestSimilarity}% at ${this.formatHitTime(seg.bestTime, useHours)} | ${hitTotal} matching moment${hitTotal === 1 ? "" : "s"} | click to jump`;

      body.appendChild(topRow);
      body.appendChild(meta);
      card.appendChild(img);
      card.appendChild(body);

      card.addEventListener("click", () => this.jumpToHistoricalResult(seg));

      const group = document.createElement("div");
      group.className = "hist-result-group";
      group.appendChild(card);

      // Every matched moment in this window, with its time and match percentage
      if (Array.isArray(seg.hits) && seg.hits.length > 0) {
        const hitList = document.createElement("div");
        hitList.className = "hist-hit-list";
        hitList.setAttribute("aria-label", "All matching moments in this window");
        seg.hits.forEach((h) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "hist-hit-chip" + (h.t === seg.bestTime ? " best" : "");
          chip.innerText = `${this.formatHitTime(h.t, useHours)} \u00b7 ${h.sim}%`;
          chip.title = `Match ${h.sim}% at ${this.formatHitTime(h.t, useHours)}` + (h.t === seg.bestTime ? " (best)" : "");
          chip.addEventListener("click", () => this.jumpToHistoricalResult(seg, h.t));
          hitList.appendChild(chip);
        });
        group.appendChild(hitList);
      }
      listEl.appendChild(group);
    });
  }

  async jumpToHistoricalResult(segment, atTime) {
    if (!segment) return;
    const jumpTime = Number.isFinite(atTime) ? atTime : segment.bestTime;
    if (this.gallery.some(p => p.id === segment.personId)) this.showAsTarget(segment.personId);

    if (segment.clipIndex >= 0 && this.uploadedClips && this.uploadedClips[segment.clipIndex]) {
      if (!this.isCustomVideo || this.activeUploadedClipIndex !== segment.clipIndex) {
        await this.activateUploadedClip(segment.clipIndex);
      }
      this.videoElem.pause();
      this.isPlaying = false;
      const playBtn = document.getElementById("btn-toggle-play");
      if (playBtn) playBtn.innerText = "Play";

      this.confirmedClipMatch = null;
      this.pendingClipHit = null;
      this.lastScannedCustomTime = -1;
      await this.seekVideoToTime(this.videoElem, jumpTime, 3000);
      this.currentTime = this.videoElem.currentTime || jumpTime;
      this.updateScrubber();
      this.startVideoScanLoop();
      return;
    }

    if (segment.camId && CAMERAS[segment.camId]) {
      this.isCustomVideo = false;
      this.currentCamId = segment.camId;
      const camSelect = document.getElementById("cam-selector");
      if (camSelect) camSelect.value = segment.camId;
      document.getElementById("current-cam-badge").innerText = CAMERAS[segment.camId].name;
      this.isPlaying = false;
      const playBtn = document.getElementById("btn-toggle-play");
      if (playBtn) playBtn.innerText = "Play";
      this.currentTime = jumpTime;
      this.updateScrubber();
      const matchedPerson = this.gallery.find(p => p.id === segment.personId) || null;
      this.updateIdentityInspector({
        isAuthorized: true,
        similarityPct: segment.bestSimilarity,
        confidence: segment.bestSimilarity / 100,
        person: matchedPerson,
        distanceText: `Historical match @ ${this.formatDuration(segment.bestTime)}`
      });
    }
  }

  async startHistoricalSearch() {
    if (this.histSearch.status === "running" || this.histSearch.status === "paused") return;

    // Real searches only: need an uploaded video and a chosen person
    const hasVideo = this.isCustomVideo && this.uploadedClips.length > 0;
    const targetIds = this.getSearchTargetIds();
    if (!hasVideo || !targetIds.length) {
      this.histSearch.status = "idle";
      this.histSearch.results = [];
      this.renderHistResults();
      const progRow = document.getElementById("hist-progress-row");
      if (progRow) progRow.style.display = "none";
      this.setHistStatusPill(hasVideo ? "Select a target person first" : "Upload a video first", "error");
      return;
    }

    const runId = ++this.histSearch.runId;
    this.histSearch.searchedAt = new Date();
    this.histSearch.camId = this.currentCamId || "cam-02";
    this.histSearch.targets = targetIds.map(id => ({ id, name: this.gallery.find(p => p.id === id).name }));
    this.histSearch.clips = this.uploadedClips;
    this.histSearch.status = "running";
    this.histSearch.results = [];
    this.histSearch.pausedAtMs = 0;
    this.histSearch.totalPausedMs = 0;
    this.histSearch.resumeResolver = null;
    this.renderHistResults();
    this.syncHistSearchControls();
    this.setHistStatusPill("Preparing search...", "running");

    const intervalEl = document.getElementById("hist-scan-interval");
    const intervalSec = Math.max(0.5, parseFloat(intervalEl ? intervalEl.value : "1") || 1);

    try {
      const effectiveTarget = targetIds[0];
      if (effectiveTarget === "unknown") {
        this.histSearch.status = "idle";
        this.setHistStatusPill("Select a person or upload a photo", "error");
        this.syncHistSearchControls();
        return;
      }

      if (!this.neuralEngine.isReady) {
        const ok = await this.neuralEngine.ensureLoaded();
        if (runId !== this.histSearch.runId || !ok) {
          if (this.histSearch.status === "running") {
            this.histSearch.status = "idle";
            this.setHistStatusPill("AI engine failed to load", "error");
            this.syncHistSearchControls();
          }
          return;
        }
      }

      if (effectiveTarget === "__ADHOC_TARGET__") {
        if (!this.adHocSearchTarget) {
          this.histSearch.status = "idle";
          this.setHistStatusPill("Upload a target photo first", "error");
          this.syncHistSearchControls();
          return;
        }
      } else if (effectiveTarget !== "auto") {
        for (const id of targetIds) {
          const person = this.gallery.find(p => p.id === id);
          if (person) await this.neuralEngine.ensurePersonDescriptor(person);
        }
      } else {
        await this.neuralEngine.prewarmGallery(this.gallery);
      }

      if (!(await this.waitHistPauseOrCancel(runId))) return;

      const searchGallery = this.getSearchGallery();
      const readyDescriptors = searchGallery.filter(p => this.neuralEngine.getCachedDescriptor(p));
      if (readyDescriptors.length === 0) {
        this.histSearch.status = "idle";
        this.setHistStatusPill("No valid target face available", "error");
        this.syncHistSearchControls();
        return;
      }

      this.histSearch.targets.forEach(t => {
        const person = this.gallery.find(p => p.id === t.id);
        t.usable = !!this.neuralEngine.getCachedDescriptors(person).length;
      });

      this.setHistStatusPill("Searching...", "running");
      const searchStartMs = performance.now();

      if (this.isCustomVideo && this.uploadedClips.length > 0) {
        // Probe durations upfront so total duration & ETA include all queued videos
        let totalDurationSec = 0;
        let totalSteps = 0;
        for (const clip of this.uploadedClips) {
          if (!(await this.waitHistPauseOrCancel(runId))) return;
          if (!clip.duration || clip.duration <= 0) {
            clip.duration = await this.probeVideoDuration(clip.url);
          }
          const d = clip.duration > 0 ? clip.duration : 1;
          totalDurationSec += d;
          totalSteps += Math.max(1, Math.floor(d / intervalSec) + 1);
        }

        const state = {
          runId,
          intervalSec,
          targetIds,
          searchGallery,
          searchStartMs,
          totalDurationSec,
          totalSteps,
          stepsDone: 0,
          priorScannedSec: 0
        };

        for (let i = 0; i < this.uploadedClips.length; i++) {
          if (!(await this.waitHistPauseOrCancel(runId))) return;
          const clip = this.uploadedClips[i];
          await this.scanUploadedClipFrames(clip, i, this.uploadedClips.length, state);
          state.priorScannedSec += (clip.duration || 0);
        }

        if (runId !== this.histSearch.runId || this.histSearch.status === "cancelled") return;
        const totalSecsTook = Math.max(1, Math.round((performance.now() - searchStartMs - this.histSearch.totalPausedMs) / 1000));
        this.histSearch.status = "completed";
        this.updateHistProgressUI(100, totalDurationSec, totalDurationSec, `Done in ${totalSecsTook}s`);
        this.setHistStatusPill("Done", "done");
        this.renderHistResults();
        this.recordSearchAlerts();
        this.syncHistSearchControls();
        return;
      }
    } catch (err) {
      console.error("Historical search error:", err);
      if (runId === this.histSearch.runId && this.histSearch.status !== "cancelled") {
        this.histSearch.status = "idle";
        this.setHistStatusPill("Search error", "error");
        this.syncHistSearchControls();
      }
    }
  }

  async scanUploadedClipFrames(clip, clipIndex, totalClips, state) {
    const scanVid = document.createElement("video");
    scanVid.muted = true;
    scanVid.playsInline = true;
    scanVid.preload = "auto";
    this.histSearch.activeScanVideo = scanVid;

    try {
      await new Promise((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve();
        };
        const timer = setTimeout(done, 8000);
        scanVid.addEventListener("loadeddata", done, { once: true });
        scanVid.addEventListener("error", done, { once: true });
        scanVid.src = clip.url;
        scanVid.load();
      });

      clip.unreadable = !scanVid.videoWidth;

      const dur = Number.isFinite(scanVid.duration) && scanVid.duration > 0
        ? scanVid.duration
        : (clip.duration || 1);
      if (!clip.duration) clip.duration = dur;

      const sampleTimes = [];
      for (let t = 0; t < dur; t += state.intervalSec) {
        sampleTimes.push(Math.min(t, Math.max(0, dur - 0.08)));
      }
      if (sampleTimes.length === 0 || (dur - sampleTimes[sampleTimes.length - 1]) > state.intervalSec * 0.45) {
        sampleTimes.push(Math.max(0, dur - 0.08));
      }

      const scanOpts = {
        minConfidence: 0.44,
        retinaMinConf: 0.52,
        minBoxSize: 18,
        minVideoBoxPx: 18,
        enhanceContrast: false,
        validateTexture: true,
        tiledScan: true,
        forceTiled: false,
        maxEmbeds: 10
      };

      for (let sIdx = 0; sIdx < sampleTimes.length; sIdx++) {
        if (!(await this.waitHistPauseOrCancel(state.runId))) return;

        const t = sampleTimes[sIdx];
        await this.seekVideoToTime(scanVid, t, 4500);
        if (!(await this.waitHistPauseOrCancel(state.runId))) return;

        const dets = await this.neuralEngine.detectFacesFromVideo(scanVid, scanOpts);
        if (!(await this.waitHistPauseOrCancel(state.runId))) return;

        for (const det of dets) for (const targetId of state.targetIds) {
          const evalRes = this.neuralEngine.evaluateFaceAgainstTarget(
            det.descriptor,
            state.searchGallery,
            targetId,
            this.neuralEngine.MATCH_THRESHOLD,
            det.score !== undefined ? det.score : 1.0,
            0.44
          );

          if (evalRes.isFound && evalRes.matchedPerson) {
            const simPct = this.neuralEngine.computeSimilarityPercent(evalRes.distance);
            const thumb = this.captureFaceThumbFromVideo(scanVid, det.normBox);
            this.recordHistoricalMatchHit({
              clipIndex,
              clipName: clip.name,
              clipDuration: dur,
              camId: null,
              timeSec: t,
              person: evalRes.matchedPerson,
              simPct,
              dist: evalRes.distance,
              thumbnail: thumb,
              intervalSec: state.intervalSec
            });
          }
        }

        state.stepsDone += 1;
        const scannedTotal = Math.min(state.totalDurationSec, state.priorScannedSec + t);
        const pct = state.totalSteps > 0 ? (state.stepsDone / state.totalSteps) * 100 : (scannedTotal / Math.max(1, state.totalDurationSec)) * 100;
        const activeElapsedMs = Math.max(1, performance.now() - state.searchStartMs - this.histSearch.totalPausedMs);
        const avgStepMs = activeElapsedMs / Math.max(1, state.stepsDone);
        const remainingSteps = Math.max(0, state.totalSteps - state.stepsDone);
        const etaSec = (avgStepMs * remainingSteps) / 1000;
        const clipPrefix = totalClips > 1 ? `Clip ${clipIndex + 1}/${totalClips} · ` : "";
        const etaLabel = this.histSearch.status === "paused"
          ? `${clipPrefix}Paused`
          : `${clipPrefix}${state.stepsDone >= 2 ? this.formatEtaRemaining(etaSec) : "Estimating..."}`;

        this.updateHistProgressUI(pct, scannedTotal, state.totalDurationSec, etaLabel);
        await this.neuralEngine.yieldToUI();
      }
    } finally {
      try {
        scanVid.pause();
        scanVid.removeAttribute("src");
        scanVid.load();
      } catch { }
      if (this.histSearch.activeScanVideo === scanVid) {
        this.histSearch.activeScanVideo = null;
      }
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
      this.confirmedClipMatch = null;
      this.pendingClipHit = null;
      this.resetLiveLiveness();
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

      const liveToggleBtn = document.getElementById("btn-live-cam-toggle");
      if (liveToggleBtn) {
        liveToggleBtn.classList.add("active");
        liveToggleBtn.innerText = "Stop camera";
      }
      const liveStatusPill = document.getElementById("live-cam-status-pill");
      if (liveStatusPill) {
        liveStatusPill.className = "live-cam-status-pill on";
        liveStatusPill.innerText = "Camera on: Laptop webcam";
      }

      document.getElementById("current-cam-badge").innerText = "LIVE CAMERA: LAPTOP WEBCAM";
      document.getElementById("current-mode-label").innerText = "LIVE LAPTOP CAMERA VERIFICATION";
      document.getElementById("insp-cam-source").innerText = "LAPTOP CAMERA (LIVE)";
      const playBtn = document.getElementById("btn-toggle-play");
      if (playBtn) playBtn.innerText = "Pause";

      const hudTopLeft = document.querySelector("#tab-investigation .hud-top-left");
      if (hudTopLeft) {
        hudTopLeft.innerHTML = `<span class="rec-dot"></span> REC [LIVE CAMERA]<div class="hud-sub">FPS: <span id="hud-fps">30</span> | ENGINE: ARCFACE_512D</div>`;
      }

      await this.neuralEngine.ensureLoaded();
      await this.neuralEngine.prewarmGallery(this.gallery);
      if (this.isLiveCamera) {
        this.resetLiveAlertState(this.selectedMatchTarget);
        this.startVideoScanLoop();
      }
      this.renderCommandDashboard();
    } catch (err) {
      console.error("Webcam access error:", err);
      this.stopLiveCamera(false);
      if (hudElem) {
        hudElem.className = "hud-bottom-left status-notfound";
        hudElem.innerText = `CAMERA ERROR: ${err.message || "Permission denied or camera not found"}`;
      }
      const liveHud = document.getElementById("live-hud-label");
      if (liveHud) {
        liveHud.className = "live-hud-status";
        liveHud.innerText = `CAMERA ERROR: ${err.message || "Permission denied or camera not found"}`;
      }
    }
  }

  syncLiveCameraStandbyUI() {
    if (this.isLiveCamera) return;
    const cachedCount = this.gallery.filter(p => this.neuralEngine.getCachedDescriptor(p)).length;
    let person = null;
    if (this.selectedMatchTarget && this.selectedMatchTarget !== "auto" && this.selectedMatchTarget !== "unknown") {
      person = this.gallery.find(p => p.id === this.selectedMatchTarget) || null;
    }

    this.updateLiveCameraInspector({
      isAuthorized: false,
      person,
      normBox: null,
      distVal: null,
      cachedCount
    });

    const liveHud = document.getElementById("live-hud-label");
    if (liveHud) {
      liveHud.className = "live-hud-status";
      liveHud.innerText = "STANDBY: CLICK START CAMERA";
    }
    const liveTracklets = document.getElementById("live-tracklet-counter");
    if (liveTracklets) {
      liveTracklets.innerText = "TRACKLETS: 0";
    }
  }

  updateLiveCameraInspector(info) {
    const refImg = document.getElementById("live-enrolled-ref");
    const camFrame = document.getElementById("live-face-cam-frame");
    const pill = document.getElementById("live-insp-pill");
    const distEl = document.getElementById("live-insp-dist");
    const nameEl = document.getElementById("live-insp-name");
    const metaEl = document.getElementById("live-insp-meta");
    const dbEl = document.getElementById("live-insp-db");
    if (!pill || !nameEl) return;

    const isAuth = !!(info && info.isAuthorized);
    const livenessPending = !!(info && info.livenessPending && !isAuth);
    const p = info ? info.person : null;
    const simPct = (info && Number.isFinite(info.similarityPct)) ? info.similarityPct : 0;

    if (camFrame) {
      camFrame.className = `live-face-frame ${isAuth ? "found" : "denied"}`;
    }

    if (this.liveFaceCropCanvas && this.liveFaceCropCtx) {
      const drawTargetFace = (cvs, ctx, borderColor) => {
        ctx.fillStyle = "#0b1120";
        ctx.fillRect(0, 0, cvs.width, cvs.height);
        if (info && info.normBox && this.videoElem && this.videoElem.readyState >= 2) {
          try {
            const vw = this.videoElem.videoWidth || 640;
            const vh = this.videoElem.videoHeight || 480;
            const nb = info.normBox;
            const padW = nb.width * 0.2;
            const padH = nb.height * 0.2;
            const sx = Math.max(0, (nb.x - padW) * vw);
            const sy = Math.max(0, (nb.y - padH) * vh);
            const sw = Math.min(vw - sx, (nb.width + padW * 2) * vw);
            const sh = Math.min(vh - sy, (nb.height + padH * 2) * vh);
            if (sw > 4 && sh > 4) {
              ctx.drawImage(this.videoElem, sx, sy, sw, sh, 0, 0, cvs.width, cvs.height);
            }
          } catch (e) { }
        }
        if (borderColor) {
          ctx.strokeStyle = borderColor;
          ctx.lineWidth = 3;
          ctx.strokeRect(3, 3, cvs.width - 6, cvs.height - 6);
        }
      };

      drawTargetFace(this.liveFaceCropCanvas, this.liveFaceCropCtx, null);
      const botCvs = document.getElementById("live-bot-face-crop");
      if (botCvs) {
        drawTargetFace(botCvs, botCvs.getContext("2d"), isAuth ? "#10b981" : "#ef4444");
      }
    }

    const botCircle = document.getElementById("live-bot-circle");
    const botScore = document.getElementById("live-bot-match-score");
    const botPill = document.getElementById("live-bot-status-pill");
    const botDist = document.getElementById("live-bot-distance");
    const botDetLabel = document.getElementById("live-bot-det-label");
    const botBadge = document.getElementById("live-bot-badge");
    const botRefImg = document.getElementById("live-bot-ref-img");
    const botName = document.getElementById("live-bot-enrolled-name");
    const botDept = document.getElementById("live-bot-enrolled-dept");
    const botClearance = document.getElementById("live-bot-enrolled-clearance");
    const ready = info && info.cachedCount !== undefined ? info.cachedCount : 0;

    if (isAuth && p) {
      pill.className = "bridge-status-pill green";
      pill.innerText = `TARGET FOUND (${simPct}%)`;
      if (distEl) distEl.innerText = info.distVal ? `Dist: ${info.distVal} | Live` : "Verified";
      if (refImg) {
        refImg.style.display = "block";
        if (refImg.getAttribute("data-ref-key") !== p.id) {
          refImg.src = p.photo;
          refImg.setAttribute("data-ref-key", p.id);
        }
      }
      nameEl.innerText = p.name;
      if (metaEl) metaEl.innerText = `${p.dept} | Badge ${p.badge} | ${p.clearance}`;

      if (botCircle) botCircle.className = "bridge-metric-circle";
      if (botScore) botScore.innerText = `${simPct}%`;
      if (botPill) {
        botPill.className = "bridge-status-pill green";
        botPill.innerText = `TARGET FOUND (${simPct}%)`;
      }
      if (botDist) botDist.innerText = info.distVal ? `Dist: ${info.distVal} (Liveness OK | DB ${ready}/${this.gallery.length})` : `Verified | DB ${ready}/${this.gallery.length}`;
      if (botDetLabel) botDetLabel.innerText = `TARGET FOUND: ${p.name}`;
      if (botBadge) botBadge.innerText = p.badge;
      if (botRefImg) {
        botRefImg.style.display = "block";
        if (botRefImg.getAttribute("data-ref-key") !== p.id) {
          botRefImg.src = p.photo;
          botRefImg.setAttribute("data-ref-key", p.id);
        }
      }
      if (botName) botName.innerText = p.name;
      if (botDept) botDept.innerText = p.dept;
      if (botClearance) botClearance.innerText = p.clearance;
    } else {
      pill.className = livenessPending ? "bridge-status-pill amber" : "bridge-status-pill red";
      pill.innerText = livenessPending
        ? `VERIFYING LIVENESS (${simPct}%)`
        : `NOT FOUND (${simPct}%)`;
      if (distEl) distEl.innerText = info && info.distVal ? `Dist: ${info.distVal}` : "Dist: —";

      if (botCircle) botCircle.className = "bridge-metric-circle denied";
      if (botScore) botScore.innerText = `${simPct}%`;
      if (botPill) {
        botPill.className = livenessPending ? "bridge-status-pill amber" : "bridge-status-pill red";
        botPill.innerText = livenessPending
          ? `BLINK / TURN HEAD (${simPct}%)`
          : `NOT FOUND (${simPct}%)`;
      }
      if (botDist) {
        botDist.innerText = livenessPending
          ? `Dist: ${info.distVal} (Anti-Spoof Liveness Pending | DB ${ready}/${this.gallery.length})`
          : (info && info.distVal ? `Dist: ${info.distVal} (No Match | DB ${ready}/${this.gallery.length})` : `Scanning (DB ${ready}/${this.gallery.length})`);
      }

      if (p) {
        if (refImg) {
          refImg.style.display = "block";
          if (refImg.getAttribute("data-ref-key") !== p.id) {
            refImg.src = p.photo;
            refImg.setAttribute("data-ref-key", p.id);
          }
        }
        nameEl.innerText = p.name;
        if (metaEl) metaEl.innerText = `${p.dept} | Badge ${p.badge} | ${p.clearance}`;

        if (botDetLabel) botDetLabel.innerText = `NOT FOUND: ${p.name}`;
        if (botBadge) botBadge.innerText = p.badge;
        if (botRefImg) {
          botRefImg.style.display = "block";
          if (botRefImg.getAttribute("data-ref-key") !== p.id) {
            botRefImg.src = p.photo;
            botRefImg.setAttribute("data-ref-key", p.id);
          }
        }
        if (botName) botName.innerText = `${p.name} (NOT FOUND)`;
        if (botDept) botDept.innerText = p.dept;
        if (botClearance) botClearance.innerText = p.clearance;
      } else if (this.selectedMatchTarget === "unknown") {
        if (refImg) {
          refImg.style.display = "block";
          if (refImg.getAttribute("data-ref-key") !== "__unknown__") {
            refImg.src = createCustomAvatar("?", "#ef4444");
            refImg.setAttribute("data-ref-key", "__unknown__");
          }
        }
        nameEl.innerText = "Target Not Found";
        if (metaEl) metaEl.innerText = "Select an enrolled target profile";

        if (botDetLabel) botDetLabel.innerText = "NOT FOUND (0%)";
        if (botBadge) botBadge.innerText = "NONE";
        if (botRefImg) {
          botRefImg.style.display = "block";
          if (botRefImg.getAttribute("data-ref-key") !== "__unknown__") {
            botRefImg.src = createCustomAvatar("?", "#ef4444");
            botRefImg.setAttribute("data-ref-key", "__unknown__");
          }
        }
        if (botName) botName.innerText = "Target Not Found";
        if (botDept) botDept.innerText = "Security Alert Triggered";
        if (botClearance) botClearance.innerText = "Restricted Area Breach";
      } else {
        // No target selected yet (Auto-scan standby): keep Enrolled Reference blank/hidden
        if (refImg) {
          refImg.style.display = "none";
          refImg.removeAttribute("src");
          refImg.removeAttribute("data-ref-key");
        }
        nameEl.innerText = "No target selected";
        if (metaEl) metaEl.innerText = "Choose a target above to view enrolled profile";

        if (botDetLabel) botDetLabel.innerText = this.isLiveCamera ? "SCANNING ALL ENROLLED..." : "STANDBY: CHOOSE TARGET";
        if (botBadge) botBadge.innerText = "AUTO";
        if (botRefImg) {
          botRefImg.style.display = "none";
          botRefImg.removeAttribute("src");
          botRefImg.removeAttribute("data-ref-key");
        }
        if (botName) botName.innerText = "No target selected";
        if (botDept) botDept.innerText = "Select a target from the dropdown above";
        if (botClearance) botClearance.innerText = "Standby";
      }
    }

    if (dbEl) {
      dbEl.innerText = `DB ${ready}/${this.gallery.length} faces ready`;
    }
  }

  stopLiveCamera(resetToArchive = true) {
    if (this.isLiveCamera) {
      this.finalizeLiveAlertIfUnmatched();
    }
    this.liveAlertState = null;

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
    this.liveMatchHold = null;
    this.resetLiveLiveness();

    const liveCamBtn = document.getElementById("btn-live-camera");
    if (liveCamBtn) {
      liveCamBtn.classList.remove("active");
      liveCamBtn.innerHTML = `
        <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
        Live Camera
      `;
    }

    const liveToggleBtn = document.getElementById("btn-live-cam-toggle");
    if (liveToggleBtn) {
      liveToggleBtn.classList.remove("active");
      liveToggleBtn.innerText = "Start camera";
    }
    const liveStatusPill = document.getElementById("live-cam-status-pill");
    if (liveStatusPill) {
      liveStatusPill.className = "live-cam-status-pill off";
      liveStatusPill.innerText = "Camera off: Standby";
    }
    this.syncLiveCameraStandbyUI();

    const hudTopLeft = document.querySelector("#tab-investigation .hud-top-left");
    if (hudTopLeft && wasActive) {
      hudTopLeft.innerHTML = `<span class="rec-dot"></span> REC [ARCHIVED]<div class="hud-sub">FPS: <span id="hud-fps">24</span> | DEC: NVDEC_SIM</div>`;
    }

    if (wasActive && resetToArchive) {
      document.getElementById("current-cam-badge").innerText = CAMERAS[this.currentCamId].name;
      document.getElementById("current-mode-label").innerText = "HISTORICAL CCTV ARCHIVE";
      document.getElementById("insp-cam-source").innerText = CAMERAS[this.currentCamId].name;
      this.currentTime = 0;
      this.updateScrubber();
    }
    this.renderCommandDashboard();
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
      const hasChosenTarget = !!(this.selectedMatchTarget && this.selectedMatchTarget !== "auto");
      const timeDelta = Math.abs(curVidTime - this.lastScannedCustomTime);
      const customFrameChanged = this.isCustomVideo && (
        this.lastScannedCustomTime < 0 ||
        (this.isPlaying ? timeDelta >= 0.12 : timeDelta > 0.05)
      );
      const shouldScan = hasChosenTarget && isVideoReady && !this.cameraScanBusy && (this.isLiveCamera ? this.isPlaying : customFrameChanged);

      if (shouldScan) {
        this.cameraScanBusy = true;
        try {
          const nextSeq = (this.videoScanSeq || 0) + 1;
          const scanOpts = this.isLiveCamera
            ? { minConfidence: 0.35, retinaMinConf: 0.45, minBoxSize: 18, enhanceContrast: true, validateTexture: true, tiledScan: false }
            : {
              minConfidence: 0.46,
              retinaMinConf: 0.54,
              minBoxSize: 20,
              minVideoBoxPx: 20,
              enhanceContrast: false,
              validateTexture: true,
              tiledScan: true,
              forceTiled: !this.isPlaying,
              maxEmbeds: 10
            };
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
            this.videoScanSeq = nextSeq;
            if (dets.length > 0) {
              dets.forEach(d => { d.scanSeq = nextSeq; });
              this.customVideoDetections = dets;
              this.lastCustomVideoDetectionTime = performance.now();
            } else if (!this.isPlaying || performance.now() - this.lastCustomVideoDetectionTime > 1200) {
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
        const loopDelay = this.isCustomVideo ? 220 : 80;
        this.cameraScanTimer = setTimeout(scanOnce, loopDelay);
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
    // Next free number, so a new person never overwrites an existing one after a delete
    const lastNum = this.gallery.reduce((max, p) => Math.max(max, parseInt(String(p.id).replace(/^AUTH_/, ""), 10) || 0), 0);
    const newId = `AUTH_${String(lastNum + 1).padStart(3, "0")}`;
    const seed = Math.floor(Math.random() * 800) + 100;

    const selected = this.enrollPhotosPromise ? await this.enrollPhotosPromise : [];
    this.enrollPhotosPromise = null;

    // Keep only photos in which a face can be read
    let photos = selected;
    let skipped = 0;
    let noFace = false;
    if (selected.length && this.neuralEngine && await this.neuralEngine.ensureLoaded()) {
      const usable = [];
      for (const item of selected) {
        const det = await this.neuralEngine.extractDescriptorFromPhoto(item).catch(() => null);
        if (det && det.descriptor) usable.push(item);
      }
      if (usable.length) {
        photos = usable;
        skipped = selected.length - usable.length;
      } else {
        photos = selected.slice(0, 1);
        noFace = true;
      }
    }
    const photo = photos[0] || createCustomAvatar(initials, color);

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
      enrolledAt: "Just now (ArcFace 512-D DB)",
      extraPhotos: photos.slice(1),
      photosCount: Math.max(1, photos.length),
      vector: []
    };

    if (photos.length && this.neuralEngine) {
      await this.neuralEngine.ensurePersonDescriptor(newPerson);
    }

    this.gallery.push(newPerson);
    this.saveGalleryToStorage();

    // Persist to PostgreSQL Database
    try {
      await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(newPerson)
      });
    } catch (e) {
      console.warn("Could not save to server database:", e.message);
    }

    // Reset upload state
    const countInfo = document.getElementById("enroll-photo-count");
    if (countInfo) countInfo.innerText = "";
    document.getElementById("enroll-photo-file").value = "";
    document.getElementById("enroll-photo-preview").style.display = "none";
    document.getElementById("enroll-photo-placeholder").style.display = "flex";

    this.onGalleryUpdated();

    // Automatically set this newly enrolled person as the active target!
    this.selectTargetProfile(newPerson.id);

    const photoNote = noFace
      ? "Warning: no clear face was found in the photos, so matching may not work."
      : `Photos used: ${photos.length}${skipped ? ` (${skipped} skipped, no clear face)` : ""}`;

    alert(`Successfully enrolled: "${name}" (${badge})!\n${photoNote}\n\nSaved to database. Target set to ${name} — video verification will now check for this person!`);
  }

  // --- 8. Delete Enrolled Person (with Database API call) ---
  async deletePerson(personId) {
    const person = this.gallery.find(p => p.id === personId);
    if (!person) return;

    const confirmed = confirm(`Are you sure you want to delete ${person.name} (${person.badge}) from the database?\n\nTheir vector embedding will be purged and they will immediately be flagged as an UNIDENTIFIED subject if seen on camera.`);
    if (!confirmed) return;

    const personKey = this.neuralEngine ? this.neuralEngine.getPersonCacheKey(person) : null;
    if (personKey && this.neuralEngine) {
      this.neuralEngine.descriptorCache.delete(personKey);
    }

    this.gallery = this.gallery.filter(p => p.id !== personId);
    this.saveGalleryToStorage();

    // Delete from PostgreSQL & pgvector AI Service
    try {
      await fetch(`/api/gallery/${encodeURIComponent(personId)}`, {
        method: "DELETE",
        credentials: "same-origin"
      });
      await fetch(`/api/ai/personnel/${encodeURIComponent(personId)}`, {
        method: "DELETE",
        credentials: "same-origin"
      });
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
          id: `SIGHT_${camKey}_${idx}_${Math.floor(Math.random() * 1000)}`,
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

  // --- 10. Timeline & Sighting Cards ---
  applyFilters() {
    const q = this.searchQuery || "";
    this.filteredSightings = this.allSightings.filter(s => {
      const meetsConfidence = s.confidence >= this.minConfidence;
      const meetsPerson = (this.filterPersonId === "all") || (s.personId === this.filterPersonId);
      const meetsSearch = !q ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.badge || "").toLowerCase().includes(q) ||
        (s.camName || "").toLowerCase().includes(q);
      return meetsConfidence && meetsPerson && meetsSearch;
    });

    this.renderSightingsList();
    this.renderCommandDashboard();
  }

  renderCommandDashboard() {
    const kpiCams = document.getElementById("kpi-cameras-online");
    const kpiEnrolled = document.getElementById("kpi-enrolled-count");
    const kpiSightings = document.getElementById("kpi-sightings-count");
    const kpiAlerts = document.getElementById("kpi-alerts-count");
    const alertsContainer = document.getElementById("recent-alerts-list");

    if (kpiCams) {
      kpiCams.innerText = this.isLiveCamera ? "4 / 4" : "3 / 3";
    }
    if (kpiEnrolled) {
      kpiEnrolled.innerText = String(this.gallery.length);
    }

    const authSightings = this.allSightings.filter(s => s.isAuthorized);
    const alertSightings = this.allSightings.filter(s => !s.isAuthorized || s.confidence < 0.72);
    const clipBonus = (this.isCustomVideo && this.confirmedClipMatch) ? 1 : 0;

    if (kpiSightings) {
      kpiSightings.innerText = String(authSightings.length + clipBonus);
    }
    if (kpiAlerts) {
      kpiAlerts.innerText = String(Math.max(1, alertSightings.length));
    }

    this.renderCameraWall();

    if (!alertsContainer) return;

    const q = this.searchQuery || "";
    // Real results from every finished search, newest first
    const alertItems = this.getAlertHistory().map(a => ({
      ...a,
      sub: `${a.sub} | ${this.formatAlertTime(a.at)}`,
      segment: a.clips && a.clips === this.uploadedClips ? a.segment : null
    }));
    alertsContainer.style.maxHeight = "430px";
    alertsContainer.style.overflowY = "auto";

    const allAlerts = this.getAlertHistory();
    const validIds = new Set(allAlerts.map(a => a.id));
    [...this.selectedAlertIds].forEach(id => {
      if (!validIds.has(id)) this.selectedAlertIds.delete(id);
    });

    const visibleAlerts = alertItems.filter(item =>
      !q || item.title.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q)
    ).slice(0, 100);
    this.visibleAlertIds = visibleAlerts.map(item => item.id);
    this.syncAlertSelectionUI();

    alertsContainer.innerHTML = "";
    if (visibleAlerts.length === 0) {
      alertsContainer.innerHTML = `<div style="padding:16px; color:var(--text-muted); font-size:0.82rem;">${q ? `No alerts match "${q}".` : "No search results yet. Search a video in Investigation and the results will show here."}</div>`;
      return;
    }

    visibleAlerts.forEach(item => {
      const isSelected = this.selectedAlertIds.has(item.id);
      const row = document.createElement("div");
      row.className = `alert-row${isSelected ? " selected" : ""}`;
      row.innerHTML = `
        <span class="alert-badge ${item.badgeClass}">${item.badgeText}</span>
        <div class="alert-text">
          <strong>${item.title}</strong>
          <span>${item.sub}</span>
        </div>
      `;
      row.addEventListener("click", () => {
        const nextChecked = !this.selectedAlertIds.has(item.id);
        if (nextChecked) this.selectedAlertIds.add(item.id);
        else this.selectedAlertIds.delete(item.id);
        row.classList.toggle("selected", nextChecked);
        this.syncAlertSelectionUI();
      });
      alertsContainer.appendChild(row);
    });
  }

  syncAlertSelectionUI() {
    const visibleIds = this.visibleAlertIds || [];
    const selectedVisibleCount = visibleIds.filter(id => this.selectedAlertIds.has(id)).length;
    const selectAllEl = document.getElementById("alerts-select-all");
    if (selectAllEl) {
      selectAllEl.disabled = visibleIds.length === 0;
      selectAllEl.checked = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
      selectAllEl.indeterminate = selectedVisibleCount > 0 && selectedVisibleCount < visibleIds.length;
    }
    const deleteBtn = document.getElementById("btn-delete-alerts");
    if (deleteBtn) {
      const count = this.selectedAlertIds.size;
      deleteBtn.disabled = count === 0;
      deleteBtn.innerText = count > 0 ? `Delete (${count})` : "Delete";
    }
  }

  async deleteSelectedAlerts() {
    const ids = [...this.selectedAlertIds];
    if (!ids.length) return;
    const idSet = new Set(ids);
    ids.forEach(id => this.deletedAlertIds.add(id));
    this.alertHistory = this.getAlertHistory().filter(a => !idSet.has(a.id));
    this.selectedAlertIds.clear();
    this.cacheAlertHistory();
    this.renderCommandDashboard();
    try {
      await fetch("/api/alerts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids })
      });
    } catch (err) {
      console.warn("Could not delete alerts from server", err);
    }
  }

  getCameraWallState() {
    if (!this.cameraWallState) {
      try {
        this.cameraWallState = JSON.parse(localStorage.getItem("cctv-camera-wall-v1") || "{}");
      } catch (err) {
        this.cameraWallState = {};
      }
    }
    return this.cameraWallState;
  }

  setCameraWallResult(camId, entry) {
    if (!camId) return;
    const state = this.getCameraWallState();
    state[camId] = entry;
    try {
      localStorage.setItem("cctv-camera-wall-v1", JSON.stringify(state));
    } catch (err) {
      console.warn("Could not save camera wall state", err);
    }
  }

  renderCameraWall() {
    const wallState = this.getCameraWallState();
    if (this.getAlertHistory().length === 0 && Object.keys(wallState).length > 0) {
      this.cameraWallState = {};
      try {
        localStorage.removeItem("cctv-camera-wall-v1");
      } catch (err) {}
    }

    const applyTile = (boxId, labelId, statusId, tileState) => {
      const boxEl = document.getElementById(boxId);
      const labelEl = document.getElementById(labelId);
      const statusEl = document.getElementById(statusId);
      if (boxEl) boxEl.className = `tile-box ${tileState.boxClass || "muted"}`;
      if (labelEl) labelEl.innerText = tileState.label || "Standby";
      if (statusEl) {
        statusEl.innerText = tileState.statusText || "Online";
        statusEl.className = `tile-status ${tileState.statusClass || "online"}`;
      }
    };

    const currentWall = this.getCameraWallState();
    ["cam-01", "cam-02", "cam-03"].forEach((camId) => {
      const searchCam = (this.histSearch && this.histSearch.camId) || this.currentCamId || "cam-02";
      let tileState;
      if (this.histSearch && (this.histSearch.status === "running" || this.histSearch.status === "paused") && searchCam === camId) {
        tileState = {
          boxClass: "amber",
          label: this.histSearch.status === "paused" ? "Paused" : "Searching...",
          statusText: "Scanning",
          statusClass: "amber"
        };
      } else if (this.isCustomVideo && this.confirmedClipMatch && (this.currentCamId || "cam-02") === camId) {
        tileState = {
          boxClass: "green",
          label: (this.confirmedClipMatch.person && this.confirmedClipMatch.person.name) || "FOUND",
          statusText: "Match found",
          statusClass: "online"
        };
      } else if (currentWall[camId]) {
        tileState = currentWall[camId];
      } else {
        tileState = {
          boxClass: "muted",
          label: "Standby",
          statusText: "Online",
          statusClass: "online"
        };
      }
      applyTile(`${camId}-box`, `${camId}-label`, `${camId}-status`, tileState);
    });

    let webcamState;
    if (this.isLiveCamera) {
      if (this.liveAlertState && this.liveAlertState.recordedFound && currentWall.webcam && currentWall.webcam.boxClass === "green") {
        webcamState = { ...currentWall.webcam, statusText: "Streaming", statusClass: "online" };
      } else if (this.liveAlertState && this.liveAlertState.recordedNotFound) {
        webcamState = { boxClass: "red", label: "NOT FOUND", statusText: "Streaming", statusClass: "red" };
      } else {
        webcamState = { boxClass: "green", label: "LIVE FEED", statusText: "Streaming", statusClass: "online" };
      }
    } else if (currentWall.webcam) {
      webcamState = {
        ...currentWall.webcam,
        statusText: "Online",
        statusClass: currentWall.webcam.boxClass === "red" ? "red" : "online"
      };
    } else {
      const latestLiveAlert = this.getAlertHistory().find(a => a.tab === "tab-live-camera");
      if (latestLiveAlert && latestLiveAlert.badgeText === "FOUND") {
        webcamState = {
          boxClass: "green",
          label: (latestLiveAlert.title || "FOUND").replace(/ found$/i, "") || "FOUND",
          statusText: "Online",
          statusClass: "online"
        };
      } else if (latestLiveAlert && latestLiveAlert.badgeText === "NOT FOUND") {
        webcamState = {
          boxClass: "red",
          label: "NOT FOUND",
          statusText: "Online",
          statusClass: "red"
        };
      } else {
        webcamState = {
          boxClass: "muted",
          label: "Ready",
          statusText: "Online",
          statusClass: "online"
        };
      }
    }
    applyTile("webcam-tile-box", "webcam-tile-label", "webcam-tile-status", webcamState);
  }

  // Alerts from earlier searches are kept (in this browser) so they are not lost
  getAlertHistory() {
    if (!this.alertHistory) {
      try {
        this.alertHistory = JSON.parse(localStorage.getItem("cctv-recent-alerts-v1") || "[]");
      } catch (err) {
        this.alertHistory = [];
      }
    }
    return this.alertHistory;
  }

  // Get saved alerts from the database and merge them with this browser's copy
  async loadAlertHistory() {
    try {
      const res = await fetch("/api/alerts");
      if (!res.ok) return;
      const server = await res.json();
      const known = new Set(server.map(a => a.id));
      const local = this.getAlertHistory();
      const onlyLocal = local.filter(a => !known.has(a.id)).map(({ clips, segment, ...text }) => text);
      if (onlyLocal.length) this.saveAlertsToServer(onlyLocal); // alerts saved before the database existed

      const keep = new Map();
      [...server, ...local].forEach(a => {
        if (!this.deletedAlertIds.has(a.id) && !keep.has(a.id)) keep.set(a.id, a);
      });
      this.alertHistory = [...keep.values()].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 100);
      this.cacheAlertHistory();
      this.renderCommandDashboard();
    } catch (err) {
      console.warn("Could not load alert history", err);
    }
  }

  saveAlertsToServer(items) {
    fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(items)
    }).catch(err => console.warn("Could not save alerts", err));
  }

  cacheAlertHistory() {
    try {
      // The video and result details cannot be saved, only the text of each alert
      const saved = this.alertHistory.map(({ clips, segment, ...text }) => text);
      localStorage.setItem("cctv-recent-alerts-v1", JSON.stringify(saved));
    } catch (err) {
      console.warn("Could not cache alert history", err);
    }
  }

  // Called once when a search finishes: add one alert per person
  recordSearchAlerts() {
    const search = this.histSearch;
    if (search.status !== "completed" || search.alertsRecordedFor === search.runId) return;
    search.alertsRecordedFor = search.runId;

    const at = new Date().toISOString();
    const fresh = this.getSearchAlerts().map((a, i) => ({ ...a, id: `${at}-${i}`, at, clips: search.clips }));
    const camId = search.camId || this.currentCamId || "cam-02";
    const foundAlerts = fresh.filter(a => a.badgeText === "FOUND");
    const reviewAlerts = fresh.filter(a => a.badgeText === "REVIEW");
    if (foundAlerts.length > 0) {
      const firstName = (foundAlerts[0].title || "FOUND").replace(/ found$/i, "");
      this.setCameraWallResult(camId, {
        boxClass: "green",
        label: foundAlerts.length > 1 ? `${firstName} +${foundAlerts.length - 1}` : firstName,
        statusText: "Match found",
        statusClass: "online"
      });
    } else if (reviewAlerts.length > 0) {
      const reviewName = (reviewAlerts[0].title || "Review").replace(/^Review /i, "");
      this.setCameraWallResult(camId, {
        boxClass: "amber",
        label: `Review: ${reviewName}`,
        statusText: "Needs review",
        statusClass: "amber"
      });
    } else if (fresh.length > 0) {
      this.setCameraWallResult(camId, {
        boxClass: "red",
        label: "NOT FOUND",
        statusText: "No match",
        statusClass: "red"
      });
    }
    this.alertHistory = [...fresh, ...this.getAlertHistory()].slice(0, 100);
    this.cacheAlertHistory();
    this.saveAlertsToServer(fresh.map(({ clips, segment, ...text }) => text));
    this.renderCommandDashboard();
  }

  resetLiveAlertState(targetKey = this.selectedMatchTarget) {
    this.liveAlertState = {
      targetKey: targetKey || "auto",
      startedAt: performance.now(),
      readyAt: 0,
      nonMatchSince: 0,
      maxSimPct: 0,
      recordedFound: false,
      recordedNotFound: false
    };
  }

  recordLiveCameraAlert({ isFound, person, targetName, simPct }) {
    const at = new Date().toISOString();
    const id = `live-${at}-${Math.random().toString(36).slice(2, 7)}`;
    const displayName = (person && person.name) || targetName || "Target";
    const entry = isFound
      ? {
          id,
          at,
          badgeClass: "green",
          badgeText: "FOUND",
          title: `${displayName} found`,
          sub: `Live camera | ${simPct}% match | Liveness verified`,
          tab: "tab-live-camera"
        }
      : {
          id,
          at,
          badgeClass: "red",
          badgeText: "NOT FOUND",
          title: `${displayName} not found`,
          sub: `Live camera | ${simPct > 0 ? `best ${simPct}%` : "No match"}`,
          tab: "tab-live-camera"
        };
    this.setCameraWallResult("webcam", isFound
      ? { boxClass: "green", label: displayName, statusText: this.isLiveCamera ? "Streaming" : "Online", statusClass: "online" }
      : { boxClass: "red", label: "NOT FOUND", statusText: this.isLiveCamera ? "Streaming" : "Online", statusClass: "red" }
    );
    this.alertHistory = [entry, ...this.getAlertHistory()].slice(0, 100);
    this.cacheAlertHistory();
    this.saveAlertsToServer([entry]);
    this.renderCommandDashboard();
  }

  updateLiveAlertTracking({ isAuthorized, livenessPending, person, selectedTargetPerson, simPct, activeFaceCount }) {
    if (!this.isLiveCamera || !this.neuralEngine || !this.neuralEngine.isReady) return;
    const targetKey = this.selectedMatchTarget;
    if (!targetKey || targetKey === "auto") return;

    if (!this.liveAlertState || this.liveAlertState.targetKey !== targetKey) {
      this.resetLiveAlertState(targetKey);
    }
    const st = this.liveAlertState;
    const now = performance.now();
    if (!st.readyAt) st.readyAt = now;
    if (Number.isFinite(simPct) && simPct > st.maxSimPct) st.maxSimPct = simPct;

    if (isAuthorized && person) {
      st.nonMatchSince = 0;
      if (!st.recordedFound) {
        st.recordedFound = true;
        this.recordLiveCameraAlert({ isFound: true, person, simPct });
      }
      return;
    }

    if (!st.recordedFound && !st.recordedNotFound) {
      if (livenessPending) {
        st.nonMatchSince = 0;
        return;
      }
      const waitMs = activeFaceCount > 0 || targetKey === "unknown" ? 2500 : 6000;
      if (!st.nonMatchSince) st.nonMatchSince = now;
      if (now - st.nonMatchSince >= waitMs) {
        st.recordedNotFound = true;
        const targetName = selectedTargetPerson
          ? selectedTargetPerson.name
          : (targetKey === "unknown" ? "Unregistered intruder" : "Target");
        this.recordLiveCameraAlert({ isFound: false, targetName, simPct: st.maxSimPct });
      }
    }
  }

  finalizeLiveAlertIfUnmatched() {
    if (!this.isLiveCamera || !this.neuralEngine || !this.neuralEngine.isReady) return;
    const targetKey = this.selectedMatchTarget;
    if (!targetKey || targetKey === "auto") return;
    const st = this.liveAlertState;
    if (!st || st.targetKey !== targetKey || st.recordedFound || st.recordedNotFound) return;
    if (performance.now() - (st.readyAt || st.startedAt) < 1200) return;

    st.recordedNotFound = true;
    const person = this.gallery.find(p => p.id === targetKey) || null;
    const targetName = person
      ? person.name
      : (targetKey === "unknown" ? "Unregistered intruder" : "Target");
    this.recordLiveCameraAlert({ isFound: false, targetName, simPct: st.maxSimPct });
  }

  formatAlertTime(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
  }

  // One alert per person from the latest finished search: found, needs review or not found
  getSearchAlerts() {
    const search = this.histSearch;
    const targets = search.targets || [];
    const results = search.results || [];
    if (!search.searchedAt || !targets.length || search.clips !== this.uploadedClips) return [];
    if (search.status !== "completed" && !results.length) return [];

    const clips = search.clips || [];
    return targets.map(t => {
      const windows = results.filter(r => r.personId === t.id && r.clipIndex >= 0);
      if (!windows.length) {
        const where = clips.length > 1 ? `${clips.length} videos` : (clips[0]?.name || "the video");
        return { badgeClass: "red", badgeText: "NOT FOUND", title: `${t.name} not found`, sub: `Searched in ${where}`, segment: null, tab: "tab-investigation" };
      }
      const best = windows.reduce((a, b) => (b.bestSimilarity > a.bestSimilarity ? b : a));
      const strong = best.bestSimilarity >= 65;
      const videos = new Set(windows.map(w => w.clipIndex)).size;
      const where = videos > 1 ? `${videos} videos` : best.clipName;
      return {
        badgeClass: strong ? "green" : "amber",
        badgeText: strong ? "FOUND" : "REVIEW",
        title: strong ? `${t.name} found` : `Review ${t.name}`,
        sub: `${where} | best ${best.bestSimilarity}% at ${this.formatHitTime(best.bestTime)}`,
        segment: best,
        tab: "tab-investigation"
      };
    });
  }

  renderSightingsList() {
    const container = document.getElementById("sightings-container");
    const badge = document.getElementById("total-sightings-badge");
    if (badge) badge.innerText = `${this.filteredSightings.length} Sightings`;
    if (!container) return;
    container.innerHTML = "";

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
      card.className = "sighting-card compact";
      const timeSec = Math.floor(s.timestampSeconds || 0);
      const timeMMSS = `${String(Math.floor(timeSec / 60)).padStart(2, "0")}:${String(timeSec % 60).padStart(2, "0")}`;
      const camShort = (s.camId || "cam-01").toUpperCase();
      const statusClass = s.isAuthorized ? "green" : "red";
      const statusText = s.isAuthorized ? "FOUND" : "NOT FOUND";

      card.innerHTML = `
        <img class="sighting-avatar-sm" src="${s.photo}" alt="${s.name}">
        <div class="sighting-compact-info">
          <strong>${s.isAuthorized ? s.name : "Unknown"}</strong>
          <span>${camShort} | ${timeMMSS}</span>
        </div>
        <span class="alert-badge ${statusClass}">${statusText}</span>
      `;

      card.addEventListener("click", () => {
        this.seekToSighting(s);
      });

      container.appendChild(card);
    });
  }

  seekToSighting(sighting) {
    const invBtn = document.querySelector(".nav-tab[data-tab='tab-investigation']");
    if (invBtn) invBtn.click();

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

    const botCircle = document.getElementById("inv-bot-circle");
    const botScore = document.getElementById("inv-bot-match-score");
    const botPill = document.getElementById("inv-bot-status-pill");
    const botDist = document.getElementById("inv-bot-distance");
    const botRefImg = document.getElementById("inv-bot-ref-img");
    const botName = document.getElementById("inv-bot-enrolled-name");
    const botDept = document.getElementById("inv-bot-enrolled-dept");
    const botClearance = document.getElementById("inv-bot-enrolled-clearance");
    const botBadge = document.getElementById("inv-bot-badge");
    const botDetLabel = document.getElementById("inv-bot-det-label");
    const botCamSource = document.getElementById("inv-bot-cam-source");
    const topCamSource = document.getElementById("insp-cam-source");
    if (botCamSource && topCamSource) botCamSource.innerText = topCamSource.innerText;

    const setRefImg = (el, personObj) => {
      if (!el) return;
      if (personObj) {
        el.style.display = "block";
        if (el.getAttribute("data-ref-key") !== personObj.id) {
          el.src = personObj.photo;
          el.setAttribute("data-ref-key", personObj.id);
        }
      } else if (this.selectedMatchTarget === "unknown") {
        el.style.display = "block";
        if (el.getAttribute("data-ref-key") !== "__unknown__") {
          el.src = createCustomAvatar("?", "#ef4444");
          el.setAttribute("data-ref-key", "__unknown__");
        }
      } else {
        el.style.display = "none";
        el.removeAttribute("src");
        el.removeAttribute("data-ref-key");
      }
    };

    const simPct = (matchInfo && Number.isFinite(matchInfo.similarityPct))
      ? matchInfo.similarityPct
      : (matchInfo && Number.isFinite(matchInfo.confidence) ? Math.round(matchInfo.confidence * 100) : 0);

    if (isAuth && matchInfo.person) {
      if (scoreNum) scoreNum.innerText = `${simPct}%`;
      if (circle) circle.className = "bridge-metric-circle";
      if (statusPill) {
        statusPill.className = "bridge-status-pill green";
        statusPill.innerText = `TARGET FOUND (${simPct}%)`;
      }
      const dStr = (matchInfo && matchInfo.distanceText) ? matchInfo.distanceText : "Neural Biometric Match";
      if (distText) distText.innerText = dStr;
      if (detLabel) detLabel.innerText = `TARGET FOUND: ${matchInfo.person.name}`;

      setRefImg(enrolledPhotoImg, matchInfo.person);
      if (enrolledName) enrolledName.innerText = matchInfo.person.name;
      if (enrolledDept) enrolledDept.innerText = matchInfo.person.dept;
      if (enrolledClearance) enrolledClearance.innerText = matchInfo.person.clearance;
      if (enrolledBadge) enrolledBadge.innerText = matchInfo.person.badge;

      if (botScore) botScore.innerText = `${simPct}%`;
      if (botCircle) botCircle.className = "bridge-metric-circle";
      if (botPill) {
        botPill.className = "bridge-status-pill green";
        botPill.innerText = `TARGET FOUND (${simPct}%)`;
      }
      if (botDist) botDist.innerText = dStr;
      if (botDetLabel) botDetLabel.innerText = `TARGET FOUND: ${matchInfo.person.name}`;
      setRefImg(botRefImg, matchInfo.person);
      if (botName) botName.innerText = matchInfo.person.name;
      if (botDept) botDept.innerText = matchInfo.person.dept;
      if (botClearance) botClearance.innerText = matchInfo.person.clearance;
      if (botBadge) botBadge.innerText = matchInfo.person.badge;
    } else {
      if (scoreNum) scoreNum.innerText = `${simPct}%`;
      if (circle) circle.className = "bridge-metric-circle denied";
      if (statusPill) {
        statusPill.className = "bridge-status-pill red";
        statusPill.innerText = `NOT FOUND (${simPct}%)`;
      }
      const dStr = (matchInfo && matchInfo.distanceText) ? matchInfo.distanceText : "No Biometric Match";
      if (distText) distText.innerText = dStr;

      if (botScore) botScore.innerText = `${simPct}%`;
      if (botCircle) botCircle.className = "bridge-metric-circle denied";
      if (botPill) {
        botPill.className = "bridge-status-pill red";
        botPill.innerText = `NOT FOUND (${simPct}%)`;
      }
      if (botDist) botDist.innerText = dStr;

      if (matchInfo && matchInfo.person) {
        detLabel.innerText = `NOT FOUND: ${matchInfo.person.name}`;
        setRefImg(enrolledPhotoImg, matchInfo.person);
        enrolledName.innerText = `${matchInfo.person.name} (NOT FOUND)`;
        enrolledDept.innerText = matchInfo.person.dept;
        enrolledClearance.innerText = matchInfo.person.clearance;
        enrolledBadge.innerText = matchInfo.person.badge;

        if (botDetLabel) botDetLabel.innerText = `NOT FOUND: ${matchInfo.person.name}`;
        setRefImg(botRefImg, matchInfo.person);
        if (botName) botName.innerText = `${matchInfo.person.name} (NOT FOUND)`;
        if (botDept) botDept.innerText = matchInfo.person.dept;
        if (botClearance) botClearance.innerText = matchInfo.person.clearance;
        if (botBadge) botBadge.innerText = matchInfo.person.badge;
      } else if (this.selectedMatchTarget === "unknown") {
        detLabel.innerText = "NOT FOUND (0%)";
        setRefImg(enrolledPhotoImg, null);
        enrolledName.innerText = "Target Not Found";
        enrolledDept.innerText = "Security Alert Triggered";
        enrolledClearance.innerText = "Restricted Area Breach";
        enrolledBadge.innerText = "NONE";

        if (botDetLabel) botDetLabel.innerText = "NOT FOUND (0%)";
        setRefImg(botRefImg, null);
        if (botName) botName.innerText = "Target Not Found";
        if (botDept) botDept.innerText = "Security Alert Triggered";
        if (botClearance) botClearance.innerText = "Restricted Area Breach";
        if (botBadge) botBadge.innerText = "NONE";
      } else {
        const standbyLabel = this.isCustomVideo
          ? "VIDEO READY: SELECT TARGET ABOVE"
          : "STANDBY: SELECT TARGET & CLIP";
        detLabel.innerText = standbyLabel;
        setRefImg(enrolledPhotoImg, null);
        enrolledName.innerText = "No target selected";
        enrolledDept.innerText = "Select a target from the dropdown above";
        enrolledClearance.innerText = "Standby";
        enrolledBadge.innerText = "AUTO";

        if (botDetLabel) botDetLabel.innerText = standbyLabel;
        setRefImg(botRefImg, null);
        if (botName) botName.innerText = "No target selected";
        if (botDept) botDept.innerText = "Select a target from the dropdown above";
        if (botClearance) botClearance.innerText = "Standby";
        if (botBadge) botBadge.innerText = "AUTO";
      }
    }

    this.drawCropThumbnail(matchInfo);
    this.renderMultiInspectors();
  }

  captureVideoFaceSnapshot(normBox) {
    if (!normBox || !this.videoElem || this.videoElem.readyState < 2) return null;
    try {
      const vw = this.videoElem.videoWidth || 640;
      const vh = this.videoElem.videoHeight || 480;
      const padW = normBox.width * 0.2;
      const padH = normBox.height * 0.2;
      const sx = Math.max(0, (normBox.x - padW) * vw);
      const sy = Math.max(0, (normBox.y - padH) * vh);
      const sw = Math.min(vw - sx, (normBox.width + padW * 2) * vw);
      const sh = Math.min(vh - sy, (normBox.height + padH * 2) * vh);
      if (sw <= 4 || sh <= 4) return null;

      const snap = document.createElement("canvas");
      snap.width = this.detectedFaceCanvas ? this.detectedFaceCanvas.width : 160;
      snap.height = this.detectedFaceCanvas ? this.detectedFaceCanvas.height : 160;
      snap.getContext("2d").drawImage(this.videoElem, sx, sy, sw, sh, 0, 0, snap.width, snap.height);
      return snap;
    } catch (e) {
      return null;
    }
  }

  drawCropThumbnail(matchInfo) {
    const cvs = this.detectedFaceCanvas;
    const ctx = this.detectedFaceCtx;
    ctx.fillStyle = "#0c1322";
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    const isAuth = matchInfo && matchInfo.isAuthorized;

    if (matchInfo && matchInfo.snapshotCanvas) {
      ctx.drawImage(matchInfo.snapshotCanvas, 0, 0, cvs.width, cvs.height);
    } else if (matchInfo && (matchInfo.useVideoCrop || matchInfo.isLiveCamera)) {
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
        } catch (e) { }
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
      } catch (e) { }
    }

    ctx.strokeStyle = isAuth ? "#10b981" : "#ef4444";
    ctx.lineWidth = 3;
    ctx.strokeRect(3, 3, cvs.width - 6, cvs.height - 6);

    const botCvs = document.getElementById("inv-bot-face-crop");
    if (botCvs) {
      const bCtx = botCvs.getContext("2d");
      bCtx.clearRect(0, 0, botCvs.width, botCvs.height);
      bCtx.drawImage(cvs, 0, 0, botCvs.width, botCvs.height);
    }
  }

  renderTimelineTracks() {
    const tracksContainer = document.getElementById("timeline-tracks");
    const ruler = document.getElementById("timeline-ruler");
    if (!tracksContainer || !ruler) return;

    tracksContainer.innerHTML = "";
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
    const q = this.searchQuery || "";

    this.gallery
      .filter(person => !q || (person.name || "").toLowerCase().includes(q) || (person.badge || "").toLowerCase().includes(q) || (person.dept || "").toLowerCase().includes(q))
      .forEach(person => {
        const isTarget = person.id === this.selectedMatchTarget;
        const initials = person.initials || (person.name || "UN").trim().slice(0, 2).toUpperCase();
        const card = document.createElement("div");
        card.className = `gallery-card ${isTarget ? "active-target" : ""}`;
        card.title = "Click to set as Target Profile";
        card.innerHTML = `
        <div class="gallery-card-avatar" style="background:${person.color || "#3b82f6"};">
          ${initials}
        </div>
        <div class="gallery-card-info">
          <h4>${person.name}</h4>
          <span class="gallery-role">${person.dept || "Personnel"} | ${person.badge || person.id}</span>
        </div>
        <div class="gallery-card-right">
          <span class="clearance-pill">${person.clearance || "Level 1"}</span>
          <button type="button" class="btn-delete-person" title="Delete & Revoke Access" data-id="${person.id}" aria-label="Delete ${person.name}">
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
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

  formatDuration(totalSeconds, forceHours = false) {
    const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0;
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    if (hrs > 0 || forceHours) {
      return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  updateScrubber() {
    if (this.isLiveCamera) {
      document.getElementById("video-scrubber").value = 100;
      document.getElementById("current-time-display").innerText = this.formatDuration(this.currentTime);
      document.getElementById("duration-display").innerText = "LIVE";
      const now = new Date();
      document.getElementById("video-clock").innerText = now.toLocaleTimeString("en-IN", { hour12: false }) + " LIVE";
      return;
    }

    const duration = (this.isCustomVideo && Number.isFinite(this.videoElem.duration) && this.videoElem.duration > 0)
      ? this.videoElem.duration
      : CAMERAS[this.currentCamId].duration;
    const useHours = duration >= 3600;
    const pct = duration > 0 ? (this.currentTime / duration) * 100 : 0;
    document.getElementById("video-scrubber").value = isNaN(pct) ? 0 : pct;

    document.getElementById("current-time-display").innerText = this.formatDuration(this.currentTime, useHours);
    document.getElementById("duration-display").innerText = this.formatDuration(duration, useHours);

    const clockTotalSec = (14 * 3600 + 15 * 60 + 12 + Math.floor(this.currentTime)) % 86400;
    document.getElementById("video-clock").innerText = `2026-11-27 ${this.formatDuration(clockTotalSec, true)} IST`;

    const playhead = document.querySelector(".timeline-playhead");
    if (playhead) {
      playhead.style.left = `${pct}%`;
    }
  }

  renderNeuralTrackedVideo(rawDetections, lastDetectionTime, modeOpts) {
    const targetCanvas = modeOpts.targetCanvas || this.canvas;
    const width = targetCanvas.width;
    const height = targetCanvas.height;
    const ctx = modeOpts.targetCtx || this.ctx;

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

    const activeGallery = this.getSearchGallery();
    const selectedIds = this.isLiveCamera ? [] : this.getSearchTargetIds();
    const isMultiTarget = selectedIds.length > 1;
    const evalTarget = isMultiTarget ? selectedIds : this.selectedMatchTarget;
    let selectedTargetPerson = null;
    if (!isMultiTarget && this.selectedMatchTarget && this.selectedMatchTarget !== "auto" && this.selectedMatchTarget !== "unknown") {
      selectedTargetPerson = activeGallery.find(p => p.id === this.selectedMatchTarget) || null;
    }

    const activeDetections = (performance.now() - lastDetectionTime <= modeOpts.holdMs)
      ? rawDetections
      : [];

    const cachedCount = this.gallery.filter(p => this.neuralEngine.getCachedDescriptor(p)).length;
    let primaryMatch = null;
    const matchedInFrame = new Map();

    activeDetections.forEach(det => {
      const evalResult = this.neuralEngine.evaluateFaceAgainstTarget(
        det.descriptor,
        activeGallery,
        evalTarget,
        modeOpts.matchThreshold,
        det.score !== undefined ? det.score : 1.0,
        modeOpts.minMatchScore || 0.0
      );

      let isFound = evalResult.isFound;
      let livenessPending = false;
      let displayPerson = evalResult.matchedPerson || evalResult.targetPerson || selectedTargetPerson;
      let rawDist = evalResult.distance;

      // Live Camera anti-spoofing liveness verification + 2.5s post-liveness hold
      if (this.isLiveCamera) {
        const shouldTrackLiveness = evalResult.isFound || activeDetections.length === 1;
        const livenessOk = shouldTrackLiveness ? this.updateLiveLiveness(det) : this.liveLiveness.passed;
        const nowTs = performance.now();

        if (isFound && !livenessOk) {
          livenessPending = true;
          isFound = false;
        } else if (isFound && displayPerson && livenessOk) {
          this.liveMatchHold = {
            targetKey: this.selectedMatchTarget,
            person: displayPerson,
            dist: rawDist,
            distVal: isFinite(rawDist) ? rawDist.toFixed(3) : null,
            similarityPct: this.neuralEngine.computeSimilarityPercent(rawDist),
            normBox: det.normBox,
            matchedAt: nowTs
          };
        } else if (
          livenessOk &&
          this.liveMatchHold &&
          this.liveMatchHold.targetKey === this.selectedMatchTarget &&
          (nowTs - this.liveMatchHold.matchedAt <= 2500)
        ) {
          const hBox = this.liveMatchHold.normBox;
          const sameSpot = hBox && det.normBox &&
            Math.abs((hBox.x + hBox.width / 2) - (det.normBox.x + det.normBox.width / 2)) < 0.25 &&
            Math.abs((hBox.y + hBox.height / 2) - (det.normBox.y + det.normBox.height / 2)) < 0.25;
          if (selectedTargetPerson || sameSpot) {
            isFound = true;
            displayPerson = this.liveMatchHold.person;
            rawDist = this.liveMatchHold.dist;
            this.liveMatchHold.normBox = det.normBox;
          }
        }
      }

      if (this.isLiveCamera && activeDetections.length === 0) {
        this.syncLiveLivenessPill();
      }

      const simPct = this.neuralEngine.computeSimilarityPercent(rawDist);
      if (isFound && displayPerson) {
        const prev = matchedInFrame.get(displayPerson.id);
        if (!prev || simPct > prev.simPct) {
          matchedInFrame.set(displayPerson.id, { person: displayPerson, simPct });
        }
      }
      const boxColor = isFound ? "#10b981" : (livenessPending ? "#f59e0b" : "#ef4444");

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

      // Continuous similarity label with explicit liveness state on live cameras
      const tagText = isFound && displayPerson
        ? `TARGET FOUND: ${displayPerson.name} (${simPct}%)`
        : livenessPending
          ? `LIVENESS CHECK: BLINK OR TURN HEAD (${simPct}%)`
          : `NOT FOUND (${isMultiTarget ? `${selectedIds.length} TARGETS` : (selectedTargetPerson ? selectedTargetPerson.name : "UNREGISTERED")}: ${simPct}%)`;

      ctx.font = "bold 12px 'JetBrains Mono', monospace";
      const tagWidth = Math.max(bw + 40, ctx.measureText(tagText).width + 18);
      const tagX = Math.max(4, Math.min(bx, width - tagWidth - 6));
      const labelY = Math.max(28, by);

      ctx.fillStyle = isFound
        ? "rgba(16, 185, 129, 0.95)"
        : (livenessPending ? "rgba(217, 119, 6, 0.95)" : "rgba(239, 68, 68, 0.95)");
      ctx.fillRect(tagX, labelY - 26, tagWidth, 24);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(tagText, tagX + 8, labelY - 9);

      const distVal = isFinite(rawDist) ? rawDist.toFixed(3) : "N/A";
      const subText = isFound && displayPerson
        ? (this.isLiveCamera ? `LIVENESS VERIFIED | ${displayPerson.clearance}` : `ACCESS GRANTED | ${displayPerson.clearance}`)
        : livenessPending
          ? `ANTI-SPOOF GATE ACTIVE | d=${distVal}`
          : `NOT DETECTED IN ${modeOpts.sourceWord} (d=${distVal})`;
      const subY = Math.min(height - 22, by + bh + 4);
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.fillRect(tagX, subY, tagWidth, 18);
      ctx.fillStyle = isFound ? "#6ee7b7" : (livenessPending ? "#fde68a" : "#fca5a5");
      ctx.font = "10px 'JetBrains Mono', monospace";
      ctx.fillText(subText, tagX + 6, subY + 12);

      const distanceText = isFound
        ? `Dist: ${distVal} (Neural Match | DB ${cachedCount}/${this.gallery.length})`
        : livenessPending
          ? `Dist: ${distVal} (Blink / Turn Head Required | DB ${cachedCount}/${this.gallery.length})`
          : `Dist: ${distVal} (No Match | DB ${cachedCount}/${this.gallery.length})`;

      if (this.isCustomVideo && isFound && displayPerson) {
        const vidTime = this.videoElem.currentTime || this.currentTime || 0;
        const boxPxH = det.normBox.height * (this.videoElem.videoHeight || 480);
        const detScore = det.score !== undefined ? det.score : 1.0;

        if (boxPxH >= 20 && detScore >= 0.46) {
          const sameStream = this.pendingClipHit &&
            this.pendingClipHit.targetKey === this.selectedMatchTarget &&
            this.pendingClipHit.personId === displayPerson.id &&
            this.pendingClipHit.samples.length > 0 &&
            Math.abs(vidTime - this.pendingClipHit.samples[this.pendingClipHit.samples.length - 1].t) <= 3.0;

          if (!sameStream) {
            this.pendingClipHit = {
              targetKey: this.selectedMatchTarget,
              personId: displayPerson.id,
              samples: [{ t: vidTime, dist: rawDist }]
            };
          } else {
            const lastSample = this.pendingClipHit.samples[this.pendingClipHit.samples.length - 1];
            if (Math.abs(vidTime - lastSample.t) >= 0.25) {
              this.pendingClipHit.samples.push({ t: vidTime, dist: rawDist });
            }
          }

          const samples = this.pendingClipHit.samples;
          const span = samples.length >= 2 ? Math.abs(samples[samples.length - 1].t - samples[0].t) : 0;
          const avgDist = samples.reduce((s, x) => s + x.dist, 0) / samples.length;
          const confirmedIndependent = samples.length >= 2 && span >= 0.25 && avgDist <= modeOpts.matchThreshold;

          if (confirmedIndependent) {
            const avgSimPct = this.neuralEngine.computeSimilarityPercent(avgDist);
            const avgDistVal = avgDist.toFixed(3);
            const shouldUpdateLock = !this.confirmedClipMatch
              || this.confirmedClipMatch.targetKey !== this.selectedMatchTarget
              || avgDist < this.confirmedClipMatch.distance;
            if (shouldUpdateLock) {
              this.confirmedClipMatch = {
                targetKey: this.selectedMatchTarget,
                person: displayPerson,
                distance: avgDist,
                similarityPct: avgSimPct,
                distanceText: `Dist: ${avgDistVal} (${samples.length} Window${samples.length > 1 ? "s" : ""} @ ${vidTime.toFixed(1)}s | DB ${cachedCount}/${this.gallery.length})`,
                timestamp: vidTime,
                snapshotCanvas: this.captureVideoFaceSnapshot(det.normBox)
              };
              this.renderCommandDashboard();
            }
          }
        }
      }

      if (
        !primaryMatch ||
        (isFound && !primaryMatch.isAuthorized) ||
        (livenessPending && !primaryMatch.isAuthorized && !primaryMatch.livenessPending) ||
        (!primaryMatch.isAuthorized && !isFound && simPct > (primaryMatch.similarityPct || 0))
      ) {
        primaryMatch = {
          isAuthorized: isFound,
          livenessPending,
          confidence: simPct / 100,
          similarityPct: simPct,
          person: displayPerson,
          normBox: det.normBox,
          distVal: isFinite(rawDist) ? rawDist.toFixed(3) : null,
          distanceText,
          useVideoCrop: true
        };
      }
    });

    const liveHeld = (
      this.isLiveCamera &&
      this.liveLiveness &&
      this.liveLiveness.passed &&
      this.liveMatchHold &&
      this.liveMatchHold.targetKey === this.selectedMatchTarget &&
      (performance.now() - this.liveMatchHold.matchedAt <= 2500)
    ) ? this.liveMatchHold : null;

    if (liveHeld && (!primaryMatch || !primaryMatch.isAuthorized)) {
      const heldSim = liveHeld.similarityPct ?? this.neuralEngine.computeSimilarityPercent(liveHeld.dist);
      primaryMatch = {
        isAuthorized: true,
        livenessPending: false,
        confidence: heldSim / 100,
        similarityPct: heldSim,
        person: liveHeld.person,
        normBox: (primaryMatch && primaryMatch.normBox) ? primaryMatch.normBox : liveHeld.normBox,
        distVal: liveHeld.distVal,
        distanceText: liveHeld.distVal ? `Dist: ${liveHeld.distVal} (Liveness OK | DB ${cachedCount}/${this.gallery.length})` : `Verified`,
        useVideoCrop: true
      };
    }

    const lockedMatch = (this.isCustomVideo && this.confirmedClipMatch && this.confirmedClipMatch.targetKey === this.selectedMatchTarget)
      ? this.confirmedClipMatch
      : null;

    if (lockedMatch && (!primaryMatch || !primaryMatch.isAuthorized)) {
      const lockedSim = lockedMatch.similarityPct ?? this.neuralEngine.computeSimilarityPercent(lockedMatch.distance);
      primaryMatch = {
        isAuthorized: true,
        confidence: lockedSim / 100,
        similarityPct: lockedSim,
        person: lockedMatch.person,
        normBox: null,
        distVal: lockedMatch.distance.toFixed(3),
        snapshotCanvas: lockedMatch.snapshotCanvas,
        distanceText: lockedMatch.distanceText,
        useVideoCrop: true
      };
    }

    if (!primaryMatch) {
      primaryMatch = {
        isAuthorized: false,
        livenessPending: false,
        confidence: 0.0,
        similarityPct: 0,
        person: selectedTargetPerson,
        normBox: null,
        distVal: null,
        distanceText: `Scanning (DB Faces Ready: ${cachedCount}/${this.gallery.length})`,
        useVideoCrop: true
      };
    }

    const primarySimPct = Number.isFinite(primaryMatch.similarityPct) ? primaryMatch.similarityPct : 0;

    if (this.isLiveCamera) {
      this.updateLiveAlertTracking({
        isAuthorized: primaryMatch.isAuthorized,
        livenessPending: primaryMatch.livenessPending,
        person: primaryMatch.person,
        selectedTargetPerson,
        simPct: primarySimPct,
        activeFaceCount: activeDetections.length
      });
    }

    if (modeOpts.isLiveTab) {
      this.syncLiveLivenessPill();
      this.updateLiveCameraInspector({
        isAuthorized: primaryMatch.isAuthorized,
        livenessPending: primaryMatch.livenessPending,
        similarityPct: primarySimPct,
        person: primaryMatch.person,
        normBox: primaryMatch.normBox,
        distVal: primaryMatch.distVal,
        cachedCount
      });

      const liveTrackEl = document.getElementById("live-tracklet-counter");
      if (liveTrackEl) liveTrackEl.innerText = `TRACKLETS: ${activeDetections.length}`;

      const liveHudEl = document.getElementById("live-hud-label");
      if (liveHudEl) {
        if (!this.neuralEngine.isReady) {
          liveHudEl.className = "live-hud-status";
          liveHudEl.innerText = this.neuralEngine.lastError || "LOADING ARCFACE 512-D MODEL...";
        } else if (primaryMatch.isAuthorized && primaryMatch.person) {
          const p = primaryMatch.person;
          liveHudEl.className = "live-hud-status found";
          liveHudEl.innerText = `TARGET FOUND: ${p.name} (${p.badge}) | ${primarySimPct}% SIMILARITY | LIVENESS OK`;
        } else if (primaryMatch.livenessPending && primaryMatch.person) {
          const p = primaryMatch.person;
          liveHudEl.className = "live-hud-status pending";
          liveHudEl.innerText = `VERIFYING LIVENESS: ${p.name} (${primarySimPct}%) — BLINK OR MOVE HEAD`;
        } else if (activeDetections.length > 0) {
          liveHudEl.className = "live-hud-status";
          liveHudEl.innerText = `NOT FOUND: ${selectedTargetPerson ? selectedTargetPerson.name : "UNREGISTERED"} | ${primarySimPct}% SIMILARITY | NOT TARGET`;
        } else {
          liveHudEl.className = "live-hud-status";
          liveHudEl.innerText = `NOT FOUND: ${selectedTargetPerson ? selectedTargetPerson.name : "NO FACE"} | 0% SIMILARITY | ${modeOpts.emptyPrompt}`;
        }
      }
    } else {
      this.updateIdentityInspector(primaryMatch);
      document.getElementById("active-tracklet-counter").innerText = `TRACKLETS: ${activeDetections.length}`;

      const hudElem = document.getElementById("hud-detection-label");
      if (hudElem) {
        if (!this.neuralEngine.isReady) {
          hudElem.className = "hud-bottom-left";
          hudElem.innerText = this.neuralEngine.lastError || "LOADING ARCFACE 512-D MODEL...";
        } else if (matchedInFrame.size > 1) {
          const foundSummary = [...matchedInFrame.values()]
            .map(m => `${m.person.name} (${m.simPct}%)`)
            .join(", ");
          hudElem.className = "hud-bottom-left status-found";
          hudElem.innerText = `TARGET FOUND: ${foundSummary} | ACCESS GRANTED`;
        } else if (primaryMatch.isAuthorized && primaryMatch.person) {
          const p = primaryMatch.person;
          hudElem.className = "hud-bottom-left status-found";
          hudElem.innerText = lockedMatch && (!activeDetections.length || primaryMatch.snapshotCanvas)
            ? `TARGET FOUND: ${p.name} (${p.badge}) | ${primarySimPct}% SIMILARITY | CONFIRMED @ ${lockedMatch.timestamp.toFixed(1)}s`
            : `TARGET FOUND: ${p.name} (${p.badge}) | ${primarySimPct}% SIMILARITY | ACCESS GRANTED`;
        } else if (activeDetections.length > 0) {
          hudElem.className = "hud-bottom-left status-notfound";
          hudElem.innerText = `NOT FOUND: ${isMultiTarget ? `${selectedIds.length} SELECTED TARGETS` : (selectedTargetPerson ? selectedTargetPerson.name : "UNREGISTERED")} | ${primarySimPct}% SIMILARITY | NOT TARGET`;
        } else {
          hudElem.className = "hud-bottom-left status-notfound";
          hudElem.innerText = `NOT FOUND: ${isMultiTarget ? `${selectedIds.length} SELECTED TARGETS` : (selectedTargetPerson ? selectedTargetPerson.name : "NO FACE")} | 0% SIMILARITY | ${modeOpts.emptyPrompt}`;
        }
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

    const liveTabEl = document.getElementById("tab-live-camera");
    const onLiveTab = !!(liveTabEl && liveTabEl.classList.contains("active"));

    // --- CASE C: LIVE LAPTOP CAMERA (WEBCAM INPUT) ---
    if (this.isLiveCamera && this.videoElem.readyState >= 2) {
      const targetCvs = (onLiveTab && this.liveCanvas) ? this.liveCanvas : this.canvas;
      const targetCtx = (onLiveTab && this.liveCtx) ? this.liveCtx : this.ctx;
      const hasTarget = !!(this.selectedMatchTarget && this.selectedMatchTarget !== "auto");

      if (!hasTarget) {
        const vw = this.videoElem.videoWidth || 640;
        const vh = this.videoElem.videoHeight || 480;
        const scale = Math.min(targetCvs.width / vw, targetCvs.height / vh);
        const drawW = vw * scale;
        const drawH = vh * scale;
        const drawX = (targetCvs.width - drawW) / 2;
        const drawY = (targetCvs.height - drawH) / 2;
        targetCtx.fillStyle = "#0a0e17";
        targetCtx.fillRect(0, 0, targetCvs.width, targetCvs.height);
        targetCtx.drawImage(this.videoElem, drawX, drawY, drawW, drawH);

        const cachedCount = this.gallery.filter(p => this.neuralEngine.getCachedDescriptor(p)).length;
        if (onLiveTab) {
          this.updateLiveCameraInspector({
            isAuthorized: false,
            person: null,
            normBox: null,
            distVal: null,
            cachedCount
          });
          const liveTrackEl = document.getElementById("live-tracklet-counter");
          if (liveTrackEl) liveTrackEl.innerText = "TRACKLETS: 0";
          const liveHudEl = document.getElementById("live-hud-label");
          if (liveHudEl) {
            liveHudEl.className = "live-hud-status";
            liveHudEl.innerText = "STANDBY: SELECT A TARGET ABOVE TO VERIFY";
          }
        } else {
          document.getElementById("active-tracklet-counter").innerText = "TRACKLETS: 0";
          const hudElem = document.getElementById("hud-detection-label");
          if (hudElem) {
            hudElem.className = "hud-bottom-left";
            hudElem.innerText = "STANDBY: SELECT A TARGET ABOVE TO VERIFY";
          }
          this.updateIdentityInspector({
            isAuthorized: false,
            person: null,
            normBox: null,
            distanceText: "Select a target to verify",
            useVideoCrop: true
          });
        }
        return;
      }

      this.renderNeuralTrackedVideo(this.liveCameraDetections, this.lastCameraDetectionTime, {
        holdMs: 1200,
        sourceWord: "CAMERA",
        emptyPrompt: "SHOW VIDEO/FACE TO CAMERA",
        matchThreshold: this.neuralEngine.LIVE_CAMERA_THRESHOLD,
        minMatchScore: 0.32,
        targetCanvas: targetCvs,
        targetCtx: targetCtx,
        isLiveTab: onLiveTab
      });
      return;
    }

    if (onLiveTab && this.liveCanvas && this.liveCtx) {
      this.liveCtx.fillStyle = "#0a0e17";
      this.liveCtx.fillRect(0, 0, this.liveCanvas.width, this.liveCanvas.height);
      return;
    }

    // --- CASE A: USER INSERTED CUSTOM VIDEO CLIP ---
    if (this.isCustomVideo && this.videoElem.readyState >= 2) {
      const hasTarget = !!(this.selectedMatchTarget && this.selectedMatchTarget !== "auto" && this.selectedMatchTarget !== "unknown");
      if (!hasTarget) {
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

        document.getElementById("active-tracklet-counter").innerText = "TRACKLETS: 0";
        const hudElem = document.getElementById("hud-detection-label");
        if (hudElem) {
          hudElem.className = "hud-bottom-left";
          hudElem.innerText = "VIDEO READY: SELECT A TARGET ABOVE TO START";
        }
        this.updateIdentityInspector({
          isAuthorized: false,
          person: null,
          normBox: null,
          distanceText: "Choose Target to start",
          useVideoCrop: true
        });
        return;
      }

      this.renderNeuralTrackedVideo(this.customVideoDetections, this.lastCustomVideoDetectionTime, {
        holdMs: (this.isPlaying && !this.videoElem.ended) ? 2000 : Infinity,
        sourceWord: "VIDEO",
        emptyPrompt: "NO TARGET FACE DETECTED",
        matchThreshold: this.neuralEngine.MATCH_THRESHOLD,
        minMatchScore: 0.46
      });
      return;
    }

    // --- CASE B: STANDBY UNTIL TARGET SELECTED & VIDEO UPLOADED ---
    const cam = CAMERAS[this.currentCamId];
    ctx.fillStyle = "#0a0e17";
    ctx.fillRect(0, 0, width, height);
    this.drawCCTVSurveillanceRoom(ctx, width, height, cam.lighting);

    let targetPerson = null;
    if (this.selectedMatchTarget && this.selectedMatchTarget !== "auto" && this.selectedMatchTarget !== "unknown") {
      targetPerson = this.getSearchGallery().find(p => p.id === this.selectedMatchTarget) || null;
    }

    document.getElementById("active-tracklet-counter").innerText = "TRACKLETS: 0";
    const hudElem = document.getElementById("hud-detection-label");
    if (hudElem) {
      hudElem.className = "hud-bottom-left";
      hudElem.innerText = targetPerson
        ? `STANDBY: INSERT VIDEO CLIP TO VERIFY ${targetPerson.name.toUpperCase()}`
        : "STANDBY: SELECT A TARGET & INSERT VIDEO CLIP";
    }

    this.updateIdentityInspector({
      isAuthorized: false,
      person: targetPerson,
      normBox: null,
      distanceText: targetPerson ? "Ready — Insert video clip" : "Waiting for target & video",
      useVideoCrop: true
    });

    // Subtle CCTV Scanlines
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

  // Export does not need the Search button: if the current video and people have not been searched yet, search first
  async ensureSearchedForExport() {
    const h = this.histSearch;
    if (h.status === "running" || h.status === "paused") {
      this.setHistStatusPill("Wait for the search to finish, then export", "error");
      return false;
    }
    const ids = this.getSearchTargetIds();
    const targets = h.targets || [];
    const alreadySearched = h.status === "completed" && h.clips === this.uploadedClips
      && ids.length === targets.length && ids.every(id => targets.some(t => t.id === id));
    if (alreadySearched) return true;
    await this.startHistoricalSearch(); // also explains what is missing (no video or no person)
    return this.histSearch.status === "completed";
  }

  // PDF report of the latest search: each person, the times they appeared and their face pictures
  async exportSearchPDF() {
    if (!(await this.ensureSearchedForExport())) return;
    const { status, searchedAt } = this.histSearch;
    const targets = this.histSearch.targets || [];
    if (status === "running" || status === "paused") {
      this.setHistStatusPill("Wait for the search to finish, then export", "error");
      return;
    }
    const results = (this.histSearch.results || []).filter(r => r.clipIndex >= 0 && targets.some(t => t.id === r.personId));

    const pad = v => String(v).padStart(2, "0");
    const d = searchedAt;
    const clips = this.histSearch.clips;
    const data = {
      date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
      videos: clips.map(c => c.name),
      disclaimer: "Matches are suggestions. Please check them in the video.",
      people: targets.map(t => {
        const person = this.gallery.find(p => p.id === t.id) || {};
        return {
          name: t.name,
          dept: person.dept,
          badge: person.badge,
          clearance: person.clearance,
          photo: person.photo,
          videos: clips.map((clip, i) => ({
            name: clip.name,
            unreadable: !!clip.unreadable,
            windows: results
              .filter(r => r.clipIndex === i && r.personId === t.id)
              .sort((a, b) => a.startTime - b.startTime)
              .map(r => ({
                start: this.formatHitTime(r.startTime, r.startTime >= 3600),
                end: this.formatHitTime(r.endTime, r.endTime >= 3600),
                best: this.formatHitTime(r.bestTime, r.bestTime >= 3600),
                pct: r.bestSimilarity,
                result: r.bestSimilarity >= 65 ? "Strong" : "Possible",
                thumb: r.thumbnail
              }))
          }))
        };
      })
    };

    try {
      const { buildSearchReport } = await import("./pdfReport");
      const blob = await buildSearchReport(data);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `CCTV_Report_${targets.map(t => t.name).join("_").replace(/[^a-z0-9]+/gi, "_")}_${Date.now()}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error("PDF report failed:", err);
      this.setHistStatusPill("Could not create the PDF report", "error");
    }
  }

  // CSV of the latest search only: one row per matching moment
  async exportSearchCSV() {
    if (!(await this.ensureSearchedForExport())) return;
    const { status, searchedAt } = this.histSearch;
    const targets = this.histSearch.targets || [];
    if (status === "running" || status === "paused") {
      this.setHistStatusPill("Wait for the search to finish, then export", "error");
      return;
    }
    const windows = (this.histSearch.results || []).filter(r => r.clipIndex >= 0 && targets.some(t => t.id === r.personId));

    const pad = v => String(v).padStart(2, "0");
    const d = searchedAt;
    // Short date so it fits the column without showing ########
    const month = d.toLocaleString("en-GB", { month: "short" }).slice(0, 3);
    const date = `${pad(d.getDate())}-${month}-${pad(d.getFullYear() % 100)}`;
    const cell = v => {
      let text = String(v);
      if (/^[=+\-@]/.test(text)) text = `'${text}`; // stop Excel running it as a formula
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = [["Search date", "Target", "Video", "Person matched",
      "Time in video", "Match %", "Result", "Best match"]];
    windows.forEach(r => {
      r.hits.forEach(h => {
        rows.push([date, r.personName, r.clipName, r.personName,
          this.formatHitTime(h.t, h.t >= 3600), h.sim,
          h.sim >= 65 ? "Strong" : "Possible", // same 65% cut-off as the result cards
          h.t === r.bestTime ? "Yes" : "No"]);
      });
    });

    // One row for each video where the person did not appear
    if (status === "completed") {
      this.histSearch.clips.forEach((clip, i) => {
        targets.forEach(t => {
          if (windows.some(r => r.clipIndex === i && r.personId === t.id)) return;
          const note = clip.unreadable ? "Could not read video" : t.usable === false ? "No usable photo" : "Not found";
          rows.push([date, t.name, clip.name, note, "", "", "", "No"]);
        });
      });
    }

    const csv = "\uFEFF" + rows.map(row => row.map(cell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CCTV_Search_${targets.map(t => t.name).join("_").replace(/[^a-z0-9]+/gi, "_")}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

// Initialize on DOM load
export function mountVisionSearchApp() {
  if (typeof window === "undefined") return null;
  if (window.__cctvAppMounted && window.app) return window.app;
  window.__cctvAppMounted = true;
  window.app = new CCTVVisionSearchApp();
  return window.app;
}
