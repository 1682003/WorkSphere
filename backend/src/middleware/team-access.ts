import type { Request, Response, NextFunction } from "express";
import db from "../database/db.js";

export function teamAccess(req: Request, res: Response, next: NextFunction) {
  const teamId = Number(req.params.teamId);

  if (!Number.isSafeInteger(teamId) || teamId < 1) {
    res.status(400).json({ success: false, message: "Invalid team ID." });
    return;
  }

  const team = db.prepare(
    "SELECT organization_id FROM teams WHERE id = ?"
  ).get(teamId) as { organization_id: number } | undefined;

  if (!team) {
    res.status(404).json({ success: false, message: "Team not found." });
    return;
  }

  if (req.user?.role === "platform_admin") {
    next();
    return;
  }

  const membership = db.prepare(`
    SELECT 1 FROM organization_members
    WHERE organization_id = ? AND email = ?
  `).get(team.organization_id, req.user!.email);

  if (!membership) {
    res.status(403).json({ success: false, message: "Access denied to this team." });
    return;
  }

  next();
}
