import db from "../database/db.js";
import * as repository from "../repositories/task.repository.js";
import { enqueueJob } from "../jobs/queue.js";
import { emitUserEvent } from "../realtime/socket.js";

export function createTask(data: {
  projectId: number;
  milestoneId: number | null;
  title: string;
  description: string;
  assignedTo: string | null;
  priority: string;
  dueDate: string | null;
  createdBy: string;
}) {
  const task = db.transaction(() => {
    const created = repository.createTask(data);

    if (data.assignedTo && data.assignedTo !== data.createdBy) {
      enqueueJob(
        "notification",
        {
          recipientEmail: data.assignedTo,
          eventType: "task.assigned",
          message: `You have been assigned: ${data.title}`,
          entityId: created?.id,
        },
        `task-assigned:${created?.id}:${data.assignedTo}`
      );
    }

    enqueueJob(
      "analytics.rebuild",
      { projectId: data.projectId },
      `analytics:project:${data.projectId}`
    );

    return created;
  })();

  const event = {
    type: "task.created",
    taskId: task?.id,
    projectId: data.projectId,
  };

  emitUserEvent(data.createdBy, "task:updated", event);

  if (data.assignedTo && data.assignedTo !== data.createdBy) {
    emitUserEvent(data.assignedTo, "task:updated", event);
  }

  return task;
}

export const listTasks = repository.listTasks;
export const getTask = repository.getTask;

export function updateTaskStatus(id: number, status: string) {
  const task = db.transaction(() => {
    const updated = repository.updateTaskStatus(id, status);

    if (updated) {
      enqueueJob(
        "analytics.rebuild",
        { projectId: updated.project_id },
        `analytics:project:${updated.project_id}`
      );
    }

    return updated;
  })();

  if (task) {
    const event = {
      type: "task.status_updated",
      taskId: id,
      projectId: task.project_id,
      status,
    };

    emitUserEvent(task.assigned_to, "task:updated", event);
  }

  return task;
}
