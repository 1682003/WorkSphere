# WorkSphere API Documentation

Base URL: http://localhost:3000

## Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Get current user |

Authentication uses an HTTP-only session cookie.

## Projects

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/projects | List projects |
| POST | /api/projects | Create project |
| GET | /api/projects/[id] | Get project |
| PATCH | /api/projects/[id] | Update project |
| DELETE | /api/projects/[id] | Delete project |

All authenticated roles can view projects.

Only Platform Admin, Organization Owner and Project Manager can create, update or delete projects.

A project cannot be deleted while tasks reference it.

## Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | List tasks |
| POST | /api/tasks | Create task |
| GET | /api/tasks/[id] | Get task |
| PATCH | /api/tasks/[id] | Update task |
| DELETE | /api/tasks/[id] | Delete task |

All authenticated roles can view tasks.

Only Platform Admin, Organization Owner and Project Manager can create, update or delete tasks.

Task creation requires an existing project.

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
- API routes check authentication and permissions on the server.
- Malformed JSON is rejected.
- Session cookies are HTTP-only.
- Invalid requests are rejected before database writes.

## Current Limitations

Task assignment and individual member ownership are not implemented.
