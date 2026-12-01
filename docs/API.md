# WorkSphere API Documentation

Base URL: `http://localhost:3000`

## Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |

Authentication uses an HTTP-only session cookie.

## Projects

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/[id]` | Get project |
| PATCH | `/api/projects/[id]` | Update project |
| DELETE | `/api/projects/[id]` | Delete project |

All authenticated roles can view projects.

Only Platform Admin, Organization Owner and Project Manager can create, update or delete projects.

A project cannot be deleted while tasks reference it.

## Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/[id]` | Get task |
| PATCH | `/api/tasks/[id]` | Update task |
| DELETE | `/api/tasks/[id]` | Delete task |

### Task Permissions

- Platform Admin, Organization Owner and Project Manager can view all tasks.
- Members can view only tasks assigned to their account.
- Only managers can create and delete tasks.
- Managers can update task details and assignments.
- Members can update the status of their own assigned tasks only.
- Task creation requires an existing project.
- Task assignment must reference a configured member account.

Task assignment is stored in the SQLite database using the `assigned_to` field.

## Team Members

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/team/members` | List configured assignable members |

Only Platform Admin, Organization Owner and Project Manager can access this endpoint.

The endpoint returns configured member accounts for task assignment. It does not provide complete user creation or management functionality.

## HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Invalid input |
| 401 | Authentication required |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Resource conflict |
| 500 | Internal server error |

## Validation and Security

- Zod validates incoming project and task data.
- API routes enforce authentication and authorization on the server.
- Members cannot access tasks assigned to other users.
- Members cannot modify restricted task fields.
- Malformed JSON is rejected.
- Session cookies are HTTP-only.
- Invalid requests are rejected before database writes.
- Passwords are stored as hashes, not plaintext.

## Current Limitations

- Team and Settings screens are not fully connected to persistent backend data.
- User management is based on configured accounts rather than a complete registration and administration system.