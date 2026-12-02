import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import bcrypt from "bcryptjs";

const mocks = vi.hoisted(() => ({
    accessToken: null as string | null,
    refreshToken: null as string | null,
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
    createSession,
    destroySession,
    getCurrentUser,
    refreshSession,
    requireRole,
    requireUser,
} from "./auth";

import db from "./auth-db";

let passwordHash: string;

describe("WorkSphere Authentication", () => {
    beforeEach(async () => {
        vi.clearAllMocks();

        mocks.accessToken = null;
        mocks.refreshToken = null;

        passwordHash = await bcrypt.hash("Admin@123", 10);

        process.env.AUTH_SECRET =
            "test-secret-key-that-is-at-least-32-characters-long";

        process.env.ADMIN_EMAIL = "admin@worksphere.local";

        process.env.ADMIN_PASSWORD_HASH_B64 =
            Buffer.from(passwordHash).toString("base64");

        db.prepare("DELETE FROM auth_refresh_tokens").run();
        db.prepare("DELETE FROM auth_sessions").run();

        mocks.cookies.mockResolvedValue({
            get: (name: string) => {
                if (name === "worksphere_session" && mocks.accessToken) {
                    return { value: mocks.accessToken };
                }

                if (name === "worksphere_refresh" && mocks.refreshToken) {
                    return { value: mocks.refreshToken };
                }

                return undefined;
            },

            set: (name: string, value: string) => {
                if (name === "worksphere_session") {
                    mocks.accessToken = value;
                }

                if (name === "worksphere_refresh") {
                    mocks.refreshToken = value;
                }
            },

            delete: (name: string) => {
                if (name === "worksphere_session") {
                    mocks.accessToken = null;
                }

                if (name === "worksphere_refresh") {
                    mocks.refreshToken = null;
                }
            },
        });
    });

    it("authenticates correct credentials", async () => {
        const user = await authenticateUser(
            "admin@worksphere.local",
            "Admin@123"
        );

        expect(user).toEqual({
            email: "admin@worksphere.local",
            role: "platform_admin",
        });
    });

    it("rejects incorrect passwords", async () => {
        const user = await authenticateUser(
            "admin@worksphere.local",
            "WrongPassword"
        );

        expect(user).toBeNull();
    });

    it("rejects unknown users", async () => {
        const user = await authenticateUser(
            "unknown@example.com",
            "Admin@123"
        );

        expect(user).toBeNull();
    });

    it("creates an authenticated session", async () => {
        await createSession({
            email: "admin@worksphere.local",
            role: "platform_admin",
        });

        expect(mocks.accessToken).toBeTruthy();
        expect(mocks.refreshToken).toBeTruthy();

        expect(
            db.prepare("SELECT COUNT(*) AS count FROM auth_sessions")
                .get()
        ).toEqual({ count: 1 });

        expect(
            db.prepare("SELECT COUNT(*) AS count FROM auth_refresh_tokens")
                .get()
        ).toEqual({ count: 1 });
    });

    it("returns the current user from a valid session", async () => {
        await createSession({
            email: "admin@worksphere.local",
            role: "platform_admin",
        });

        const user = await getCurrentUser();

        expect(user).toEqual({
            email: "admin@worksphere.local",
            role: "platform_admin",
        });
    });

    it("returns null when no session exists", async () => {
        const user = await getCurrentUser();

        expect(user).toBeNull();
    });

    it("rotates refresh tokens successfully", async () => {
        await createSession({
            email: "admin@worksphere.local",
            role: "platform_admin",
        });

        const oldRefreshToken = mocks.refreshToken;

        const success = await refreshSession();

        expect(success).toBe(true);

        expect(mocks.refreshToken).not.toBe(oldRefreshToken);

        expect(mocks.accessToken).toBeTruthy();

        const tokenCount = db.prepare(`
            SELECT COUNT(*) AS count
            FROM auth_refresh_tokens
        `).get() as { count: number };

        expect(tokenCount.count).toBe(2);
    });

    it("revokes the session when an old refresh token is reused", async () => {
        await createSession({
            email: "admin@worksphere.local",
            role: "platform_admin",
        });

        const oldRefreshToken = mocks.refreshToken;

        await refreshSession();

        // Simulate reuse of the previously rotated token.
        mocks.refreshToken = oldRefreshToken;

        const success = await refreshSession();

        expect(success).toBe(false);

        const user = await getCurrentUser();

        expect(user).toBeNull();
    });

    it("revokes the session on logout", async () => {
        await createSession({
            email: "admin@worksphere.local",
            role: "platform_admin",
        });

        await destroySession();

        expect(mocks.accessToken).toBeNull();
        expect(mocks.refreshToken).toBeNull();

        const user = await getCurrentUser();

        expect(user).toBeNull();
    });

    it("redirects unauthenticated users to login", async () => {
        await expect(requireUser()).rejects.toThrow(
            "REDIRECT:/login"
        );
    });

    it("rejects users without the required role", async () => {
        await createSession({
            email: "admin@worksphere.local",
            role: "platform_admin",
        });

        await expect(
            requireRole(["member"])
        ).rejects.toThrow("REDIRECT:/unauthorized");
    });
});