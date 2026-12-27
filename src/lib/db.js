import fs from "fs";
import path from "path";
import pg from "pg";
import { getConnectionString } from "@netlify/database";
import { hashPassword } from "./auth.js";

const { Pool } = pg;
const GALLERY_FILE = path.join(process.cwd(), "database", "gallery.json");
let pool;
let initPromise;

function resolveConnectionString() {
  const envUrl = (process.env.DATABASE_URL || "").trim();
  const isLocalhostUrl = /^postgres(ql)?:\/\/[^/]*@(localhost|127\.0\.0\.1)(:|\/|$)/i.test(envUrl);
  const isNetlify = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);

  if (envUrl && !(isNetlify && isLocalhostUrl)) return envUrl;
  if (process.env.NETLIFY_DB_URL) return process.env.NETLIFY_DB_URL;
  try {
    const netlifyUrl = getConnectionString();
    if (netlifyUrl) return netlifyUrl;
  } catch {}
  return envUrl && !isNetlify ? envUrl : "";
}

function getPool() {
  const connectionString = resolveConnectionString();
  if (!connectionString) throw new Error("DATABASE_URL is not configured. Add it to .env.local and start PostgreSQL.");
  if (!pool) pool = new Pool({ connectionString, max: 10, connectionTimeoutMillis: 5000 });
  return pool;
}

export async function getDb() {
  const db = getPool();
  if (!initPromise) initPromise = initializeDatabase(db).catch((error) => { initPromise = null; throw error; });
  await initPromise;
  return db;
}

async function initializeDatabase(db) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS personnel (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, badge TEXT, dept TEXT, clearance TEXT,
      color TEXT, initials TEXT, photo TEXT, vector JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS officers (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, password_hash TEXT NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS recognition_settings (
      key TEXT PRIMARY KEY, strict REAL NOT NULL, video REAL NOT NULL, live REAL NOT NULL,
      margin REAL NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS sightings (
      id TEXT PRIMARY KEY, cam_id TEXT, cam_name TEXT, person_id TEXT, name TEXT, dept TEXT,
      confidence REAL, formatted_time TEXT, is_authorized BOOLEAN NOT NULL DEFAULT FALSE,
      created_at BIGINT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sightings_created_at_idx ON sightings (created_at DESC);
  `);

  await db.query("ALTER TABLE personnel ADD COLUMN IF NOT EXISTS extra_photos JSONB");
  await db.query(`
    CREATE TABLE IF NOT EXISTS search_alerts (
      id TEXT PRIMARY KEY, at TIMESTAMPTZ NOT NULL, badge_class TEXT, badge_text TEXT,
      title TEXT, sub TEXT, tab TEXT
    );
    CREATE INDEX IF NOT EXISTS search_alerts_at_idx ON search_alerts (at DESC);
  `);

  const people = await db.query("SELECT COUNT(*)::int AS count FROM personnel");
  if (people.rows[0].count === 0 && process.env.SKIP_LEGACY_GALLERY_IMPORT !== "1" && fs.existsSync(GALLERY_FILE)) {
    let gallery = [];
    try { gallery = JSON.parse(fs.readFileSync(GALLERY_FILE, "utf8")); } catch (e) { console.error("gallery.json import skipped:", e.message); }
    if (Array.isArray(gallery) && gallery.length) {
      const client = await db.connect();
      try {
        await client.query("BEGIN");
        for (const p of gallery) {
          if (!p?.id) continue;
          await client.query(`INSERT INTO personnel (id,name,badge,dept,clearance,color,initials,photo,vector)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb) ON CONFLICT (id) DO NOTHING`,
            [String(p.id), p.name || "Unknown", p.badge || p.id, p.dept || "", p.clearance || "Level 1",
              p.color || "#3b82f6", p.initials || "", p.photo || "", JSON.stringify(Array.isArray(p.vector) ? p.vector : [])]);
        }
        await client.query("COMMIT");
      } catch (e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
    }
  }

  const officers = await db.query("SELECT COUNT(*)::int AS count FROM officers");
  if (officers.rows[0].count === 0) {
    const passwordHash = hashPassword("Vision@2026");
    await db.query(`INSERT INTO officers (id,name,password_hash,active) VALUES
      ('OFF-10482','Officer Name',$1,TRUE),('OFF-20931','Officer Name',$1,TRUE),('OFF-30777','Officer Name',$1,FALSE)`, [passwordHash]);
  }
  await db.query(`INSERT INTO recognition_settings (key,strict,video,live,margin)
    VALUES ('default',0.46,0.52,0.58,0.06) ON CONFLICT (key) DO NOTHING`);
}

export async function listPersonnel() {
  const { rows } = await (await getDb()).query("SELECT * FROM personnel ORDER BY created_at,id");
  return rows.map(r => ({ id:r.id,name:r.name,badge:r.badge,dept:r.dept,clearance:r.clearance,color:r.color,
    initials:r.initials,photo:r.photo,vector:Array.isArray(r.vector)?r.vector:[],
    extraPhotos:Array.isArray(r.extra_photos)?r.extra_photos:[] }));
}

export async function upsertPersonnel(input) {
  const client = await (await getDb()).connect();
  const extra = p => Array.isArray(p.extraPhotos) ? JSON.stringify(p.extraPhotos) : null;
  const sql = `INSERT INTO personnel (id,name,badge,dept,clearance,color,initials,photo,vector,extra_photos)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb) ON CONFLICT (id) DO UPDATE SET
    name=EXCLUDED.name,badge=EXCLUDED.badge,dept=EXCLUDED.dept,clearance=EXCLUDED.clearance,
    color=EXCLUDED.color,initials=EXCLUDED.initials,photo=EXCLUDED.photo,vector=EXCLUDED.vector,
    extra_photos=COALESCE(EXCLUDED.extra_photos,personnel.extra_photos)`;
  try {
    await client.query("BEGIN");
    if (Array.isArray(input)) {
      await client.query("DELETE FROM personnel");
      for (const p of input) if (p?.id) await client.query(sql, [String(p.id),p.name||"Unknown",p.badge||p.id,
        p.dept||"",p.clearance||"Level 1",p.color||"#3b82f6",p.initials||"",p.photo||"",
        JSON.stringify(Array.isArray(p.vector)?p.vector:[]),extra(p)]);
    } else if (input?.id) {
      const p=input;
      await client.query(sql,[String(p.id),p.name||"Unknown",p.badge||p.id,p.dept||"",p.clearance||"Level 1",
        p.color||"#3b82f6",p.initials||"",p.photo||"",JSON.stringify(Array.isArray(p.vector)?p.vector:[]),extra(p)]);
    }
    await client.query("COMMIT");
  } catch(e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
  return (await listPersonnel()).length;
}
export async function deletePersonnelById(id) {
  await (await getDb()).query("DELETE FROM personnel WHERE id=$1",[id]);
  return (await listPersonnel()).length;
}
export async function clearPersonnel() { await (await getDb()).query("DELETE FROM personnel"); }
export async function listOfficersPublic() {
  const {rows}=await (await getDb()).query("SELECT id,name,active FROM officers ORDER BY created_at,id");
  return rows.map(r=>({id:r.id,name:r.name,active:r.active}));
}
export async function findOfficerWithHash(id) {
  const {rows}=await (await getDb()).query("SELECT id,name,password_hash,active FROM officers WHERE UPPER(id)=UPPER($1) LIMIT 1",[String(id||"").trim()]);
  const r=rows[0]; return r?{id:r.id,name:r.name,password_hash:r.password_hash,active:r.active}:null;
}
export async function countActiveOfficers() {
  const {rows}=await (await getDb()).query("SELECT COUNT(*)::int AS count FROM officers WHERE active=TRUE"); return rows[0].count;
}
export async function upsertOfficer(id,name,passwordHash) {
  await (await getDb()).query(`INSERT INTO officers (id,name,password_hash,active) VALUES ($1,$2,$3,TRUE)
    ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name,password_hash=EXCLUDED.password_hash,active=TRUE`,[id,name,passwordHash]);
}
export async function setOfficerActive(id,active) { await (await getDb()).query("UPDATE officers SET active=$1 WHERE id=$2",[active,id]); }
export async function getRecognitionSettings() {
  const {rows}=await (await getDb()).query("SELECT strict,video,live,margin FROM recognition_settings WHERE key='default'");
  return rows[0]||{strict:0.46,video:0.52,live:0.58,margin:0.06};
}
export async function saveRecognitionSettings(c) {
  await (await getDb()).query(`INSERT INTO recognition_settings (key,strict,video,live,margin,updated_at)
    VALUES ('default',$1,$2,$3,$4,NOW()) ON CONFLICT (key) DO UPDATE SET strict=EXCLUDED.strict,
    video=EXCLUDED.video,live=EXCLUDED.live,margin=EXCLUDED.margin,updated_at=NOW()`,[+c.strict,+c.video,+c.live,+c.margin]);
  return getRecognitionSettings();
}
// Recent alerts from finished searches: kept in the database so they survive reloads
export async function listSearchAlerts() {
  const {rows}=await (await getDb()).query("SELECT * FROM search_alerts ORDER BY at DESC LIMIT 100");
  return rows.map(r=>({id:r.id,at:new Date(r.at).toISOString(),badgeClass:r.badge_class,badgeText:r.badge_text,
    title:r.title,sub:r.sub,tab:r.tab}));
}
export async function addSearchAlerts(items) {
  const db=await getDb();
  let added=0;
  for(const a of items.slice(0,100)) {
    if(!a?.id||!a?.title||isNaN(new Date(a.at))) continue;
    const res=await db.query(`INSERT INTO search_alerts (id,at,badge_class,badge_text,title,sub,tab)
      VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (id) DO NOTHING`,
      [String(a.id),new Date(a.at),a.badgeClass||"",a.badgeText||"",a.title,a.sub||"",a.tab||"tab-investigation"]);
    added+=res.rowCount;
  }
  await db.query("DELETE FROM search_alerts WHERE id NOT IN (SELECT id FROM search_alerts ORDER BY at DESC LIMIT 200)");
  return added;
}
export async function deleteSearchAlerts(ids) {
  const clean = Array.isArray(ids) ? ids.map(id => String(id)).filter(Boolean) : [];
  if (!clean.length) return 0;
  const res = await (await getDb()).query("DELETE FROM search_alerts WHERE id = ANY($1::text[])", [clean]);
  return res.rowCount;
}
export async function listSightings() {
  const {rows}=await (await getDb()).query("SELECT * FROM sightings ORDER BY created_at DESC LIMIT 500");
  return rows.map(r=>({id:r.id,camId:r.cam_id,camName:r.cam_name,personId:r.person_id,name:r.name,dept:r.dept,
    confidence:r.confidence,formattedTime:r.formatted_time,isAuthorized:r.is_authorized}));
}
export async function saveSightingOrArray(input) {
  const client=await (await getDb()).connect();
  const sql=`INSERT INTO sightings (id,cam_id,cam_name,person_id,name,dept,confidence,formatted_time,is_authorized,created_at)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO UPDATE SET cam_id=EXCLUDED.cam_id,
    cam_name=EXCLUDED.cam_name,person_id=EXCLUDED.person_id,name=EXCLUDED.name,dept=EXCLUDED.dept,
    confidence=EXCLUDED.confidence,formatted_time=EXCLUDED.formatted_time,is_authorized=EXCLUDED.is_authorized,created_at=EXCLUDED.created_at`;
  try {
    await client.query("BEGIN");
    if(Array.isArray(input)) {
      await client.query("DELETE FROM sightings"); let ts=Date.now();
      for(const s of input.slice(0,500)) if(s?.id) await client.query(sql,[String(s.id),s.camId||"",s.camName||"",s.personId||"",s.name||"",s.dept||"",Number(s.confidence||0),s.formattedTime||"",Boolean(s.isAuthorized),ts--]);
    } else if(input?.id) {
      await client.query(sql,[String(input.id),input.camId||"",input.camName||"",input.personId||"",input.name||"",input.dept||"",Number(input.confidence||0),input.formattedTime||"",Boolean(input.isAuthorized),Date.now()]);
      await client.query("DELETE FROM sightings WHERE id NOT IN (SELECT id FROM sightings ORDER BY created_at DESC LIMIT 500)");
    }
    await client.query("COMMIT");
  } catch(e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
  return (await listSightings()).length;
}
