import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

export type UserRole =
  | "platform_admin"
  | "organization_owner"
  | "project_manager"
  | "member";

export interface AuthUser {
  email: string;
  role: UserRole;
}

const COOKIE_NAME = "worksphere_session";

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
        ? Buffer.from(process.env.ADMIN_PASSWORD_HASH_B64, "base64").toString("utf8")
        : undefined,
    },

    [process.env.OWNER_EMAIL?.trim().toLowerCase() || "owner@worksphere.local"]: {
      role: "organization_owner",
      passwordHash: process.env.OWNER_PASSWORD_HASH_B64
        ? Buffer.from(process.env.OWNER_PASSWORD_HASH_B64, "base64").toString("utf8")
        : undefined,
    },

    [process.env.MANAGER_EMAIL?.trim().toLowerCase() || "manager@worksphere.local"]: {
      role: "project_manager",
      passwordHash: process.env.MANAGER_PASSWORD_HASH_B64
        ? Buffer.from(process.env.MANAGER_PASSWORD_HASH_B64, "base64").toString("utf8")
        : undefined,
    },

    [process.env.MEMBER_EMAIL?.trim().toLowerCase() || "member@worksphere.local"]: {
      role: "member",
      passwordHash: process.env.MEMBER_PASSWORD_HASH_B64
        ? Buffer.from(process.env.MEMBER_PASSWORD_HASH_B64, "base64").toString("utf8")
        : undefined,
    },
  };
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<AuthUser | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const account = getAccounts()[normalizedEmail];

  if (!account?.passwordHash) return null;

  const validPassword = await bcrypt.compare(
    password,
    account.passwordHash
  );

  if (!validPassword) return null;

  return {
    email: normalizedEmail,
    role: account.role,
  };
}

export async function createSession(user: AuthUser) {
  const token = await new SignJWT({
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.email)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) return null;

    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
    });

    const email = payload.email;
    const role = payload.role;
    const subject = payload.sub;

    if (
      typeof email !== "string" ||
      typeof role !== "string" ||
      subject !== email
    ) {
      return null;
    }

    const account = getAccounts()[email];

    if (!account || account.role !== role) {
      return null;
    }

    return {
      email,
      role: account.role,
    };
  } catch {
    return null;
  }
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) redirect("/login");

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