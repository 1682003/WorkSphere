import { randomUUID } from "node:crypto";
import db from "../database/db.js";

export function enqueueJob(
  jobType: string,
  payload: Record<string, unknown>,
  jobKey: string = randomUUID(),
  maxAttempts = 3,
  delayMs = 0
) {
  if (
    typeof jobType !== "string" ||
    !jobType.trim() ||
    jobType.length > 100
  ) {
    throw new Error("Invalid job type.");
  }

  if (
    typeof jobKey !== "string" ||
    !jobKey.trim() ||
    jobKey.length > 255
  ) {
    throw new Error("Invalid job key.");
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Job payload must be an object.");
  }

  if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 10) {
    throw new Error("maxAttempts must be between 1 and 10.");
  }

  if (!Number.isFinite(delayMs) || delayMs < 0) {
    throw new Error("Invalid job delay.");
  }

  const serializedPayload = JSON.stringify(payload);

  if (serializedPayload === undefined || serializedPayload.length > 1000000) {
    throw new Error("Invalid or oversized job payload.");
  }

  return db.transaction(() => {
    const existing = db.prepare(`
      SELECT id, status
      FROM background_jobs
      WHERE job_key = ?
    `).get(jobKey) as { id: number; status: string } | undefined;

    if (!existing) {
      db.prepare(`
        INSERT INTO background_jobs
        (job_key, job_type, payload, max_attempts, run_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        jobKey,
        jobType.trim(),
        serializedPayload,
        maxAttempts,
        Date.now() + delayMs
      );

      return { accepted: true, jobKey };
    }

    if (existing.status === "queued" || existing.status === "processing") {
      return { accepted: false, jobKey };
    }

    if (existing.status === "dead_letter") {
      db.prepare(`
        DELETE FROM dead_letter_jobs
        WHERE original_job_id = ?
      `).run(existing.id);
    }

    db.prepare(`
      UPDATE background_jobs
      SET job_type = ?,
          payload = ?,
          status = 'queued',
          attempts = 0,
          max_attempts = ?,
          run_at = ?,
          locked_until = NULL,
          last_error = NULL,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      jobType.trim(),
      serializedPayload,
      maxAttempts,
      Date.now() + delayMs,
      existing.id
    );

    return { accepted: true, jobKey };
  })();
}

export function getJob(jobKey: string) {
  return db.prepare(`
    SELECT id, job_key, job_type, status, attempts,
           max_attempts, last_error, created_at
    FROM background_jobs
    WHERE job_key = ?
  `).get(jobKey);
}

export function listDeadLetterJobs() {
  return db.prepare(`
    SELECT id, original_job_id, job_key, job_type,
           attempts, last_error, failed_at
    FROM dead_letter_jobs
    ORDER BY id DESC
    LIMIT 100
  `).all();
}

export function retryDeadLetterJob(id: number) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Invalid dead-letter job ID.");
  }

  return db.transaction(() => {
    const job = db.prepare(`
      SELECT original_job_id
      FROM dead_letter_jobs
      WHERE id = ?
    `).get(id) as { original_job_id: number } | undefined;

    if (!job) return false;

    const result = db.prepare(`
      UPDATE background_jobs
      SET status = 'queued',
          attempts = 0,
          run_at = ?,
          locked_until = NULL,
          last_error = NULL,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND status = 'dead_letter'
    `).run(Date.now(), job.original_job_id);

    if (result.changes === 0) return false;

    db.prepare(`
      DELETE FROM dead_letter_jobs WHERE id = ?
    `).run(id);

    return true;
  })();
}
