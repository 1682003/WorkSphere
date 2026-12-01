## PostgreSQL Database

WorkSphere includes a PostgreSQL database implementation
with normalized tables, foreign keys, indexes and migrations.

### Setup

1. Install PostgreSQL.
2. Create the database:

   CREATE DATABASE worksphere_assessment03;

3. Configure DATABASE_URL in .env.
4. Run migrations:

   npm run migrate:pg

### PostgreSQL Tests

Create a separate test database:

   CREATE DATABASE worksphere_assessment03_test;

Configure DATABASE_TEST_URL in .env.

Run:

   npm run test:pg

### Documentation

- POSTGRES-DESIGN.md
- POSTGRES-TEST-RESULTS.md
- API-DOCUMENTATION.md