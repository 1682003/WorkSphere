import db from "../database/db.js";

export function createTeam(
  organizationId: number,
  name: string,
  description: string,
  createdBy: string
) {
  const result = db.prepare(`
    INSERT INTO teams (organization_id, name, description, created_by)
    VALUES (?, ?, ?, ?)
  `).run(organizationId, name, description, createdBy);

  return db.prepare(
    "SELECT * FROM teams WHERE id = ?"
  ).get(result.lastInsertRowid);
}

export function listTeams(organizationId: number) {
  return db.prepare(`
    SELECT * FROM teams
    WHERE organization_id = ?
    ORDER BY id DESC
  `).all(organizationId);
}

export function addTeamMember(teamId: number, email: string) {
  const team = db.prepare(
    "SELECT organization_id FROM teams WHERE id = ?"
  ).get(teamId) as { organization_id: number } | undefined;

  if (!team) return null;

  const member = db.prepare(`
    SELECT 1 FROM organization_members
    WHERE organization_id = ? AND email = ?
  `).get(team.organization_id, email);

  if (!member) throw new Error("USER_NOT_ORGANIZATION_MEMBER");

  db.prepare(`
    INSERT INTO team_members (team_id, email)
    VALUES (?, ?)
    ON CONFLICT(team_id, email) DO NOTHING
  `).run(teamId, email);

  return db.prepare(
    "SELECT * FROM team_members WHERE team_id = ? AND email = ?"
  ).get(teamId, email);
}

export function listTeamMembers(teamId: number) {
  return db.prepare(`
    SELECT email, added_at FROM team_members
    WHERE team_id = ?
    ORDER BY email
  `).all(teamId);
}
