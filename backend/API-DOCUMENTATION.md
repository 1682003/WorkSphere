# WorkSphere REST API Documentation

Version: 1.0.0

Base URL: http://localhost:4000/api/v1

Authentication: JWT stored in worksphere_session cookie.

## 1. Health
GET /health

Checks API availability.

## 2. Authentication
GET /auth/me

Returns the authenticated user. Requires login.

## 3. Organizations
POST /organizations
GET /organizations

Create and list organizations.

## 4. Invitations
POST /invitations/:organizationId
GET /invitations/:organizationId
POST /invitations/accept

Create, list and accept organization invitations.

## 5. Teams
GET /teams/organizations/:organizationId
POST /teams/organizations/:organizationId
GET /teams/:teamId/members
POST /teams/:teamId/members

Create teams and manage team membership.

## 6. Projects
GET /projects/organizations/:organizationId
POST /projects/organizations/:organizationId
PATCH /projects/:projectId
DELETE /projects/:projectId

Create, list, update and delete projects.

## 7. Milestones
GET /projects/:projectId/milestones
POST /projects/:projectId/milestones
PATCH /projects/:projectId/milestones/:milestoneId
DELETE /projects/:projectId/milestones/:milestoneId

Manage project milestones.

## 8. Tasks
GET /projects/:projectId/tasks
POST /projects/:projectId/tasks
PATCH /projects/:projectId/tasks/:taskId/status

Create tasks, list tasks and update task status.

## 9. Comments
GET /projects/:projectId/comments
POST /projects/:projectId/comments

Create and retrieve project comments.

Example request body:

{
  "content": "Task completed successfully",
  "taskId": 1
}

## 10. Activity History
GET /projects/:projectId/activity

Returns project activity history.

## Authorization

- Authentication is required for protected endpoints.
- Organization and project access is checked through membership.
- Platform administrators have elevated access.
- Project creation, milestone creation and task creation are restricted to elevated roles.
- Members can update only tasks assigned to them.
- Invalid input is rejected through Zod validation.

## Error Responses

400 - Invalid request or validation error.
401 - Authentication required.
403 - Access denied.
404 - Resource not found.
500 - Internal server error.

## Testing

Run automated tests:

npm run test

Run TypeScript verification:

npm run build

Note: Invitation email delivery is not configured in this assessment version. Invitation tokens are returned by the API for demonstration.
