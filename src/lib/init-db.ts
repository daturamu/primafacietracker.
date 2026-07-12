import { runMigrations } from "./run-migration";
import { seedDatabase } from "./seed";

let initialized = false;

/**
 * Initialize the database: run migrations and seed data.
 * Safe to call multiple times — only runs once.
 */
export async function initDatabase(): Promise<void> {
  if (initialized) return;
  initialized = true;

  console.log("[db] Initializing database...");
  await runMigrations();
  await seedDatabase();
  console.log("[db] Database initialization complete.");
}
