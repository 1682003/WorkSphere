import db from "../database/db.js";

export function createMilestone(
  projectId: number,
  name: string,
  description: string,
  dueDate: string | null,
  status: string
) {
  const result = db.prepare(`
    INSERT INTO api_milestones
    (project_id, name, description, due_date, status)
    VALUES (?, ?, ?, ?, ?)
  `).run(projectId, name, description, dueDate, status);

  return db.prepare(
    "SELECT * FROM api_milestones WHERE id = ?"
  ).get(result.lastInsertRowid);
}

export function listMilestones(projectId: number) {
  return db.prepare(`
    SELECT * FROM api_milestones
    WHERE project_id = ?
    ORDER BY id DESC
  `).all(projectId);
}

export function getMilestone(id: number) {
  return db.prepare(
    "SELECT * FROM api_milestones WHERE id = ?"
  ).get(id) as { id: number; project_id: number } | undefined;
}

export function updateMilestone(id: number, data: Record<string, unknown>) {
  const mapping: Record<string, string> = {
    name: "name",
    description: "description",
    dueDate: "due_date",
    status: "status",
  };

  const fields = Object.keys(data).filter(key => mapping[key]);

  if (!fields.length) return null;

  const assignments = fields
    .map(key => `${mapping[key]} = ?`)
    .join(", ");

  db.prepare(`
    UPDATE api_milestones SET ${assignments}
    WHERE id = ?
  `).run(...fields.map(key => data[key]), id);

  return db.prepare(
    "SELECT * FROM api_milestones WHERE id = ?"
  ).get(id);
}

export function deleteMilestone(id: number) {
  return db.prepare(
    "DELETE FROM api_milestones WHERE id = ?"
  ).run(id);
}
