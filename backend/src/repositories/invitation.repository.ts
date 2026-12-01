import db from "../database/db.js";

export function createInvitation(data: {
  organizationId: number;
  email: string;
  role: string;
  token: string;
  invitedBy: string;
  expiresAt: string;
}) {
  const result = db.prepare(`
    INSERT INTO invitations
    (organization_id, email, role, token, invited_by, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    data.organizationId,
    data.email,
    data.role,
    data.token,
    data.invitedBy,
    data.expiresAt
  );

  return db.prepare(`
    SELECT id, organization_id, email, role, status, expires_at, created_at
    FROM invitations WHERE id = ?
  `).get(result.lastInsertRowid);
}

export function listInvitations(organizationId: number) {
  return db.prepare(`
    SELECT id, organization_id, email, role, status, expires_at, created_at
    FROM invitations
    WHERE organization_id = ?
    ORDER BY id DESC
  `).all(organizationId);
}

export function findInvitation(token: string) {
  return db.prepare(
    "SELECT * FROM invitations WHERE token = ?"
  ).get(token) as {
    id: number;
    organization_id: number;
    email: string;
    role: string;
    status: string;
    expires_at: string;
  } | undefined;
}

export function acceptInvitation(
  id: number,
  organizationId: number,
  email: string,
  role: string
) {
  const transaction = db.transaction(() => {
    db.prepare(`
      INSERT INTO organization_members (organization_id, email, role)
      VALUES (?, ?, ?)
      ON CONFLICT(organization_id, email)
      DO UPDATE SET role = excluded.role
    `).run(organizationId, email, role);

    db.prepare(`
      UPDATE invitations SET status = 'accepted'
      WHERE id = ?
    `).run(id);
  });

  transaction();
}
