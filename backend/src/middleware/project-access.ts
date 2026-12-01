import { Request, Response, NextFunction } from "express";
import db from "../database/db.js";

export function projectAccess(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const projectId = Number(req.params.projectId);

  if (!Number.isSafeInteger(projectId) || projectId < 1) {
    res.status(400).json({
      success: false,
      message: "Invalid project ID.",
    });
    return;
  }

  const project = db.prepare(`
    SELECT organization_id FROM api_projects WHERE id = ?
  `).get(projectId) as { organization_id: number } | undefined;

  if (!project) {
    res.status(404).json({
      success: false,
      message: "Project not found.",
    });
    return;
  }

  if (req.user?.role === "platform_admin") {
    next();
    return;
  }

  const membership = db.prepare(`
    SELECT 1 FROM organization_members
    WHERE organization_id = ? AND email = ?
  `).get(project.organization_id, req.user!.email);

  if (!membership) {
    res.status(403).json({
      success: false,
      message: "Access denied to this project.",
    });
    return;
  }

  next();
}
