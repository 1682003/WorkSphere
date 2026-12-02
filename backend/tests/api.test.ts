import { beforeAll, describe, expect, it } from "vitest";
import { mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { SignJWT } from "jose";

let request: any;
let app: any;
let testOrganizationId: number;
const SECRET =
  "test-secret-key-for-worksphere-automated-tests-123456";

async function createToken(
  email: string,
  role: string
) {
  return new SignJWT({ email, role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(SECRET));
}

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
  process.env.AUTH_SECRET = SECRET;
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
    expect(response.body.version).toBe("1.0.0");
  });

  it("should reject unauthenticated users", async () => {
    const response = await request(app).get("/api/v1/auth/me");

    expect(response.status).toBe(401);
  });

  it("should return authenticated user details", async () => {
    const token = await createToken(
      "admin@test.com",
      "platform_admin"
    );

    const response = await request(app)
      .get("/api/v1/auth/me")
      .set("Cookie", `worksphere_session=${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe("admin@test.com");
    expect(response.body.user.role).toBe("platform_admin");
  });

  it("should reject organization creation with invalid input", async () => {
    const token = await createToken(
      "admin@test.com",
      "platform_admin"
    );

    const response = await request(app)
      .post("/api/v1/organizations")
      .set("Cookie", `worksphere_session=${token}`)
      .send({ name: "A" });

    expect(response.status).toBe(400);
  });

  it("should reject organization creation for unauthorized roles", async () => {
    const token = await createToken(
      "member@test.com",
      "member"
    );

    const response = await request(app)
      .post("/api/v1/organizations")
      .set("Cookie", `worksphere_session=${token}`)
      .send({
        name: "Test Organization",
        description: "Testing authorization",
      });

    expect(response.status).toBe(403);
  });

  it("should create an organization for an authorized admin", async () => {
    const token = await createToken(
      "admin@test.com",
      "platform_admin"
    );

    const response = await request(app)
      .post("/api/v1/organizations")
      .set("Cookie", `worksphere_session=${token}`)
      .send({
        name: "WorkSphere Test Organization",
        description: "Automated API integration test",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    testOrganizationId = response.body.data.id;
  });

  it("should return 404 for unknown API routes", async () => {
    const response = await request(app).get("/api/v1/unknown-route");

    expect(response.status).toBe(404);
  });
});

it("should block members from accessing another organization's projects", async () => {
  const token = await createToken(
    "outsider@test.com",
    "member"
  );

  const response = await request(app)
    .get(`/api/v1/projects/organizations/${testOrganizationId}`)
    .set("Cookie", `worksphere_session=${token}`);

  expect(response.status).toBe(403);
  expect(response.body.success).toBe(false);
});
// Assessment 12: Tenant isolation and concurrent project updates.

it("should prevent a member of one organization from accessing another organization's project", async () => {
  const adminToken = await createToken("admin@test.com", "platform_admin");

  const organizationResponse = await request(app)
    .post("/api/v1/organizations")
    .set("Cookie", `worksphere_session=${adminToken}`)
    .send({
      name: "Second Test Organization",
      description: "Tenant isolation test",
    });

  expect(organizationResponse.status).toBe(201);

  const secondOrganizationId = organizationResponse.body.data.id;

  const projectResponse = await request(app)
    .post(`/api/v1/projects/organizations/${secondOrganizationId}`)
    .set("Cookie", `worksphere_session=${adminToken}`)
    .send({
      name: "Private Tenant Project",
      description: "Must not be accessible to another tenant",
      priority: "high",
    });

  expect(projectResponse.status).toBe(201);

  const projectId = projectResponse.body.data.id;

  const outsiderToken = await createToken("outsider@test.com", "member");

  const response = await request(app)
    .patch(`/api/v1/projects/${projectId}`)
    .set("Cookie", `worksphere_session=${outsiderToken}`)
    .send({
      name: "Unauthorized Change",
      expectedVersion: 1,
    });

  expect(response.status).toBe(403);
});

it("should reject stale concurrent project updates with HTTP 409", async () => {
  const adminToken = await createToken("admin@test.com", "platform_admin");

  const projectResponse = await request(app)
    .post(`/api/v1/projects/organizations/${testOrganizationId}`)
    .set("Cookie", `worksphere_session=${adminToken}`)
    .send({
      name: "Concurrent Update Test",
      description: "Testing optimistic locking",
      priority: "medium",
    });

  expect(projectResponse.status).toBe(201);

  const projectId = projectResponse.body.data.id;
  expect(projectResponse.body.data.version).toBe(1);

  const firstUpdate = await request(app)
    .patch(`/api/v1/projects/${projectId}`)
    .set("Cookie", `worksphere_session=${adminToken}`)
    .send({
      name: "First User Update",
      expectedVersion: 1,
    });

  expect(firstUpdate.status).toBe(200);
  expect(firstUpdate.body.data.version).toBe(2);

  const staleUpdate = await request(app)
    .patch(`/api/v1/projects/${projectId}`)
    .set("Cookie", `worksphere_session=${adminToken}`)
    .send({
      name: "Second User Stale Update",
      expectedVersion: 1,
    });

  expect(staleUpdate.status).toBe(409);
  expect(staleUpdate.body.success).toBe(false);
});
