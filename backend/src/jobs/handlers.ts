import db from "../database/db.js";

type JobPayload = {
  recipientEmail?: string;
  eventType?: string;
  message?: string;
  entityId?: number;
  projectId?: number;
};

export async function handleJob(
  jobType: string,
  payload: JobPayload,
  jobKey: string
) {
  if (jobType === "notification") {
    if (
      !payload.recipientEmail ||
      !payload.message ||
      payload.recipientEmail.length > 255 ||
      payload.message.length > 1000
    ) {
      throw new Error("Invalid notification payload.");
    }

    db.prepare(`
      INSERT OR IGNORE INTO notifications
      (job_key, recipient_email, event_type, message, entity_id)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      jobKey,
      payload.recipientEmail,
      payload.eventType || "general",
      payload.message,
      payload.entityId ?? null
    );

    return;
  }

  if (jobType === "analytics.rebuild") {
    if (
      !Number.isInteger(payload.projectId) ||
      !payload.projectId ||
      payload.projectId <= 0
    ) {
      throw new Error("A valid project ID is required.");
    }

    const stats = db.prepare(`
      SELECT
        COUNT(*) AS total_tasks,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)
        AS completed_tasks
      FROM api_tasks
      WHERE project_id = ?
    `).get(payload.projectId) as {
      total_tasks: number;
      completed_tasks: number | null;
    };

    db.prepare(`
      INSERT INTO analytics_snapshots
      (project_id, total_tasks, completed_tasks, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(project_id) DO UPDATE SET
        total_tasks = excluded.total_tasks,
        completed_tasks = excluded.completed_tasks,
        updated_at = CURRENT_TIMESTAMP
    `).run(
      payload.projectId,
      stats.total_tasks,
      stats.completed_tasks || 0
    );

    return;
  }

  throw new Error("Unsupported job type.");
}
