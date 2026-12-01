import * as repository from "../repositories/project.repository.js";

export function createProject(
  organizationId: number,
  name: string,
  description: string,
  priority: string,
  createdBy: string
) {
  return repository.createProject(
    organizationId, name, description, priority, createdBy
  );
}

export const listProjects = repository.listProjects;
export const updateProject = repository.updateProject;
export const deleteProject = repository.deleteProject;
export const getProject = repository.getProject;
