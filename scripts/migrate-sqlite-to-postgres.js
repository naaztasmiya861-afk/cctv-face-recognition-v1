import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { getDb } from "../src/lib/db.js";

const require = createRequire(import.meta.url);
const sqliteFile = path.join(process.cwd(), "database", "vision_search.db");
if (!fs.existsSync(sqliteFile)) {
  console.error(`SQLite file not found: ${sqliteFile}`);
  console.error("No SQLite records were migrated. Keep your original project backup.");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Configure .env.local first.");
  process.exit(1);
}

let DatabaseSync;
try { ({ DatabaseSync } = require("node:sqlite")); }
catch {
  console.error("This migration script requires Node.js 22 or newer (node:sqlite).");
  process.exit(1);
}

const source = new DatabaseSync(sqliteFile, { readOnly: true });
try {
  process.env.SKIP_LEGACY_GALLERY_IMPORT = "1";
  const target = await getDb();
  const client = await target.connect();
  try {
    await client.query("BEGIN");
    const people = source.prepare("SELECT * FROM personnel").all();
    for (const p of people) {
      await client.query(`INSERT INTO personnel (id,name,badge,dept,clearance,color,initials,photo,vector)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb) ON CONFLICT (id) DO UPDATE SET
        name=EXCLUDED.name,badge=EXCLUDED.badge,dept=EXCLUDED.dept,clearance=EXCLUDED.clearance,
        color=EXCLUDED.color,initials=EXCLUDED.initials,photo=EXCLUDED.photo,vector=EXCLUDED.vector`,
        [p.id,p.name,p.badge,p.dept,p.clearance,p.color,p.initials,p.photo,
          JSON.stringify(p.vector ? JSON.parse(p.vector) : [])]);
    }
    const officers = source.prepare("SELECT * FROM officers").all();
    for (const o of officers) {
      await client.query(`INSERT INTO officers (id,name,password_hash,active)
        VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO NOTHING`, [o.id,o.name,o.password_hash,Boolean(o.active)]);
    }
    const settings = source.prepare("SELECT * FROM recognition_settings").all();
    for (const s of settings) {
      await client.query(`INSERT INTO recognition_settings (key,strict,video,live,margin)
        VALUES ($1,$2,$3,$4,$5) ON CONFLICT (key) DO NOTHING`, [s.key,s.strict,s.video,s.live,s.margin]);
    }
    const sightings = source.prepare("SELECT * FROM sightings").all();
    for (const s of sightings) {
      await client.query(`INSERT INTO sightings (id,cam_id,cam_name,person_id,name,dept,confidence,formatted_time,is_authorized,created_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
        [s.id,s.cam_id,s.cam_name,s.person_id,s.name,s.dept,s.confidence,s.formatted_time,Boolean(s.is_authorized),s.created_at]);
    }
    await client.query("COMMIT");
    console.log(`Migrated (or safely skipped existing) ${people.length} personnel, ${officers.length} officers, ${settings.length} settings rows and ${sightings.length} sightings.`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
} catch (error) {
  console.error("SQLite migration failed:", error.message);
  process.exitCode = 1;
} finally {
  source.close();
}
