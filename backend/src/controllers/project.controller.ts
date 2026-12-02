import { Request, Response, NextFunction } from "express";
import * as service from "../services/project.service.js";

export function create(req: Request, res: Response, next: NextFunction) {
  try {
    const project = service.createProject(
      Number(req.params.organizationId),
      req.body.name,
      req.body.description,
      req.body.priority,
      req.user!.email
    );

    res.status(201).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
}

export function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({
      success: true,
      data: service.listProjects(Number(req.params.organizationId)),
    });
  } catch (error) {
    next(error);
  }
}

export function update(req: Request, res: Response, next: NextFunction) {
  try {
    const project = service.updateProject(
      Number(req.params.projectId),
      req.body
    );

    res.json({ success: true, data: project });
  } catch (error) {
    if (error instanceof Error && error.message === "PROJECT_VERSION_CONFLICT") {
      res.status(409).json({
        success: false,
        message: "Project was modified by another user. Refresh and try again.",
      });
      return;
    }

    next(error);
  }
}

export function remove(req: Request, res: Response, next: NextFunction) {
  try {
    service.deleteProject(Number(req.params.projectId));
    res.json({ success: true, message: "Project deleted successfully." });
  } catch (error) {
    next(error);
  }
}

