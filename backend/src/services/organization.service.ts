import * as repository from "../repositories/organization.repository.js";

export function createOrganization(
  name: string,
  description: string,
  ownerEmail: string
) {
  return repository.createOrganization(name, description, ownerEmail);
}

export function getOrganizations(email: string, role: string) {
  return repository.getOrganizations(email, role);
}
