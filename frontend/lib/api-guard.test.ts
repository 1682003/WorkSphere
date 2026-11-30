import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("./auth", () => ({
  getCurrentUser: mocks.getCurrentUser,
}));

import { apiGuard } from "./api-guard";

describe("API authorization guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when the user is not authenticated", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);

    const response = await apiGuard();

    expect(response?.status).toBe(401);
  });

  it("allows an authenticated user when no role restriction exists", async () => {
    mocks.getCurrentUser.mockResolvedValue({
      email: "member@worksphere.local",
      role: "member",
    });

    const response = await apiGuard();

    expect(response).toBeNull();
  });

  it("allows a user with an authorized role", async () => {
    mocks.getCurrentUser.mockResolvedValue({
      email: "admin@worksphere.local",
      role: "platform_admin",
    });

    const response = await apiGuard(["platform_admin"]);

    expect(response).toBeNull();
  });

  it("returns 403 when the user does not have the required role", async () => {
    mocks.getCurrentUser.mockResolvedValue({
      email: "member@worksphere.local",
      role: "member",
    });

    const response = await apiGuard(["platform_admin"]);

    expect(response?.status).toBe(403);
  });
});
