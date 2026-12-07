import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";

const LOCAL_DB_DIR = path.join(process.cwd(), "database");
const TMP_DB_DIR = path.join(os.tmpdir(), "vision-search-db");
export const SESSION_COOKIE_NAME = "vs_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function isDirWritable(dirPath) {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    fs.accessSync(dirPath, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function getSessionSecret() {
  const envSecret = (process.env.SESSION_SECRET || "").trim();
  if (envSecret) {
    return envSecret;
  }

  const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (!isServerless && isDirWritable(LOCAL_DB_DIR)) {
    const secretFile = path.join(LOCAL_DB_DIR, ".session_secret");
    if (fs.existsSync(secretFile)) {
      return fs.readFileSync(secretFile, "utf8").trim();
    }
    const secret = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(secretFile, secret, { encoding: "utf8", mode: 0o600 });
    return secret;
  }

  // Fallback across serverless containers when SESSION_SECRET env var is unset
  const seed = process.env.SITE_ID || process.env.URL || process.env.NETLIFY_SITE_ID || "vision-search-netlify-fallback-v1";
  try {
    isDirWritable(TMP_DB_DIR);
  } catch {}
  return crypto.createHash("sha256").update(`vs:${seed}`).digest("hex");
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, hexHash] = storedHash.split(":");
  if (!salt || !hexHash) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hexHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function createSessionToken(officerId) {
  const payload = Buffer.from(
    JSON.stringify({ officerId, exp: Date.now() + SESSION_TTL_MS }),
    "utf8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!parsed || !parsed.officerId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildSessionCookie(token, maxAgeSeconds = SESSION_TTL_MS / 1000) {
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(maxAgeSeconds)}`;
}

export function clearSessionCookie() {
  return `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}

export function getOfficerIdFromRequest(request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const pairs = cookieHeader.split(";").map((part) => part.trim());
  for (const pair of pairs) {
    if (pair.startsWith(`${SESSION_COOKIE_NAME}=`)) {
      const raw = decodeURIComponent(pair.slice(SESSION_COOKIE_NAME.length + 1));
      const verified = verifySessionToken(raw);
      return verified ? verified.officerId : null;
    }
  }
  return null;
}

export async function requireActiveOfficer(request, findOfficerWithHashFn) {
  const officerId = getOfficerIdFromRequest(request);
  if (!officerId) return null;
  const officer = await findOfficerWithHashFn(officerId);
  return officer && officer.active ? officer : null;
}
