import { createComment, getComments } from "../repositories/comment.repository.js";

export function addComment(projectId: number, email: string, content: string, taskId?: number) {
  return createComment(projectId, email, content, taskId);
}

export function listComments(projectId: number) {
  return getComments(projectId);
}
