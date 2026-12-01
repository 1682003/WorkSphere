import { pool } from "./pool.js";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const migrationFiles = [
  "001_initial_schema.sql",
];

async function migrate() {
  const client = await pool.connect();
  let lockAcquired = false;

  try {
    await client.query(
      "SELECT pg_advisory_lock(20261201)"
    );
    lockAcquired = true;

    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(255) PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    for (const file of migrationFiles) {
      const existing = await client.query(
        "SELECT version FROM schema_migrations WHERE version = $1",
        [file]
      );

      if (existing.rowCount && existing.rowCount > 0) {
        console.log(`Already applied: ${file}`);
        continue;
      }

      const filePath = resolve(
        process.cwd(),
        "src/database/postgres/migrations",
        file
      );

      const sql = await readFile(filePath, "utf8");

      await client.query("BEGIN");

      try {
        await client.query(sql);

        await client.query(
          "INSERT INTO schema_migrations(version) VALUES($1)",
          [file]
        );

        await client.query("COMMIT");

        console.log(`Migration completed: ${file}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
  } finally {
    try {
      if (lockAcquired) {
        await client.query(
          "SELECT pg_advisory_unlock(20261201)"
        );
      }
    } finally {
      client.release();
      await pool.end();
    }
  }
}

migrate().catch((error) => {
  console.error("Database migration failed:", error.message);
  process.exitCode = 1;
});