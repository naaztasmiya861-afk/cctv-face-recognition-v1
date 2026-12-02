import fs from "fs";
import path from "path";

const DB_DIR = path.join(process.cwd(), "database");
export const GALLERY_FILE = path.join(DB_DIR, "gallery.json");
export const SIGHTINGS_FILE = path.join(DB_DIR, "sightings.json");

function ensureDbDir() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

export function readJSON(filePath, fallback = []) {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, "utf8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err.message);
  }
  return fallback;
}

export function writeJSON(filePath, data) {
  try {
    ensureDbDir();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err.message);
    return false;
  }
}
