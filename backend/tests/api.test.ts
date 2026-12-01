import { beforeAll, describe, expect, it } from "vitest";
import { mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

let request: any;
let app: any;

beforeAll(async () => {
  const dataDir = resolve(process.cwd(), ".data");
  mkdirSync(dataDir, { recursive: true });

  const testDb = resolve(dataDir, "api-tests.db");

  for (const suffix of ["", "-wal", "-shm"]) {
    try {
      rmSync(testDb + suffix);
    } catch {}
  }

  process.env.DB_PATH = testDb;
  process.env.AUTH_SECRET = "test-secret-key-for-worksphere-automated-tests-123456";
  process.env.PORT = "4001";

  await import("../src/database/schema.js");

  const appModule = await import("../src/app.js");
  app = appModule.default;

  const supertest = await import("supertest");
  request = supertest.default;
});

describe("WorkSphere API", () => {
  it("should return successful health check", async () => {
    const response = await request(app).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("should reject unauthenticated users", async () => {
    const response = await request(app).get("/api/v1/auth/me");

    expect(response.status).toBe(401);
  });

  it("should return 404 for unknown API routes", async () => {
    const response = await request(app).get("/api/v1/unknown-route");

    expect(response.status).toBe(404);
  });
});
