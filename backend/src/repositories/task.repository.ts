import db from "../database/db.js";

export function createTask(data: {
  projectId: number;
  milestoneId: number | null;
  title: string;
  description: string;
  assignedTo: string | null;
  priority: string;
  dueDate: string | null;
  createdBy: string;
}) {
  if (data.milestoneId !== null) {
    const milestone = db.prepare(`
      SELECT 1 FROM api_milestones
      WHERE id = ? AND project_id = ?
    `).get(data.milestoneId, data.projectId);

    if (!milestone) throw new Error("INVALID_MILESTONE");
  }

  if (data.assignedTo) {
    const project = db.prepare(`
      SELECT organization_id FROM api_projects WHERE id = ?
    `).get(data.projectId) as { organization_id: number };

    const member = db.prepare(`
      SELECT 1 FROM organization_members
      WHERE organization_id = ? AND email = ?
    `).get(project.organization_id, data.assignedTo);

    if (!member) throw new Error("ASSIGNEE_NOT_MEMBER");
  }

  const result = db.prepare(`
    INSERT INTO api_tasks
    (project_id, milestone_id, title, description, assigned_to,
     priority, due_date, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.projectId,
    data.milestoneId,
    data.title,
    data.description,
    data.assignedTo,
    data.priority,
    data.dueDate,
    data.createdBy
  );

  return getTask(Number(result.lastInsertRowid));
}

export function getTask(id: number) {
  return db.prepare(
    "SELECT * FROM api_tasks WHERE id = ?"
  ).get(id) as {
    id: number;
    project_id: number;
    assigned_to: string | null;
  } | undefined;
}

export function listTasks(projectId: number) {
  return db.prepare(`
    SELECT * FROM api_tasks
    WHERE project_id = ?
    ORDER BY id DESC
  `).all(projectId);
}

export function updateTaskStatus(id: number, status: string) {
  db.prepare(`
    UPDATE api_tasks
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(status, id);

  return getTask(id);
}
