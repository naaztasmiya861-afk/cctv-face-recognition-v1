const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";
const AI_API_KEY = process.env.AI_API_KEY || "";

export async function callAiService(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (AI_API_KEY) headers.set("X-API-Key", AI_API_KEY);
  return fetch(`${AI_SERVICE_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });
}
