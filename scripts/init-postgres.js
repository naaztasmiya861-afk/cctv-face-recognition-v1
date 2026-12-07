import { getDb } from "../src/lib/db.js";

try {
  await getDb();
  console.log("PostgreSQL schema is ready.");
  process.exit(0);
} catch (error) {
  console.error("Could not initialize PostgreSQL:", error.message);
  process.exit(1);
}
