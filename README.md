WorkSphere

A role-based project and task management application built using Next.js, React, TypeScript, Express and SQLite.

Features

Four configured user roles: Platform Admin, Organization Owner, Project Manager and Member.

Protected application routes with server-side authorization.

Project creation, editing and deletion.

Task creation, listing, assignment and status updates.

Role-based REST APIs.

HTTP-only session cookies.

Password hashing using bcryptjs.

Input validation using Zod.

Optimistic concurrency checks on the covered frontend task update route.

Task activity tracking for covered status and assignee updates.

Automated tests using Vitest.

Docker Compose setup with Nginx reverse proxy.

Tech Stack

Next.js 16

React 19

TypeScript

Tailwind CSS

Express

SQLite

Python analytics service

Docker Compose

Nginx

Vitest

Local Frontend Setup

cd frontend
npm install
npm run dev

Open http://localhost:3000.

Configure the required authentication environment variables in the frontend .env.local file before using authenticated features.

Docker Setup

Copy .env.docker.example to .env.docker and configure required secrets and environment values.

docker compose --env-file .env.docker config --quiet
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker ps

Open http://localhost:8080.

Never commit .env.docker, .env.local, passwords, tokens or private keys.

Tests

Frontend:

cd frontend
npm ci
npm test
npm run build

Backend:

cd backend
npm ci
npm test
npm run build

Latest verified results on 2 December 2026:

Frontend: 53 tests passed.

Backend: 31 tests passed.

Total: 84 tests passed, 0 failed.

Frontend production build: passed.

Backend TypeScript build: passed.

See docs/TEST-RESULTS.md for details.

Documentation

API documentation: docs/API.md

Test results: docs/TEST-RESULTS.md

Deployment guide: docs/deployment/DEPLOYMENT-GUIDE.md

Assessment 11: docs/ASSESSMENT-11-README.md

Assessment 12: ASSESSMENT-12-README.md

Assessment 13: ASSESSMENT-13-README.md

Assessments 14 and 15: docs/ASSESSMENT-14-15-REPORT.md

Screenshots: docs/screenshots/

Current Limitations

SQLite remains the primary application database. PostgreSQL is provisioned but not integrated as the primary database.

Redis is provisioned but is not established as the primary application cache or queue store.

Frontend and backend task data use separate logical tables and update paths.

Optimistic concurrency protection has been verified on the covered frontend task update route, not universally across every backend update path.

Team Management and Settings screens are not fully connected to persistent backend data.

Complete external email delivery and retry behavior has not been verified.

Public production deployment, custom domain and HTTPS have not been completed or verified.

Not all documented incident scenarios have been executed as controlled drills.

License

Developed as part of a software development assessment.