import db from "../database/db.js";
import * as repository from "../repositories/project.repository.js";
import { enqueueJob } from "../jobs/queue.js";
import { emitUserEvent } from "../realtime/socket.js";

export function createProject(
  organizationId: number,
  name: string,
  description: string,
  priority: string,
  createdBy: string
) {
  const project = db.transaction(() => {
    const created = repository.createProject(
      organizationId,
      name,
      description,
      priority,
      createdBy
    );

    enqueueJob(
      "notification",
      {
        recipientEmail: createdBy,
        eventType: "project.created",
        message: `Project created: ${name}`,
        entityId: created?.id,
      },
      `project-created:${created?.id}:${createdBy}`
    );

    if (created?.id) {
      enqueueJob(
        "analytics.rebuild",
        { projectId: created.id },
        `analytics:project:${created.id}`
      );
    }

    return created;
  })();

  emitUserEvent(createdBy, "project:updated", {
    type: "project.created",
    projectId: project?.id,
    organizationId,
  });

  return project;
}

export const listProjects = repository.listProjects;
export const getProject = repository.getProject;
export const deleteProject = repository.deleteProject;

export function updateProject(id: number, data: Record<string, unknown>) {
  const project = db.transaction(() => {
    const updated = repository.updateProject(id, data);

    if (updated) {
      enqueueJob(
        "analytics.rebuild",
        { projectId: id },
        `analytics:project:${id}`
      );
    }

    return updated;
  })();

  const owner = project as { created_by?: string } | undefined;

  emitUserEvent(owner?.created_by, "project:updated", {
    type: "project.updated",
    projectId: id,
  });

  return project;
}
