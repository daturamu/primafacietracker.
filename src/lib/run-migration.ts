import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sql } from "~/db";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Run database migrations on startup.
 * Reads schema.sql and applies any changes idempotently (uses IF NOT EXISTS).
 * Safe to call on every server start.
 */
export async function runMigrations(): Promise<void> {
  const schemaPath = join(__dirname, "schema.sql");
  const schema = readFileSync(schemaPath, "utf-8");

  // Split by semicolons and filter empty statements/comments
  const statements = schema
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"));

  const db = sql();
  let successCount = 0;
  let failCount = 0;

  for (const stmt of statements) {
    // Skip pure comment lines
    const lines = stmt.split("\n").filter((l) => !l.trim().startsWith("--"));
    if (lines.length === 0) continue;
    const cleanStmt = lines.join("\n").trim();
    if (!cleanStmt) continue;

    try {
      await db.query(cleanStmt + ";");
      successCount++;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      // Silently skip "already exists" — DDL is idempotent
      if (!message.toLowerCase().includes("already exists")) {
        console.warn(`[migration] Warning: ${message}`);
      }
      failCount++;
    }
  }

  console.log(
    `[migration] Schema migrations complete. ${successCount} OK, ${failCount} skipped.`,
  );
}
