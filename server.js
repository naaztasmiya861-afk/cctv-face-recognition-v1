/**
 * Zero-dependency HTTP Server & REST Database API
 * for CCTV Vision Search Prototype v1
 * Uses Node.js native http, fs, and path modules.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const BASE_DIR = __dirname;
const DB_DIR = path.join(BASE_DIR, 'database');
const GALLERY_FILE = path.join(DB_DIR, 'gallery.json');
const SIGHTINGS_FILE = path.join(DB_DIR, 'sightings.json');

// Ensure database directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.bin': 'application/octet-stream',
  '.wasm': 'application/wasm'
};

// Helper: Read JSON file safely
function readJSON(filePath, fallback = []) {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err.message);
  }
  return fallback;
}

// Helper: Write JSON file safely
function writeJSON(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err.message);
    return false;
  }
}

// Helper: Parse Request Body
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      // 50MB limit for image data URLs
      if (body.length > 50 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const urlParts = req.url.split('?');
  const reqPath = urlParts[0];

  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // --- REST API ENDPOINTS ---

  // 1. GET /api/gallery -> List all enrolled personnel
  if (req.method === 'GET' && reqPath === '/api/gallery') {
    const gallery = readJSON(GALLERY_FILE, null);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(gallery || []));
    return;
  }

  // 2. POST /api/gallery -> Save/Update entire gallery or enroll new person
  if (req.method === 'POST' && reqPath === '/api/gallery') {
    try {
      const body = await parseBody(req);
      let gallery = readJSON(GALLERY_FILE, []);

      if (Array.isArray(body)) {
        // Full array replacement
        gallery = body;
      } else if (body && body.id) {
        // Upsert single person
        const idx = gallery.findIndex(p => p.id === body.id);
        if (idx >= 0) {
          gallery[idx] = body;
        } else {
          gallery.push(body);
        }
      }

      writeJSON(GALLERY_FILE, gallery);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, count: gallery.length }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // 3. DELETE /api/gallery/:id -> Delete enrolled person
  if (req.method === 'DELETE' && reqPath.startsWith('/api/gallery/')) {
    const personId = decodeURIComponent(reqPath.replace('/api/gallery/', ''));
    let gallery = readJSON(GALLERY_FILE, []);
    gallery = gallery.filter(p => p.id !== personId);
    writeJSON(GALLERY_FILE, gallery);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, count: gallery.length }));
    return;
  }

  // 4. POST /api/reset-gallery -> Clear database and reset
  if (req.method === 'POST' && reqPath === '/api/reset-gallery') {
    if (fs.existsSync(GALLERY_FILE)) {
      fs.unlinkSync(GALLERY_FILE);
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, reset: true }));
    return;
  }

  // 5. GET /api/sightings -> Get recorded sightings
  if (req.method === 'GET' && reqPath === '/api/sightings') {
    const sightings = readJSON(SIGHTINGS_FILE, []);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(sightings));
    return;
  }

  // 6. POST /api/sightings -> Save recorded sightings
  if (req.method === 'POST' && reqPath === '/api/sightings') {
    try {
      const body = await parseBody(req);
      let sightings = readJSON(SIGHTINGS_FILE, []);
      if (Array.isArray(body)) {
        sightings = body;
      } else if (body && body.id) {
        sightings.unshift(body);
        if (sightings.length > 500) sightings = sightings.slice(0, 500);
      }
      writeJSON(SIGHTINGS_FILE, sightings);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, count: sightings.length }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // --- STATIC FILE SERVING ---
  let filePath = path.join(BASE_DIR, reqPath === '/' ? 'index.html' : reqPath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`500 Internal Server Error: ${err.code}`);
      }
    } else {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` CCTV Vision Search Prototype v1 Server & Database running!`);
  console.log(` URL: http://localhost:${PORT}`);
  console.log(` Database: ${DB_DIR}`);
  console.log(` Press Ctrl+C to stop.`);
  console.log(`=======================================================`);
});
