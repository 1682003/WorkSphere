import { beforeAll, afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { createHmac } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

let app: any;
let db: any;
const secret = "assessment08_webhook_test_secret";

beforeAll(async () => {
  const folder = mkdtempSync(join(tmpdir(), "worksphere-a08-"));

  process.env.DB_PATH = join(folder, "test.db");
  process.env.AUTH_SECRET = "assessment08_auth_secret_at_least_32_chars";
  process.env.INBOUND_WEBHOOK_SECRET = secret;
  process.env.RESEND_API_KEY = "";
  process.env.AWS_ACCESS_KEY_ID = "";
  process.env.AWS_SECRET_ACCESS_KEY = "";
  process.env.S3_BUCKET_NAME = "";

  const schema = await import("../src/database/schema.js");
  db = schema.default;

  const server = await import("../src/app.js");
  app = server.default;
});

afterAll(() => {
  db?.close();
});

describe("Assessment 08 - Incoming webhooks", () => {
  const payload = JSON.stringify({
    type: "test.event",
    data: { message: "WorkSphere integration test" },
  });

  const signature = "sha256=" + createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  it("accepts a valid signed webhook", async () => {
    const response = await request(app)
      .post("/api/v1/inbound-webhooks/test-provider")
      .set("Content-Type", "application/json")
      .set("X-Event-Id", "assessment08-event-1")
      .set("X-Webhook-Signature", signature)
      .send(payload);

    expect(response.status).toBe(200);
    expect(response.body.duplicate).toBe(false);
  });

  it("detects duplicate webhook events", async () => {
    const response = await request(app)
      .post("/api/v1/inbound-webhooks/test-provider")
      .set("Content-Type", "application/json")
      .set("X-Event-Id", "assessment08-event-1")
      .set("X-Webhook-Signature", signature)
      .send(payload);

    expect(response.status).toBe(200);
    expect(response.body.duplicate).toBe(true);
  });

  it("rejects an invalid webhook signature", async () => {
    const response = await request(app)
      .post("/api/v1/inbound-webhooks/test-provider")
      .set("Content-Type", "application/json")
      .set("X-Event-Id", "assessment08-event-2")
      .set("X-Webhook-Signature", "sha256=" + "0".repeat(64))
      .send(payload);

    expect(response.status).toBe(401);
  });
});

  it("rejects integration requests without authentication", async () => {
    const email = await request(app)
      .post("/api/v1/integrations/email")
      .send({ to: "test@example.com", subject: "Test", html: "<p>Test</p>" });

    const storage = await request(app)
      .post("/api/v1/integrations/storage")
      .set("Content-Type", "application/octet-stream")
      .send(Buffer.from("test"));

    expect(email.status).toBe(401);
    expect(storage.status).toBe(401);
  });

  it("rejects webhooks without an event ID", async () => {
    const response = await request(app)
      .post("/api/v1/inbound-webhooks/test-provider")
      .set("Content-Type", "application/json")
      .set("X-Webhook-Signature", "invalid")
      .send(JSON.stringify({ type: "test.event" }));

    expect(response.status).toBe(400);
  });
