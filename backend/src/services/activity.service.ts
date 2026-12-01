import { getProjectActivity } from "../repositories/activity.repository.js";

export function listProjectActivity(projectId: number) {
  return getProjectActivity(projectId);
}
