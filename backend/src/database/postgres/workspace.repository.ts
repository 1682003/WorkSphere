import { pool } from "./pool.js";
import { withTransaction } from "./transaction.js";

export async function createOrganization(
  name: string,
  slug: string,
  ownerUserId: number
) {
  return withTransaction(async (client) => {
    const organization = await client.query(
      `INSERT INTO organizations (name, slug)
       VALUES ($1, $2)
       RETURNING *`,
      [name, slug]
    );

    const organizationId = organization.rows[0].id;

    await client.query(
      `INSERT INTO organization_memberships
       (organization_id, user_id, role)
       VALUES ($1, $2, 'organization_owner')`,
      [organizationId, ownerUserId]
    );

    await client.query(
      `INSERT INTO audit_events
       (organization_id, actor_id, event_key, event_type,
        entity_type, entity_id)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        organizationId,
        ownerUserId,
        `organization-created-${organizationId}`,
        "organization.created",
        "organization",
        organizationId,
      ]
    );

    return organization.rows[0];
  });
}

export async function createProject(
  organizationId: number,
  createdBy: number,
  name: string,
  description: string
) {
  const result = await pool.query(
    `INSERT INTO projects
     (organization_id, created_by, name, description)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [organizationId, createdBy, name, description]
  );

  return result.rows[0];
}

export async function getProjects(organizationId: number) {
  const result = await pool.query(
    `SELECT *
     FROM projects
     WHERE organization_id = $1
     ORDER BY created_at DESC`,
    [organizationId]
  );

  return result.rows;
}

export async function createTask(
  organizationId: number,
  projectId: number,
  title: string,
  assignedTo?: number
) {
  const result = await pool.query(
    `INSERT INTO tasks
     (organization_id, project_id, title, assigned_to)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [organizationId, projectId, title, assignedTo ?? null]
  );

  return result.rows[0];
}

export async function createComment(
  organizationId: number,
  taskId: number,
  authorId: number,
  content: string
) {
  const result = await pool.query(
    `INSERT INTO comments
     (organization_id, task_id, author_id, content)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [organizationId, taskId, authorId, content]
  );

  return result.rows[0];
}

export async function recordAuditEvent(
  organizationId: number,
  actorId: number,
  eventKey: string,
  eventType: string,
  entityType: string,
  entityId: number
) {
  const result = await pool.query(
    `INSERT INTO audit_events
     (organization_id, actor_id, event_key, event_type,
      entity_type, entity_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (organization_id, event_key) DO NOTHING
     RETURNING *`,
    [
      organizationId,
      actorId,
      eventKey,
      eventType,
      entityType,
      entityId,
    ]
  );

  return result.rows[0] ?? null;
}