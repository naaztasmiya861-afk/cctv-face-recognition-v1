import fs from "fs";
import os from "os";
import path from "path";
import { createRequire } from "module";
import { hashPassword } from "@/lib/auth";

const require = createRequire(import.meta.url);
const { DatabaseSync } = require("node:sqlite");

const SEED_DIR = path.join(process.cwd(), "database");

function resolveWritableDbDir() {
  const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (!isServerless) {
    try {
      if (!fs.existsSync(SEED_DIR)) {
        fs.mkdirSync(SEED_DIR, { recursive: true });
      }
      fs.accessSync(SEED_DIR, fs.constants.W_OK);
      return SEED_DIR;
    } catch {}
  }
  return path.join(os.tmpdir(), "vision-search-db");
}

const DB_DIR = resolveWritableDbDir();
export const SQLITE_FILE = path.join(DB_DIR, "vision_search.db");
export const GALLERY_FILE = path.join(SEED_DIR, "gallery.json");
export const SIGHTINGS_FILE = path.join(DB_DIR, "sightings.json");

let dbInstance = null;

function ensureDbDir() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

export function readJSON(filePath, fallback = []) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf8"));
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err.message);
  }
  return fallback;
}

export function getDb() {
  if (dbInstance) return dbInstance;
  ensureDbDir();

  const db = new DatabaseSync(SQLITE_FILE);
  try {
    db.exec("PRAGMA journal_mode = WAL;");
  } catch {}
  db.exec(`
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS personnel (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      badge TEXT,
      dept TEXT,
      clearance TEXT,
      color TEXT,
      initials TEXT,
      photo TEXT,
      vector TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS officers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS recognition_settings (
      key TEXT PRIMARY KEY,
      strict REAL NOT NULL,
      video REAL NOT NULL,
      live REAL NOT NULL,
      margin REAL NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sightings (
      id TEXT PRIMARY KEY,
      cam_id TEXT,
      cam_name TEXT,
      person_id TEXT,
      name TEXT,
      dept TEXT,
      confidence REAL,
      formatted_time TEXT,
      is_authorized INTEGER,
      created_at INTEGER NOT NULL
    );
  `);

  // One-time import from legacy gallery.json if SQLite personnel table is empty
  const personCount = db.prepare("SELECT COUNT(*) AS cnt FROM personnel").get().cnt;
  if (personCount === 0) {
    const legacyGallery = readJSON(GALLERY_FILE, []);
    if (Array.isArray(legacyGallery) && legacyGallery.length > 0) {
      const insertPerson = db.prepare(`
        INSERT OR REPLACE INTO personnel (id, name, badge, dept, clearance, color, initials, photo, vector)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const p of legacyGallery) {
        if (!p || !p.id) continue;
        insertPerson.run(
          p.id,
          p.name || "Unknown",
          p.badge || p.id,
          p.dept || "",
          p.clearance || "Level 1",
          p.color || "#3b82f6",
          p.initials || "",
          p.photo || "",
          JSON.stringify(p.vector || [])
        );
      }
    }
  }

  // Seed default officers with salted scrypt password hashes if empty
  const officerCount = db.prepare("SELECT COUNT(*) AS cnt FROM officers").get().cnt;
  if (officerCount === 0) {
    const defaultHash = hashPassword("Vision@2026");
    const insertOfficer = db.prepare(`
      INSERT INTO officers (id, name, password_hash, active)
      VALUES (?, ?, ?, ?)
    `);
    insertOfficer.run("OFF-10482", "Officer Name", defaultHash, 1);
    insertOfficer.run("OFF-20931", "Officer Name", defaultHash, 1);
    insertOfficer.run("OFF-30777", "Officer Name", defaultHash, 0);
  }

  // Seed default recognition settings if absent
  const recRow = db.prepare("SELECT key FROM recognition_settings WHERE key = 'default'").get();
  if (!recRow) {
    db.prepare(`
      INSERT INTO recognition_settings (key, strict, video, live, margin)
      VALUES ('default', 0.46, 0.52, 0.58, 0.06)
    `).run();
  }

  dbInstance = db;
  return db;
}

export function listPersonnel() {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM personnel ORDER BY rowid ASC").all();
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    badge: r.badge,
    dept: r.dept,
    clearance: r.clearance,
    color: r.color,
    initials: r.initials,
    photo: r.photo,
    vector: r.vector ? JSON.parse(r.vector) : [],
  }));
}

export function upsertPersonnel(itemOrArray) {
  const db = getDb();
  const upsert = db.prepare(`
    INSERT OR REPLACE INTO personnel (id, name, badge, dept, clearance, color, initials, photo, vector)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec("BEGIN");
  try {
    if (Array.isArray(itemOrArray)) {
      db.exec("DELETE FROM personnel");
      for (const p of itemOrArray) {
        if (!p || !p.id) continue;
        upsert.run(
          p.id,
          p.name || "Unknown",
          p.badge || p.id,
          p.dept || "",
          p.clearance || "Level 1",
          p.color || "#3b82f6",
          p.initials || "",
          p.photo || "",
          JSON.stringify(p.vector || [])
        );
      }
    } else if (itemOrArray && itemOrArray.id) {
      const p = itemOrArray;
      upsert.run(
        p.id,
        p.name || "Unknown",
        p.badge || p.id,
        p.dept || "",
        p.clearance || "Level 1",
        p.color || "#3b82f6",
        p.initials || "",
        p.photo || "",
        JSON.stringify(p.vector || [])
      );
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return listPersonnel().length;
}

export function deletePersonnelById(personId) {
  const db = getDb();
  db.prepare("DELETE FROM personnel WHERE id = ?").run(personId);
  return listPersonnel().length;
}

export function clearPersonnel() {
  const db = getDb();
  db.exec("DELETE FROM personnel");
}

export function listOfficersPublic() {
  const db = getDb();
  const rows = db.prepare("SELECT id, name, active FROM officers ORDER BY rowid ASC").all();
  return rows.map((r) => ({ id: r.id, name: r.name, active: Boolean(r.active) }));
}

export function findOfficerWithHash(id) {
  const db = getDb();
  const row = db
    .prepare("SELECT id, name, password_hash, active FROM officers WHERE UPPER(id) = UPPER(?)")
    .get(String(id || "").trim());
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    password_hash: row.password_hash,
    active: Boolean(row.active),
  };
}

export function getRecognitionSettings() {
  const db = getDb();
  const row = db.prepare("SELECT strict, video, live, margin FROM recognition_settings WHERE key = 'default'").get();
  return row || { strict: 0.46, video: 0.52, live: 0.58, margin: 0.06 };
}

export function saveRecognitionSettings(cfg) {
  const db = getDb();
  db.prepare(`
    INSERT OR REPLACE INTO recognition_settings (key, strict, video, live, margin, updated_at)
    VALUES ('default', ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `).run(Number(cfg.strict), Number(cfg.video), Number(cfg.live), Number(cfg.margin));
  return getRecognitionSettings();
}

export function listSightings() {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM sightings ORDER BY created_at DESC LIMIT 500").all();
  return rows.map((r) => ({
    id: r.id,
    camId: r.cam_id,
    camName: r.cam_name,
    personId: r.person_id,
    name: r.name,
    dept: r.dept,
    confidence: r.confidence,
    formattedTime: r.formatted_time,
    isAuthorized: Boolean(r.is_authorized),
  }));
}

export function saveSightingOrArray(body) {
  const db = getDb();
  const insert = db.prepare(`
    INSERT OR REPLACE INTO sightings (id, cam_id, cam_name, person_id, name, dept, confidence, formatted_time, is_authorized, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  db.exec("BEGIN");
  try {
    if (Array.isArray(body)) {
      db.exec("DELETE FROM sightings");
      let ts = Date.now();
      for (const s of body.slice(0, 500)) {
        if (!s || !s.id) continue;
        insert.run(
          s.id,
          s.camId || "",
          s.camName || "",
          s.personId || "",
          s.name || "",
          s.dept || "",
          Number(s.confidence || 0),
          s.formattedTime || "",
          s.isAuthorized ? 1 : 0,
          ts--
        );
      }
    } else if (body && body.id) {
      insert.run(
        body.id,
        body.camId || "",
        body.camName || "",
        body.personId || "",
        body.name || "",
        body.dept || "",
        Number(body.confidence || 0),
        body.formattedTime || "",
        body.isAuthorized ? 1 : 0,
        Date.now()
      );
      db.exec(`
        DELETE FROM sightings WHERE id NOT IN (
          SELECT id FROM sightings ORDER BY created_at DESC LIMIT 500
        )
      `);
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return listSightings().length;
}
