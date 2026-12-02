# Assessment 13 - API Documentation

## Objective
OpenAPI and Swagger documentation for WorkSphere Node.js and FastAPI services.

## Node.js Backend
- Swagger UI: http://localhost:4000/api-docs
- OpenAPI JSON: http://localhost:4000/api-docs.json
- API version: /api/v1
- Authentication: worksphere_session JWT cookie
- Rate limit: 300 requests per 15 minutes per IP by default.

## FastAPI Analytics
- Swagger UI: http://localhost:8001/docs
- OpenAPI JSON: http://localhost:8001/openapi.json
- Authentication: X-Service-API-Key

## Documented Features
- Authentication and authorization
- Organizations, projects, tasks and milestones
- Teams and invitations
- Comments and activity
- Notification pagination
- Integrations and storage
- Signed inbound webhooks
- Dead-letter jobs
- API versioning and rate limits

## Pagination
- Default page: 1
- Default limit: 20
- Maximum limit: 100
- Response includes total and totalPages.

## Common HTTP Responses
- 400: Invalid input
- 401: Authentication required
- 403: Insufficient permissions
- 404: Resource not found
- 409: Version conflict
- 429: Rate limit exceeded
- 500: Internal server error

## Run Node.js Backend
cd backend
npm install
npm run dev

## Run FastAPI
cd analytics-service
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8001

## Automated Tests
- Node.js build successful.
- Node.js: 31 tests passed across 5 files.
- FastAPI: 10 tests passed.

## Security
- JWT authentication for protected Node.js routes.
- Webhook signature verification.
- API key authentication for protected analytics endpoint.
- Generic error responses without stack traces or secrets.
- Never commit environment files, credentials or database files.
