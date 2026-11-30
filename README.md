# WorkSphere

A role-based project and task management application built using Next.js, React, TypeScript and SQLite.

## Features
- Four user roles: Platform Admin, Organization Owner, Project Manager and Member.
- Protected application routes.
- Project creation, editing and deletion.
- Task listing, filtering and status updates.
- REST APIs for projects and tasks.
- Server-side authentication and authorization.
- Input validation using Zod.
- SQLite database.
- Automated tests using Vitest.

## Tech Stack
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- SQLite
- Zod
- jose
- bcryptjs
- Vitest

## Setup

Clone the repository:

    git clone https://github.com/1682003/WorkSphere.git

Open the frontend folder:

    cd WorkSphere/frontend

Install dependencies:

    npm install

Create a .env.local file in the frontend folder and configure the authentication environment variables. Refer to the environment variable names in the authentication configuration.

Start the development server:

    npm run dev

Open http://localhost:3000.

## Quality Checks

    npm test
    npm run lint
    npm run build

Latest verified results:
- 48 automated tests passed.
- ESLint passed.
- Production build passed.

## Documentation
- API details: docs/API.md
- Test results: docs/TEST-RESULTS.md

## Current Limitations
- Task assignment and individual task ownership are not implemented.
- Task creation and deletion are available through APIs but not as complete frontend workflows.
- Team and Settings screens are not fully connected to persistent backend data.

## License
Developed as part of a software development assessment.
