import { createServerFn } from "@tanstack/react-start";
import { initDatabase } from "~/lib/init-db";

/**
 * Initialize the database schema and seed data.
 * Safe to call multiple times — idempotent (IF NOT EXISTS).
 */
export const initializeDatabase = createServerFn({ method: "POST" }).handler(
  async () => {
    try {
      await initDatabase();
      return new Response(
        JSON.stringify({ success: true, message: "Database initialized" }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return new Response(
        JSON.stringify({ success: false, error: message }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      );
    }
  },
);
