import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  apiGuard: vi.fn(),
  all: vi.fn(),
  get: vi.fn(),
  run: vi.fn(),
  prepare: vi.fn(),
  currentUser: {
    email: "manager@worksphere.local",
    role: "project_manager",
  },
}));

vi.mock("@/lib/db", () => ({
  default: {
    prepare: mocks.prepare,
    transaction: (callback: () => unknown) => callback,
  },
}));

vi.mock("@/lib/api-guard", () => ({
  apiGuard: mocks.apiGuard,
}));
vi.mock("@/lib/auth", () => ({
  getCurrentUser: vi.fn(async () => mocks.currentUser),
  getAssignableMembers: vi.fn(() => [
    {
      email: "member@worksphere.local",
      role: "member",
    },
  ]),
}));

import { GET as getProjects, POST as createProject } from "./projects/route";
import { GET as getTasks, POST as createTask } from "./tasks/route";

function request(body?: unknown) {
  return new Request("http://localhost/api/test", {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }) as NextRequest;
}

describe("Project API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.apiGuard.mockResolvedValue(null);
    mocks.prepare.mockReturnValue({
      all: mocks.all,
      get: mocks.get,
      run: mocks.run,
    });
  });

  it("returns projects for an authenticated user", async () => {
    mocks.all.mockReturnValue([{ id: 1, name: "Website Redesign" }]);

    const response = await getProjects();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.projects).toHaveLength(1);
  });

  it("creates a valid project", async () => {
    mocks.run.mockReturnValue({ lastInsertRowid: 10 });
    mocks.get.mockReturnValue({ id: 10, name: "Test Project" });

    const response = await createProject(request({
      name: "Test Project",
      description: "API test",
      priority: "High",
    }));

    expect(response.status).toBe(201);
    expect(mocks.run).toHaveBeenCalled();
  });

  it("rejects invalid project data", async () => {
    const response = await createProject(request({
      name: "",
      priority: "Urgent",
    }));

    expect(response.status).toBe(400);
    expect(mocks.run).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated project requests", async () => {
    mocks.apiGuard.mockResolvedValue(
      Response.json({ error: "Authentication required." }, { status: 401 })
    );

    const response = await getProjects();

    expect(response.status).toBe(401);
  });
});

describe("Task API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.currentUser = {
  email: "manager@worksphere.local",
  role: "project_manager",
};
    mocks.apiGuard.mockResolvedValue(null);
    mocks.prepare.mockReturnValue({
      all: mocks.all,
      get: mocks.get,
      run: mocks.run,
    });
  });

  it("returns tasks for an authenticated user", async () => {
    mocks.all.mockReturnValue([{ id: 1, title: "Test Task" }]);

    const response = await getTasks();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.tasks).toHaveLength(1);
  });

  it("creates a task for an existing project", async () => {
    mocks.get
      .mockReturnValueOnce({ id: 1 })
      .mockReturnValueOnce({ id: 10, title: "Test Task" });

    mocks.run.mockReturnValue({ lastInsertRowid: 10 });

    const response = await createTask(request({
      title: "Test Task",
      project: "Website Redesign",
      priority: "High",
      status: "Pending",
    }));

    expect(response.status).toBe(201);
    expect(mocks.run).toHaveBeenCalled();
  });

  it("rejects invalid task data", async () => {
    const response = await createTask(request({
      title: "",
      project: "Website Redesign",
    }));

    expect(response.status).toBe(400);
    expect(mocks.run).not.toHaveBeenCalled();
  });

  it("rejects tasks for a non-existing project", async () => {
    mocks.get.mockReturnValue(undefined);

    const response = await createTask(request({
      title: "Test Task",
      project: "Unknown Project",
    }));

    expect(response.status).toBe(400);
    expect(mocks.run).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated task requests", async () => {
    mocks.apiGuard.mockResolvedValue(
      Response.json({ error: "Authentication required." }, { status: 401 })
    );

    const response = await getTasks();

    expect(response.status).toBe(401);
  });
});

import {
  GET as getProjectById,
  PATCH as updateProject,
  DELETE as deleteProject,
} from "./projects/[id]/route";

import {
  GET as getTaskById,
  PATCH as updateTask,
  DELETE as deleteTask,
} from "./tasks/[id]/route";

function idContext(id: string) {
  return { params: Promise.resolve({ id }) };
}

function malformedRequest() {
  return new Request("http://localhost/api/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid json",
  }) as NextRequest;
}

describe("Project ID API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.currentUser = {
  email: "manager@worksphere.local",
  role: "project_manager",
};
    mocks.apiGuard.mockResolvedValue(null);
    mocks.prepare.mockReturnValue({
      all: mocks.all,
      get: mocks.get,
      run: mocks.run,
    });
  });

  it("returns a project by valid ID", async () => {
    mocks.get.mockReturnValue({ id: 1, name: "Website Redesign" });

    const response = await getProjectById(
      request(),
      idContext("1")
    );

    expect(response.status).toBe(200);
  });

  it("rejects an invalid project ID", async () => {
    const response = await getProjectById(
      request(),
      idContext("abc")
    );

    expect(response.status).toBe(400);
  });

  it("returns 404 for a missing project", async () => {
    mocks.get.mockReturnValue(undefined);

    const response = await getProjectById(
      request(),
      idContext("999999")
    );

    expect(response.status).toBe(404);
  });

   it("updates an existing project", async () => {
    mocks.get
      .mockReturnValueOnce({ id: 1, version: 1 })
      .mockReturnValueOnce({
        id: 1,
        status: "Completed",
        version: 2,
      });

    mocks.run.mockReturnValue({ changes: 1 });

    const response = await updateProject(
      new Request("http://localhost/api/projects/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Completed",
          expectedVersion: 1,
        }),
      }) as NextRequest,
      idContext("1")
    );

    expect(response.status).toBe(200);
  });

  it("rejects project deletion when tasks exist", async () => {
    mocks.prepare.mockImplementation((sql: string) => ({
      all: mocks.all,
      run: mocks.run,
      get: () =>
        sql.includes("COUNT(*)")
          ? { count: 2 }
          : { name: "Website Redesign" },
    }));

    const response = await deleteProject(
      request(),
      idContext("1")
    );

    expect(response.status).toBe(409);
    expect(mocks.run).not.toHaveBeenCalled();
  });

  it("deletes a project without tasks", async () => {
    mocks.get
      .mockReturnValueOnce({ name: "Empty Project" })
      .mockReturnValueOnce({ count: 0 });

    mocks.run.mockReturnValue({ changes: 1 });

    const response = await deleteProject(
      request(),
      idContext("1")
    );

    expect(response.status).toBe(200);
  });
});
describe("Task ID API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.currentUser = {
      email: "manager@worksphere.local",
      role: "project_manager",
    };
    mocks.apiGuard.mockResolvedValue(null);

    mocks.prepare.mockReturnValue({
      all: mocks.all,
      get: mocks.get,
      run: mocks.run,
    });
  });

  it("returns a task by valid ID", async () => {
    mocks.get.mockReturnValue({
      id: 1,
      title: "Test Task",
      version: 1,
    });

    const response = await getTaskById(
      request(),
      idContext("1")
    );

    expect(response.status).toBe(200);
  });

  it("rejects an invalid task ID", async () => {
    const response = await getTaskById(
      request(),
      idContext("abc")
    );

    expect(response.status).toBe(400);
  });

  it("returns 404 for a missing task", async () => {
    mocks.get.mockReturnValue(undefined);

    const response = await getTaskById(
      request(),
      idContext("999999")
    );

    expect(response.status).toBe(404);
  });

  it("updates an existing task with the expected version", async () => {
    mocks.get
      .mockReturnValueOnce({
        id: 1,
        assigned_to: null,
        status: "Pending",
        version: 1,
      })
      .mockReturnValueOnce({
        id: 1,
        status: "Completed",
        version: 2,
      });

    mocks.run.mockReturnValue({ changes: 1 });

    const response = await updateTask(
      new Request("http://localhost/api/tasks/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Completed",
          expectedVersion: 1,
        }),
      }) as NextRequest,
      idContext("1")
    );

    expect(response.status).toBe(200);
    expect(mocks.run).toHaveBeenCalled();
  });

  it("rejects updates without an expected version", async () => {
    mocks.get.mockReturnValue({
      id: 1,
      assigned_to: null,
      status: "Pending",
      version: 1,
    });

    const response = await updateTask(
      new Request("http://localhost/api/tasks/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Completed",
        }),
      }) as NextRequest,
      idContext("1")
    );

    expect(response.status).toBe(400);
    expect(mocks.run).not.toHaveBeenCalled();
  });

  it("returns 409 when another user has modified the task", async () => {
    mocks.get.mockReturnValue({
      id: 1,
      assigned_to: null,
      status: "Pending",
      version: 2,
    });

    mocks.run.mockReturnValue({ changes: 0 });

    const response = await updateTask(
      new Request("http://localhost/api/tasks/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Completed",
          expectedVersion: 1,
        }),
      }) as NextRequest,
      idContext("1")
    );

    const data = await response.json();

    expect(response.status).toBe(409);
    expect(data.code).toBe("TASK_VERSION_CONFLICT");
  });

  it("deletes an existing task", async () => {
    mocks.run.mockReturnValue({ changes: 1 });

    const response = await deleteTask(
      request(),
      idContext("1")
    );

    expect(response.status).toBe(200);
  });
});