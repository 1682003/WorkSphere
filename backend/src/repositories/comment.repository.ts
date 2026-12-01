import db from "../database/db.js";

export function createComment(
  projectId: number,
  authorEmail: string,
  content: string,
  taskId?: number
) {
  const insert = db.prepare(`
    INSERT INTO api_comments (project_id, task_id, author_email, content)
    VALUES (?, ?, ?, ?)
  `);

  const result = insert.run(projectId, taskId ?? null, authorEmail, content);

  db.prepare(`
    INSERT INTO api_activity
    (project_id, actor_email, action, entity_type, entity_id, details)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(projectId, authorEmail, "created", "comment", result.lastInsertRowid, "Added a comment");

  return db.prepare("SELECT * FROM api_comments WHERE id = ?").get(result.lastInsertRowid);
}

export function getComments(projectId: number) {
  return db.prepare(`
    SELECT * FROM api_comments
    WHERE project_id = ?
    ORDER BY created_at DESC
  `).all(projectId);
}
