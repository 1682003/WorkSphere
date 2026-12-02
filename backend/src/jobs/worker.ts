import db from "../database/db.js";
import { handleJob } from "./handlers.js";

let timer: ReturnType<typeof setInterval> | undefined;
let processing = false;
let stopping = false;

type ClaimedJob = {
  id: number;
  job_key: string;
  job_type: string;
  payload: string;
  attempts: number;
  max_attempts: number;
};

function claimJob(): ClaimedJob | undefined {
  const now = Date.now();

  return db.prepare(`
    UPDATE background_jobs
    SET status = 'processing',
        attempts = attempts + 1,
        locked_until = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = (
      SELECT id
      FROM background_jobs
      WHERE (
        status = 'queued' AND run_at <= ?
      ) OR (
        status = 'processing' AND locked_until <= ?
      )
      ORDER BY run_at ASC, id ASC
      LIMIT 1
    )
    AND (
      status = 'queued'
      OR (status = 'processing' AND locked_until <= ?)
    )
    RETURNING id, job_key, job_type, payload, attempts, max_attempts
  `).get(now + 30000, now, now, now) as ClaimedJob | undefined;
}

export async function runWorkerCycle() {
  if (processing || stopping) return;

  processing = true;

  try {
    const job = claimJob();

    if (!job) return;

    try {
      const payload = JSON.parse(job.payload);
      await handleJob(job.job_type, payload, job.job_key);

      db.prepare(`
        UPDATE background_jobs
        SET status = 'completed',
            locked_until = NULL,
            last_error = NULL,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ? AND status = 'processing'
      `).run(job.id);

    } catch (error) {
      const message = (
        error instanceof Error ? error.message : "Unknown job failure"
      ).slice(0, 500);

      if (job.attempts >= job.max_attempts) {
        db.transaction(() => {
          db.prepare(`
            INSERT OR IGNORE INTO dead_letter_jobs
            (original_job_id, job_key, job_type, payload, attempts, last_error)
            VALUES (?, ?, ?, ?, ?, ?)
          `).run(
            job.id,
            job.job_key,
            job.job_type,
            job.payload,
            job.attempts,
            message
          );

          db.prepare(`
            UPDATE background_jobs
            SET status = 'dead_letter',
                locked_until = NULL,
                last_error = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).run(message, job.id);
        })();
      } else {
        const delay = Math.min(job.attempts * 5000, 60000);

        db.prepare(`
          UPDATE background_jobs
          SET status = 'queued',
              run_at = ?,
              locked_until = NULL,
              last_error = ?,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(Date.now() + delay, message, job.id);
      }
    }
  } finally {
    processing = false;
  }
}

export function startWorker() {
  if (timer) return;

  stopping = false;
  console.log("WorkSphere background worker started.");

  timer = setInterval(() => {
    void runWorkerCycle().catch(error => {
      console.error("Background worker cycle failed:", error);
    });
  }, 1000);

  void runWorkerCycle();
}

export async function stopWorker() {
  stopping = true;

  if (timer) {
    clearInterval(timer);
    timer = undefined;
  }

  while (processing) {
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  console.log("WorkSphere background worker stopped.");
}
