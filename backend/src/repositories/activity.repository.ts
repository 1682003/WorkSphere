import db from "../database/db.js";

export function getProjectActivity(projectId: number) {
  return db.prepare(`
    SELECT * FROM api_activity
    WHERE project_id = ?
    ORDER BY created_at DESC
  `).all(projectId);
}
