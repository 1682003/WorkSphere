import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
} from "vitest";

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const testDir = mkdtempSync(join(tmpdir(), "worksphere-jobs-"));

process.env.DB_PATH = join(testDir, "jobs.db");
process.env.AUTH_SECRET = "assessment07-test-secret-at-least-32-characters";

let db: typeof import("../src/database/db.js").default;
let enqueueJob: typeof import("../src/jobs/queue.js").enqueueJob;
let getJob: typeof import("../src/jobs/queue.js").getJob;
let handleJob: typeof import("../src/jobs/handlers.js").handleJob;
let runWorkerCycle: typeof import("../src/jobs/worker.js").runWorkerCycle;
let retryDeadLetterJob: typeof import("../src/jobs/queue.js").retryDeadLetterJob;

beforeAll(async () => {
  await import("../src/database/schema.js");

  const database = await import("../src/database/db.js");
  const queue = await import("../src/jobs/queue.js");
  const handlers = await import("../src/jobs/handlers.js");
  const worker = await import("../src/jobs/worker.js");

  db = database.default;
  enqueueJob = queue.enqueueJob;
  getJob = queue.getJob;
  handleJob = handlers.handleJob;
  runWorkerCycle = worker.runWorkerCycle;
  retryDeadLetterJob = queue.retryDeadLetterJob;
});

beforeEach(() => {
  db.prepare("DELETE FROM dead_letter_jobs").run();
  db.prepare("DELETE FROM notifications").run();
  db.prepare("DELETE FROM background_jobs").run();
});

afterAll(() => {
  db?.close();
  rmSync(testDir, { recursive: true, force: true });
});

describe("Assessment 07 background jobs", () => {
  it("creates a background job", () => {
    const result = enqueueJob(
      "notification",
      {
        recipientEmail: "test@example.com",
        message: "Test notification",
      },
      "test-job-1"
    );

    expect(result.accepted).toBe(true);
    expect(getJob("test-job-1")).toBeTruthy();
  });

  it("prevents duplicate job keys", () => {
    const first = enqueueJob("notification", {}, "duplicate-key");
    const second = enqueueJob("notification", {}, "duplicate-key");

    expect(first.accepted).toBe(true);
    expect(second.accepted).toBe(false);
  });

  it("rejects invalid retry configuration", () => {
    expect(() => enqueueJob("notification", {}, "bad-job", 0))
      .toThrow("maxAttempts");
  });

  it("rejects invalid job keys", () => {
    expect(() => enqueueJob("notification", {}, ""))
      .toThrow("job key");
  });

  it("rejects invalid payloads", () => {
    expect(() => enqueueJob("notification", [] as unknown as Record<string, unknown>))
      .toThrow("payload");
  });

  it("processes a notification idempotently", async () => {
    const payload = {
      recipientEmail: "test@example.com",
      eventType: "test",
      message: "Hello",
    };

    await handleJob("notification", payload, "notification-idempotent");
    await handleJob("notification", payload, "notification-idempotent");

    const result = db.prepare(`
      SELECT COUNT(*) AS count
      FROM notifications
      WHERE job_key = ?
    `).get("notification-idempotent") as { count: number };

    expect(result.count).toBe(1);
  });

  it("rejects an invalid notification", async () => {
    await expect(
      handleJob("notification", {}, "invalid-notification")
    ).rejects.toThrow("Invalid notification");
  });

  it("rejects unsupported job types", async () => {
    await expect(
      handleJob("unknown", {}, "unknown-job")
    ).rejects.toThrow("Unsupported job type");
  });

  it("rejects an invalid analytics project ID", async () => {
    await expect(
      handleJob("analytics.rebuild", { projectId: -1 }, "bad-analytics")
    ).rejects.toThrow("valid project ID");
  });

  it("moves a permanently failing job to dead letter", async () => {
    enqueueJob("unsupported.job", {}, "dead-letter-test", 1);

    await runWorkerCycle();

    const job = getJob("dead-letter-test") as { status: string };

    expect(job.status).toBe("dead_letter");

    const deadLetter = db.prepare(`
      SELECT * FROM dead_letter_jobs WHERE job_key = ?
    `).get("dead-letter-test");

    expect(deadLetter).toBeTruthy();
  });

  it("retries a dead-letter job", async () => {
    enqueueJob("unsupported.job", {}, "retry-test", 1);

    await runWorkerCycle();

    const deadLetter = db.prepare(`
      SELECT id FROM dead_letter_jobs WHERE job_key = ?
    `).get("retry-test") as { id: number };

    expect(retryDeadLetterJob(deadLetter.id)).toBe(true);

    const job = getJob("retry-test") as {
      status: string;
      attempts: number;
    };

    expect(job.status).toBe("queued");
    expect(job.attempts).toBe(0);
  });

  it("recovers a processing job after its lease expires", async () => {
    const result = enqueueJob(
      "notification",
      {
        recipientEmail: "restart@example.com",
        eventType: "restart.test",
        message: "Recovered after restart",
      },
      "restart-recovery"
    );

    expect(result.accepted).toBe(true);

    db.prepare(`
      UPDATE background_jobs
      SET status = 'processing',
          attempts = 1,
          locked_until = 0
      WHERE job_key = ?
    `).run("restart-recovery");

    await runWorkerCycle();

    const job = getJob("restart-recovery") as { status: string };

    expect(job.status).toBe("completed");

    const notification = db.prepare(`
      SELECT id FROM notifications WHERE job_key = ?
    `).get("restart-recovery");

    expect(notification).toBeTruthy();
  });
});
