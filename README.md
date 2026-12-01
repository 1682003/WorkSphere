# WorkSphere

A role-based project and task management application built using Next.js, React, TypeScript and SQLite.

## Features

- Four user roles: Platform Admin, Organization Owner, Project Manager and Member.
- Protected application routes with server-side authorization.
- Project creation, editing and deletion.
- Task creation, listing and status updates.
- Task assignment to configured member accounts.
- Members can view and update only their assigned tasks.
- Role-based REST APIs for projects and tasks.
- Secure authentication using HTTP-only session cookies.
- Password hashing using bcryptjs.
- Input validation using Zod.
- SQLite database with task assignment support.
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

```bash
git clone https://github.com/1682003/WorkSphere.git
```

Open the frontend folder:

```bash
cd WorkSphere/frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file inside the frontend folder and configure the authentication environment variables required by the application.

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Demo Accounts

The application includes four configured demo roles. Their credentials are maintained in the local environment configuration.

Do not commit `.env.local` or production secrets to GitHub.

## Quality Checks

Run the following commands:

```bash
npm test
npm run lint
npm run build
```

Latest verified results:

- 48 automated tests passed.
- ESLint passed.
- Production build passed.

## Documentation

- API details: `docs/API.md`
- Test results: `docs/TEST-RESULTS.md`
- Screenshots: `docs/screenshots/`

## Current Limitations

- Team Management and Settings screens are not fully connected to persistent backend data.
- Task assignment currently uses configured member accounts rather than a complete database-backed user management system.
- Automated API tests use mocked dependencies; manual browser testing was also performed.

## License

Developed as part of a software development assessment.