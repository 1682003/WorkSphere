import { randomBytes, createHash } from "node:crypto";
import * as repository from "../repositories/invitation.repository.js";

export function createInvitation(
  organizationId: number,
  email: string,
  role: string,
  invitedBy: string
) {
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");

  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const invitation = repository.createInvitation({
    organizationId,
    email: email.toLowerCase(),
    role,
    token: tokenHash,
    invitedBy,
    expiresAt,
  });

  return { invitation, invitationToken: rawToken };
}

export function listInvitations(organizationId: number) {
  return repository.listInvitations(organizationId);
}

export function acceptInvitation(token: string, email: string) {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const invitation = repository.findInvitation(tokenHash);

  if (!invitation || invitation.status !== "pending") {
    throw new Error("INVITATION_INVALID");
  }

  if (new Date(invitation.expires_at).getTime() <= Date.now()) {
    throw new Error("INVITATION_EXPIRED");
  }

  if (invitation.email.toLowerCase() !== email.toLowerCase()) {
    throw new Error("INVITATION_EMAIL_MISMATCH");
  }

  repository.acceptInvitation(
    invitation.id,
    invitation.organization_id,
    email.toLowerCase(),
    invitation.role
  );

  return { organizationId: invitation.organization_id };
}
