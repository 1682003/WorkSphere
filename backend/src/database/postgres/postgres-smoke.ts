import dotenv from "dotenv";
import assert from "node:assert/strict";

dotenv.config();

const testUrl = process.env.DATABASE_TEST_URL;

if (!testUrl) {
  throw new Error("DATABASE_TEST_URL is not configured.");
}

process.env.DATABASE_URL = testUrl;

const { pool } = await import("./pool.js");

async function runTests() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const user = await client.query(
      `INSERT INTO users (email, name)
       VALUES ($1, $2)
       RETURNING id`,
      [`test-${Date.now()}@example.com`, "Test User"]
    );

    const userId = user.rows[0].id;

    const organization = await client.query(
      `INSERT INTO organizations (name, slug)
       VALUES ($1, $2)
       RETURNING id`,
      ["Test Organization", `test-org-${Date.now()}`]
    );

    const organizationId = organization.rows[0].id;

    await client.query(
      `INSERT INTO organization_memberships
       (organization_id, user_id, role)
       VALUES ($1, $2, $3)`,
      [organizationId, userId, "organization_owner"]
    );

    console.log("PASS: User and organization created");

    const project = await client.query(
      `INSERT INTO projects
       (organization_id, name, created_by)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [organizationId, "Test Project", userId]
    );

    const projectId = project.rows[0].id;

    console.log("PASS: Project created");

    const task = await client.query(
      `INSERT INTO tasks
       (organization_id, project_id, title)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [organizationId, projectId, "Test Task"]
    );

    const taskId = task.rows[0].id;

    console.log("PASS: Task created");

    await client.query("SAVEPOINT tenant_test");

await assert.rejects(
  client.query(
    `INSERT INTO tasks
     (organization_id, project_id, title)
     VALUES ($1, $2, $3)`,
    [organizationId + 9999, projectId, "Invalid Tenant Task"]
  )
);

await client.query("ROLLBACK TO SAVEPOINT tenant_test");

console.log("PASS: Cross-organization task rejected");

    await client.query("SAVEPOINT membership_test");

await assert.rejects(
  client.query(
    `INSERT INTO organization_memberships
     (organization_id, user_id, role)
     VALUES ($1, $2, $3)`,
    [organizationId, userId, "member"]
  )
);

await client.query("ROLLBACK TO SAVEPOINT membership_test");

console.log("PASS: Duplicate membership rejected");

    await client.query(
      `INSERT INTO audit_events
       (organization_id, event_key, event_type, entity_type, entity_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [organizationId, "test-event-1", "task.created", "task", taskId]
    );

    const duplicateAudit = await client.query(
      `INSERT INTO audit_events
       (organization_id, event_key, event_type, entity_type, entity_id)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (organization_id, event_key) DO NOTHING
       RETURNING id`,
      [organizationId, "test-event-1", "task.created", "task", taskId]
    );

    assert.equal(duplicateAudit.rowCount, 0);

    console.log("PASS: Duplicate audit event safely ignored");

    await client.query("ROLLBACK");

    console.log("PASS: Test transaction rolled back");
    console.log("\nAll PostgreSQL smoke tests passed.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

runTests().catch((error) => {
  console.error("PostgreSQL tests failed:", error.message);
  process.exitCode = 1;
});