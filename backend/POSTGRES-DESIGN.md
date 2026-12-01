# WorkSphere PostgreSQL Database Design

## Overview

WorkSphere uses PostgreSQL for a normalized,
multi-tenant relational database design.

## Database Tables

1. users
2. organizations
3. organization_memberships
4. projects
5. tasks
6. comments
7. attachments
8. audit_events
9. schema_migrations

## Database Relationships

- One organization can have multiple members.
- One user can belong to multiple organizations.
- One organization can have multiple projects.
- One project can contain multiple tasks.
- One task can contain multiple comments.
- One task can contain multiple attachments.
- Organizations can have multiple audit events.

## Data Integrity

- Primary keys uniquely identify records.
- Foreign keys enforce valid relationships.
- Unique constraints prevent duplicate memberships.
- Check constraints validate roles, statuses and priorities.
- Case-insensitive email uniqueness is enforced using an index.

## Multi-Tenant Isolation

Organization IDs are included in project and task relationships.

Composite foreign keys prevent tasks from referencing projects
belonging to another organization.

Repository queries also filter records using organization IDs.

## Transactions

Organization creation uses a database transaction.

If an operation fails, the transaction is rolled back.

## Audit Events

Audit events use a unique event key per organization.

ON CONFLICT DO NOTHING supports safe handling of duplicate events.

## Attachments

The attachments table stores file metadata and storage keys.
Actual file contents are intended to be stored separately.

## Migrations

Database schema changes are managed through SQL migration files.

Applied migrations are tracked in schema_migrations.