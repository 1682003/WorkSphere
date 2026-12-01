import { Request, Response, NextFunction } from "express";
import * as service from "../services/task.service.js";

export function create(req: Request, res: Response, next: NextFunction) {
  try {
    const task = service.createTask({
      projectId: Number(req.params.projectId),
      milestoneId: req.body.milestoneId ?? null,
      title: req.body.title,
      description: req.body.description,
      assignedTo: req.body.assignedTo?.toLowerCase() ?? null,
      priority: req.body.priority,
      dueDate: req.body.dueDate ?? null,
      createdBy: req.user!.email,
    });

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    if (error instanceof Error &&
      ["INVALID_MILESTONE", "ASSIGNEE_NOT_MEMBER"].includes(error.message)) {
      res.status(400).json({
        success: false,
        message: error.message === "INVALID_MILESTONE"
          ? "Milestone does not belong to this project."
          : "Assignee is not a member of this organization.",
      });
      return;
    }
    next(error);
  }
}

export function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({
      success: true,
      data: service.listTasks(Number(req.params.projectId)),
    });
  } catch (error) {
    next(error);
  }
}

export function updateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const task = service.getTask(Number(req.params.taskId));

    if (!task || task.project_id !== Number(req.params.projectId)) {
      res.status(404).json({ success: false, message: "Task not found." });
      return;
    }

    const elevated = ["platform_admin", "organization_owner", "project_manager"]
      .includes(req.user!.role);

    if (!elevated && task.assigned_to !== req.user!.email) {
      res.status(403).json({
        success: false,
        message: "You can only update tasks assigned to you.",
      });
      return;
    }

    const updated = service.updateTaskStatus(task.id, req.body.status);
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}
