import type { Request, Response } from "express";
import { listProjectActivity } from "../services/activity.service.js";

export function getProjectActivityController(req: Request, res: Response) {
  try {
    const activity = listProjectActivity(Number(req.params.projectId));
    return res.json({ success: true, data: activity });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to fetch activity" });
  }
}
