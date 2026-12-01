import type { Request, Response } from "express";
import { addComment, listComments } from "../services/comment.service.js";

export function createCommentController(req: Request, res: Response) {
  try {
    const projectId = Number(req.params.projectId);
    const { content, taskId } = req.body;

    const comment = addComment(projectId, req.user!.email, content, taskId);
    return res.status(201).json({ success: true, data: comment });
  } catch {
    return res.status(400).json({ success: false, message: "Unable to create comment" });
  }
}

export function getCommentsController(req: Request, res: Response) {
  try {
    const comments = listComments(Number(req.params.projectId));
    return res.json({ success: true, data: comments });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to fetch comments" });
  }
}
