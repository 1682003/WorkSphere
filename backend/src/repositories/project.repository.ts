import db from "../database/db.js";

export interface ProjectRecord {
  id: number;
  organization_id: number;
  name: string;
  description: string;
  priority: string;
  status: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  version: number;
}

export function createProject(
  organizationId: number,
  name: string,
  description: string,
  priority: string,
  createdBy: string
): ProjectRecord | undefined {
  const result = db.prepare(`
    INSERT INTO api_projects
    (organization_id, name, description, priority, created_by)
    VALUES (?, ?, ?, ?, ?)
  `).run(organizationId, name, description, priority, createdBy);

  return getProject(Number(result.lastInsertRowid));
}

export function getProject(id: number): ProjectRecord | undefined {
  return db.prepare(
    "SELECT * FROM api_projects WHERE id = ?"
  ).get(id) as ProjectRecord | undefined;
}

export function listProjects(organizationId: number): ProjectRecord[] {
  return db.prepare(`
    SELECT * FROM api_projects
    WHERE organization_id = ?
    ORDER BY id DESC
  `).all(organizationId) as ProjectRecord[];
}

export function updateProject(
  id: number,
  data: Record<string, unknown>
): ProjectRecord | undefined {
  const expectedVersion = Number(data.expectedVersion);
  const current = getProject(id);

  if (!current) return undefined;

  if (current.version !== expectedVersion) {
    throw new Error("PROJECT_VERSION_CONFLICT");
  }

  const allowed = ["name", "description", "priority", "status"];
  const safeFields = Object.keys(data).filter(field => allowed.includes(field));

  if (safeFields.length === 0) return current;

  const assignments = safeFields.map(field => `${field} = ?`).join(", ");

  const result = db.prepare(`
    UPDATE api_projects
    SET ${assignments},
        version = version + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND version = ?
  `).run(...safeFields.map(field => data[field]), id, expectedVersion);

  if (result.changes !== 1) {
    throw new Error("PROJECT_VERSION_CONFLICT");
  }

  return getProject(id);
}

export function deleteProject(id: number) {
  return db.prepare(
    "DELETE FROM api_projects WHERE id = ?"
  ).run(id);
}
