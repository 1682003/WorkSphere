import { Request, Response, NextFunction } from "express";
import { jwtVerify } from "jose";
import { env } from "../config/env.js";

export type UserRole =
  | "platform_admin"
  | "organization_owner"
  | "project_manager"
  | "member";

export interface AuthUser {
  email: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

const allowedRoles: UserRole[] = [
  "platform_admin",
  "organization_owner",
  "project_manager",
  "member",
];

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.cookies?.worksphere_session;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(env.authSecret),
      { algorithms: ["HS256"] }
    );

    const email = payload.email;
    const role = payload.role;

    if (
      typeof email !== "string" ||
      typeof role !== "string" ||
      payload.sub !== email ||
      !allowedRoles.includes(role as UserRole)
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }

    req.user = {
      email,
      role: role as UserRole,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired session.",
    });
  }
}

export function authorize(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to perform this action.",
      });
      return;
    }

    next();
  };
}
