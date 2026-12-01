import db from "../database/db.js";

export function createOrganization(
  name: string,
  description: string,
  ownerEmail: string
) {
  const create = db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO organizations (name, description, owner_email)
      VALUES (?, ?, ?)
    `).run(name, description, ownerEmail);

    const id = Number(result.lastInsertRowid);

    db.prepare(`
      INSERT INTO organization_members (organization_id, email, role)
      VALUES (?, ?, ?)
    `).run(id, ownerEmail, "organization_owner");

    return db.prepare(
      "SELECT * FROM organizations WHERE id = ?"
    ).get(id);
  });

  return create();
}

export function getOrganizations(email: string, role: string) {
  if (role === "platform_admin") {
    return db.prepare(
      "SELECT * FROM organizations ORDER BY id DESC"
    ).all();
  }

  return db.prepare(`
    SELECT o.* FROM organizations o
    INNER JOIN organization_members m
    ON o.id = m.organization_id
    WHERE m.email = ?
    ORDER BY o.id DESC
  `).all(email);
}

export function isOrganizationMember(id: number, email: string) {
  return Boolean(db.prepare(`
    SELECT 1 FROM organization_members
    WHERE organization_id = ? AND email = ?
  `).get(id, email));
}
