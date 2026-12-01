import db from "../database/db.js";

export function createProject(
  organizationId: number,
  name: string,
  description: string,
  priority: string,
  createdBy: string
) {
  const result = db.prepare(`
    INSERT INTO api_projects
    (organization_id, name, description, priority, created_by)
    VALUES (?, ?, ?, ?, ?)
  `).run(organizationId, name, description, priority, createdBy);

  return getProject(Number(result.lastInsertRowid));
}

export function getProject(id: number) {
  return db.prepare(
    "SELECT * FROM api_projects WHERE id = ?"
  ).get(id);
}

export function listProjects(organizationId: number) {
  return db.prepare(`
    SELECT * FROM api_projects
    WHERE organization_id = ?
    ORDER BY id DESC
  `).all(organizationId);
}

export function updateProject(id: number, data: Record<string, unknown>) {
  const fields = Object.keys(data);

  const allowed = ["name", "description", "priority", "status"];
  const safeFields = fields.filter(field => allowed.includes(field));

  if (safeFields.length === 0) return getProject(id);

  const assignments = safeFields.map(field => `${field} = ?`).join(", ");

  db.prepare(`
    UPDATE api_projects
    SET ${assignments}, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(...safeFields.map(field => data[field]), id);

  return getProject(id);
}

export function deleteProject(id: number) {
  return db.prepare(
    "DELETE FROM api_projects WHERE id = ?"
  ).run(id);
}
