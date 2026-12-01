import { Request, Response, NextFunction } from "express";
import * as service from "../services/milestone.service.js";

export function create(req: Request, res: Response, next: NextFunction) {
  try {
    const milestone = service.createMilestone(
      Number(req.params.projectId),
      req.body.name,
      req.body.description,
      req.body.dueDate ?? null,
      req.body.status
    );

    res.status(201).json({ success: true, data: milestone });
  } catch (error) {
    next(error);
  }
}

export function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({
      success: true,
      data: service.listMilestones(Number(req.params.projectId)),
    });
  } catch (error) {
    next(error);
  }
}

export function update(req: Request, res: Response, next: NextFunction) {
  try {
    const milestone = service.getMilestone(Number(req.params.milestoneId));

    if (!milestone || milestone.project_id !== Number(req.params.projectId)) {
      res.status(404).json({ success: false, message: "Milestone not found." });
      return;
    }

    const result = service.updateMilestone(milestone.id, req.body);

    if (!result) {
      res.status(400).json({ success: false, message: "No valid fields supplied." });
      return;
    }

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const milestone = service.getMilestone(Number(req.params.milestoneId));

    if (!milestone || milestone.project_id !== Number(req.params.projectId)) {
      res.status(404).json({ success: false, message: "Milestone not found." });
      return;
    }

    service.deleteMilestone(milestone.id);
    res.json({ success: true, message: "Milestone deleted successfully." });
  } catch (error) {
    next(error);
  }
}
