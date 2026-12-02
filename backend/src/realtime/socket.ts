import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { jwtVerify } from "jose";
import { env } from "../config/env.js";

let io: Server | undefined;

const allowedRoles = [
  "platform_admin",
  "organization_owner",
  "project_manager",
  "member",
];

export function initializeRealtime(server: HttpServer) {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie || "";

      const cookie = cookieHeader
        .split(";")
        .map(value => value.trim())
        .find(value => value.startsWith("worksphere_session="));

      if (!cookie) {
        return next(new Error("Authentication required."));
      }

      const token = decodeURIComponent(
        cookie.substring("worksphere_session=".length)
      );

      const verified = await jwtVerify(
        token,
        new TextEncoder().encode(env.authSecret),
        { algorithms: ["HS256"] }
      );

      const email = verified.payload.email;
      const role = verified.payload.role;

      if (
        typeof email !== "string" ||
        typeof role !== "string" ||
        verified.payload.sub !== email ||
        !allowedRoles.includes(role)
      ) {
        return next(new Error("Invalid authentication identity."));
      }

      socket.data.email = email;
      socket.data.role = role;

      next();
    } catch {
      next(new Error("Invalid or expired authentication."));
    }
  });

  io.on("connection", socket => {
    const email = socket.data.email as string;

    socket.join(`user:${email}`);

    socket.emit("realtime:connected", {
      success: true,
    });
  });

  return io;
}

export function emitUserEvent(
  email: string | null | undefined,
  event: string,
  payload: Record<string, unknown>
) {
  if (!io || !email) return;

  io.to(`user:${email}`).emit(event, payload);
}

export function closeRealtime(): Promise<void> {
  return new Promise(resolve => {
    if (!io) {
      resolve();
      return;
    }

    const current = io;
    io = undefined;

    current.close(() => resolve());
  });
}
