import { beforeAll, describe, expect, it } from "vitest";
import { mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { SignJWT } from "jose";

let request: any;
let app: any;
let db: any;

const SECRET = "assessment-13-pagination-test-secret-123456";

async function createToken(email: string) {
  return new SignJWT({ email, role: "platform_admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(SECRET));
}

beforeAll(async () => {
  const dataDir = resolve(process.cwd(), ".data");
  mkdirSync(dataDir, { recursive: true });
  const testDb = resolve(dataDir, "assessment13-pagination.db");

  for (const suffix of ["", "-wal", "-shm"]) {
    try { rmSync(testDb + suffix); } catch {}
  }

  process.env.DB_PATH = testDb;
  process.env.AUTH_SECRET = SECRET;

  await import("../src/database/schema.js");
  db = (await import("../src/database/db.js")).default;
  app = (await import("../src/app.js")).default;
  request = (await import("supertest")).default;

  const insert = db.prepare(`
    INSERT INTO notifications
    (job_key, recipient_email, event_type, message)
    VALUES (?, ?, ?, ?)
  `);

  for (let i = 1; i <= 3; i++) {
    insert.run(`assessment13-page-${i}`, "pagination@test.com", "test", `Notification ${i}`);
  }
});

describe("Assessment 13 - Notification pagination", () => {
  it("returns paginated notifications and metadata", async () => {
    const token = await createToken("pagination@test.com");

    const response = await request(app)
      .get("/api/v1/notifications?page=1&limit=2")
      .set("Cookie", `worksphere_session=${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.pagination.page).toBe(1);
    expect(response.body.pagination.limit).toBe(2);
    expect(response.body.pagination.total).toBe(3);
    expect(response.body.pagination.totalPages).toBe(2);
  });

  it("returns the next page", async () => {
    const token = await createToken("pagination@test.com");

    const response = await request(app)
      .get("/api/v1/notifications?page=2&limit=2")
      .set("Cookie", `worksphere_session=${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.pagination.page).toBe(2);
  });

  it("rejects invalid pagination parameters", async () => {
    const token = await createToken("pagination@test.com");

    const response = await request(app)
      .get("/api/v1/notifications?page=0&limit=200")
      .set("Cookie", `worksphere_session=${token}`);

    expect(response.status).toBe(400);
  });
});
