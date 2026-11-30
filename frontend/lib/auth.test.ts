import { beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";

const mocks = vi.hoisted(() => ({
  token: null as string | null,
  cookies: vi.fn(),
  redirect: vi.fn((path: string) => {
    throw new Error(`REDIRECT:${path}`);
  }),
}));

vi.mock("next/headers", () => ({
  cookies: mocks.cookies,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

import {
  authenticateUser,
  getCurrentUser,
  requireRole,
  requireUser,
} from "./auth";

const SECRET = "test-secret-key-that-is-at-least-32-characters-long";

let passwordHash: string;

async function createTestToken(email: string, role: string) {
  return new SignJWT({ email, role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(new TextEncoder().encode(SECRET));
}

describe("WorkSphere Authentication", () => {
  beforeEach(async () => {
    vi.clearAllMocks();

    passwordHash = await bcrypt.hash("Admin@123", 10);

    mocks.token = null;

    process.env.AUTH_SECRET = SECRET;
    process.env.ADMIN_EMAIL = "admin@worksphere.local";
    process.env.ADMIN_PASSWORD_HASH_B64 =
      Buffer.from(passwordHash).toString("base64");

    mocks.cookies.mockResolvedValue({
      get: () =>
        mocks.token ? { value: mocks.token } : undefined,
      delete: vi.fn(),
      set: vi.fn(),
    });
  });

  it("should authenticate a user with correct credentials", async () => {
    const user = await authenticateUser(
      "admin@worksphere.local",
      "Admin@123"
    );

    expect(user).toEqual({
      email: "admin@worksphere.local",
      role: "platform_admin",
    });
  });

  it("should reject an incorrect password", async () => {
    const user = await authenticateUser(
      "admin@worksphere.local",
      "WrongPassword"
    );

    expect(user).toBeNull();
  });

  it("should reject an unknown email", async () => {
    const user = await authenticateUser(
      "unknown@example.com",
      "Admin@123"
    );

    expect(user).toBeNull();
  });

  it("should return null when no session exists", async () => {
    const user = await getCurrentUser();

    expect(user).toBeNull();
  });

  it("should return the user from a valid session", async () => {
    mocks.token = await createTestToken(
      "admin@worksphere.local",
      "platform_admin"
    );

    const user = await getCurrentUser();

    expect(user).toEqual({
      email: "admin@worksphere.local",
      role: "platform_admin",
    });
  });

  it("should reject a token with an incorrect role", async () => {
    mocks.token = await createTestToken(
      "admin@worksphere.local",
      "member"
    );

    const user = await getCurrentUser();

    expect(user).toBeNull();
  });

  it("should redirect unauthenticated users to login", async () => {
    await expect(requireUser()).rejects.toThrow(
      "REDIRECT:/login"
    );
  });

  it("should reject users without the required role", async () => {
    mocks.token = await createTestToken(
      "admin@worksphere.local",
      "platform_admin"
    );

    await expect(
      requireRole(["member"])
    ).rejects.toThrow("REDIRECT:/unauthorized");
  });
});