# Assessment 04 – Authentication and Authorization

## Overview
WorkSphere implements password-based authentication, short-lived access tokens, refresh-token rotation, session revocation, role-based authorization and organization-level access checks.

## Authentication
- Passwords are verified using bcrypt.
- Access tokens are signed using HS256.
- Access token lifetime: 15 minutes.
- Refresh token lifetime: 7 days.
- Refresh tokens are generated using cryptographically secure random bytes.
- Only SHA-256 hashes of refresh tokens are stored in SQLite.
- Cookies use HttpOnly and SameSite=Lax.
- Secure cookies are enabled in production.

## Refresh Token Rotation
Every successful refresh invalidates the previous refresh token and creates a new one.
Reuse of an already-used refresh token revokes its associated session.
Refresh operations use an immediate SQLite transaction to reduce concurrent rotation races.

## Logout and Revocation
Logout revokes the frontend session and clears authentication cookies.
The frontend checks session status against its SQLite session database.

Important architecture limitation:
The Express backend currently verifies JWT signatures and claims independently. It does not query the frontend session database for revocation status. Therefore, an already-issued backend access token may remain usable until its 15-minute expiry, even after frontend logout.

## Authorization
Backend authorization is enforced through Express middleware and controller checks.
- Platform administrators can access organizations.
- Organization membership is checked before accessing organization resources.
- Project access is checked through the project's organization.
- Team access is checked through the team's organization.
- Elevated roles can create and manage projects, teams and milestones.
- Regular members can update only tasks assigned to their own email.
- Task and milestone operations verify their parent project relationship.

## Tenant Isolation
Organization, project and team access middleware verify organization membership.
Task creation verifies milestone ownership and assignee membership.
Task status updates verify that the task belongs to the requested project.

## Configuration
Frontend environment variables:
- AUTH_SECRET
- ADMIN_EMAIL and ADMIN_PASSWORD_HASH_B64
- OWNER_EMAIL and OWNER_PASSWORD_HASH_B64
- MANAGER_EMAIL and MANAGER_PASSWORD_HASH_B64
- MEMBER_EMAIL and MEMBER_PASSWORD_HASH_B64

Backend environment variables:
- AUTH_SECRET
- DB_PATH
- PORT

Secrets must remain in local environment files and must never be committed.

## Testing
Frontend authentication tests cover:
- Valid and invalid credentials
- Unknown users
- Session creation
- Authenticated user retrieval
- Missing sessions
- Refresh-token rotation
- Refresh-token reuse detection
- Logout revocation
- Role restrictions

Backend API tests cover authentication, role authorization, input validation and API responses.

## Design Decisions and Limitations
The frontend and backend currently use separate SQLite databases.
The backend trusts the role claim in a valid signed JWT rather than loading the user's role from a central user database.
Immediate cross-service token revocation and centralized user management are not implemented.
