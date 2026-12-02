import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

import {
    createHash,
    randomBytes,
    randomUUID,
} from "node:crypto";

import db from "./auth-db";

export type UserRole =
    | "platform_admin"
    | "organization_owner"
    | "project_manager"
    | "member";

export interface AuthUser {
    email: string;
    role: UserRole;
}

const ACCESS_COOKIE = "worksphere_session";
const REFRESH_COOKIE = "worksphere_refresh";

const ACCESS_TOKEN_SECONDS = 15 * 60;
const REFRESH_TOKEN_SECONDS = 7 * 24 * 60 * 60;

const allowedRoles: UserRole[] = [
    "platform_admin",
    "organization_owner",
    "project_manager",
    "member",
];

function getSecret() {
    const secret = process.env.AUTH_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error("Authentication configuration is invalid.");
    }

    return new TextEncoder().encode(secret);
}

function getAccounts(): Record<
    string,
    { role: UserRole; passwordHash?: string }
> {
    return {
        [process.env.ADMIN_EMAIL?.trim().toLowerCase() || "admin@worksphere.local"]: {
            role: "platform_admin",
            passwordHash: process.env.ADMIN_PASSWORD_HASH_B64
                ? Buffer.from(
                    process.env.ADMIN_PASSWORD_HASH_B64,
                    "base64"
                ).toString("utf8")
                : undefined,
        },

        [process.env.OWNER_EMAIL?.trim().toLowerCase() || "owner@worksphere.local"]: {
            role: "organization_owner",
            passwordHash: process.env.OWNER_PASSWORD_HASH_B64
                ? Buffer.from(
                    process.env.OWNER_PASSWORD_HASH_B64,
                    "base64"
                ).toString("utf8")
                : undefined,
        },

        [process.env.MANAGER_EMAIL?.trim().toLowerCase() || "manager@worksphere.local"]: {
            role: "project_manager",
            passwordHash: process.env.MANAGER_PASSWORD_HASH_B64
                ? Buffer.from(
                    process.env.MANAGER_PASSWORD_HASH_B64,
                    "base64"
                ).toString("utf8")
                : undefined,
        },

        [process.env.MEMBER_EMAIL?.trim().toLowerCase() || "member@worksphere.local"]: {
            role: "member",
            passwordHash: process.env.MEMBER_PASSWORD_HASH_B64
                ? Buffer.from(
                    process.env.MEMBER_PASSWORD_HASH_B64,
                    "base64"
                ).toString("utf8")
                : undefined,
        },
    };
}

function hashToken(token: string) {
    return createHash("sha256")
        .update(token)
        .digest("hex");
}

function getCookieOptions(maxAge: number) {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax" as const,
        path: "/",
        maxAge,
    };
}

async function createAccessToken(
    user: AuthUser,
    sessionId: string
) {
    return new SignJWT({
        email: user.email,
        role: user.role,
        sid: sessionId,
    })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(user.email)
        .setIssuedAt()
        .setJti(randomUUID())
        .setExpirationTime(`${ACCESS_TOKEN_SECONDS}s`)
        .sign(getSecret());
}

export async function authenticateUser(
    email: string,
    password: string
): Promise<AuthUser | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const account = getAccounts()[normalizedEmail];

    if (!account?.passwordHash) {
        return null;
    }

    const validPassword = await bcrypt.compare(
        password,
        account.passwordHash
    );

    if (!validPassword) {
        return null;
    }

    return {
        email: normalizedEmail,
        role: account.role,
    };
}

export async function createSession(user: AuthUser) {
    const sessionId = randomUUID();

    const refreshToken = randomBytes(48).toString("base64url");
    const refreshHash = hashToken(refreshToken);

    const now = Date.now();

    const sessionExpiry = new Date(
        now + REFRESH_TOKEN_SECONDS * 1000
    ).toISOString();

    const accessToken = await createAccessToken(
        user,
        sessionId
    );

    const createSessionTransaction = db.transaction(() => {
        db.prepare(`
            INSERT INTO auth_sessions (
                id,
                email,
                role,
                expires_at
            )
            VALUES (?, ?, ?, ?)
        `).run(
            sessionId,
            user.email,
            user.role,
            sessionExpiry
        );

        db.prepare(`
            INSERT INTO auth_refresh_tokens (
                token_hash,
                session_id,
                expires_at
            )
            VALUES (?, ?, ?)
        `).run(
            refreshHash,
            sessionId,
            sessionExpiry
        );
    });

    createSessionTransaction();

    const cookieStore = await cookies();

    cookieStore.set(
        ACCESS_COOKIE,
        accessToken,
        getCookieOptions(ACCESS_TOKEN_SECONDS)
    );

    cookieStore.set(
        REFRESH_COOKIE,
        refreshToken,
        getCookieOptions(REFRESH_TOKEN_SECONDS)
    );
}

export async function refreshSession(): Promise<boolean> {
    const cookieStore = await cookies();

    const oldToken = cookieStore.get(REFRESH_COOKIE)?.value;

    if (!oldToken) {
        return false;
    }

    const oldHash = hashToken(oldToken);

    const newToken = randomBytes(48).toString("base64url");
    const newHash = hashToken(newToken);

    const now = new Date().toISOString();

    const result = db.transaction(() => {
        const record = db.prepare(`
            SELECT
                t.token_hash,
                t.session_id,
                t.expires_at AS token_expires,
                t.used_at,
                s.email,
                s.role,
                s.expires_at AS session_expires,
                s.revoked_at
            FROM auth_refresh_tokens t
            JOIN auth_sessions s
                ON s.id = t.session_id
            WHERE t.token_hash = ?
        `).get(oldHash) as {
            token_hash: string;
            session_id: string;
            token_expires: string;
            used_at: string | null;
            email: string;
            role: string;
            session_expires: string;
            revoked_at: string | null;
        } | undefined;

        if (!record) {
            return null;
        }

        // A previously used token indicates possible token reuse.
        if (record.used_at) {
            db.prepare(`
                UPDATE auth_sessions
                SET revoked_at = ?
                WHERE id = ?
            `).run(now, record.session_id);

            return null;
        }

        if (
            record.revoked_at ||
            new Date(record.token_expires).getTime() <= Date.now() ||
            new Date(record.session_expires).getTime() <= Date.now()
        ) {
            return null;
        }

        if (!allowedRoles.includes(record.role as UserRole)) {
            return null;
        }

        const update = db.prepare(`
            UPDATE auth_refresh_tokens
            SET used_at = ?
            WHERE token_hash = ?
            AND used_at IS NULL
        `).run(now, oldHash);

        if (update.changes !== 1) {
            db.prepare(`
                UPDATE auth_sessions
                SET revoked_at = ?
                WHERE id = ?
            `).run(now, record.session_id);

            return null;
        }

        db.prepare(`
            INSERT INTO auth_refresh_tokens (
                token_hash,
                session_id,
                expires_at
            )
            VALUES (?, ?, ?)
        `).run(
            newHash,
            record.session_id,
            record.session_expires
        );

        return {
            sessionId: record.session_id,
            user: {
                email: record.email,
                role: record.role as UserRole,
            },
            expiresAt: record.session_expires,
        };
       }).immediate();

    if (!result) {
        return false;
    }

    const accessToken = await createAccessToken(
        result.user,
        result.sessionId
    );

    cookieStore.set(
        ACCESS_COOKIE,
        accessToken,
        getCookieOptions(ACCESS_TOKEN_SECONDS)
    );

    const remainingSeconds = Math.max(
        0,
        Math.floor(
            (new Date(result.expiresAt).getTime() - Date.now()) / 1000
        )
    );

    cookieStore.set(
        REFRESH_COOKIE,
        newToken,
        getCookieOptions(remainingSeconds)
    );

    return true;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
    try {
        const cookieStore = await cookies();

        const token = cookieStore.get(ACCESS_COOKIE)?.value;

        if (!token) {
            return null;
        }

        const { payload } = await jwtVerify(
            token,
            getSecret(),
            { algorithms: ["HS256"] }
        );

        const email = payload.email;
        const role = payload.role;
        const sessionId = payload.sid;

        if (
            typeof email !== "string" ||
            typeof role !== "string" ||
            typeof sessionId !== "string" ||
            payload.sub !== email ||
            !allowedRoles.includes(role as UserRole)
        ) {
            return null;
        }

        const account = getAccounts()[email];

        if (!account || account.role !== role) {
            return null;
        }

        const session = db.prepare(`
            SELECT id
            FROM auth_sessions
            WHERE id = ?
            AND email = ?
            AND role = ?
            AND revoked_at IS NULL
            AND expires_at > ?
        `).get(
            sessionId,
            email,
            role,
            new Date().toISOString()
        );

        if (!session) {
            return null;
        }

        return {
            email,
            role: role as UserRole,
        };
    } catch {
        return null;
    }
}

export async function destroySession() {
    const cookieStore = await cookies();

    const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

    const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;

    let sessionId: string | null = null;

    if (refreshToken) {
        const record = db.prepare(`
            SELECT session_id
            FROM auth_refresh_tokens
            WHERE token_hash = ?
        `).get(hashToken(refreshToken)) as {
            session_id: string;
        } | undefined;

        if (record) {
            sessionId = record.session_id;
        }
    }

    // Fallback: identify the session from the access token.
    if (!sessionId && accessToken) {
        try {
            const { payload } = await jwtVerify(
                accessToken,
                getSecret(),
                { algorithms: ["HS256"] }
            );

            if (typeof payload.sid === "string") {
                sessionId = payload.sid;
            }
        } catch {
            // Invalid tokens cannot identify a session.
        }
    }

    if (sessionId) {
        db.prepare(`
            UPDATE auth_sessions
            SET revoked_at = ?
            WHERE id = ?
            AND revoked_at IS NULL
        `).run(new Date().toISOString(), sessionId);
    }

    cookieStore.delete(ACCESS_COOKIE);
    cookieStore.delete(REFRESH_COOKIE);
}

export async function requireUser(): Promise<AuthUser> {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    return user;
}

export async function requireRole(
    allowedRoles: UserRole[]
): Promise<AuthUser> {
    const user = await requireUser();

    if (!allowedRoles.includes(user.role)) {
        redirect("/unauthorized");
    }

    return user;
}

export function getAssignableMembers(): AuthUser[] {
    return Object.entries(getAccounts())
        .filter(([, account]) => account.role === "member")
        .map(([email, account]) => ({
            email,
            role: account.role,
        }));
}