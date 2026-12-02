# Assessment 07 — Real-Time Updates and Background Jobs

## Overview
Implements real-time task/project updates and persistent background job processing.

## Architecture
- Express.js API
- Socket.IO real-time communication
- SQLite persistent job queue
- Background worker
- Dead-letter job handling
- Idempotent notification processing
- Analytics snapshots

## Job Types

### notification
Creates an in-app notification.

### analytics.rebuild
Recalculates task statistics for a project.

## Job Lifecycle
queued → processing → completed

Failed jobs are retried with increasing delays. Jobs exceeding their maximum attempts move to dead_letter.

## API Endpoints

### Health
GET /api/v1/health

### Notifications
GET /api/v1/notifications

PATCH /api/v1/notifications/:id/read

### Dead-letter Jobs
GET /api/v1/jobs/dead-letter

POST /api/v1/jobs/dead-letter/:id/retry

Notification endpoints require authentication. Dead-letter endpoints require platform_admin authorization.

## Real-Time Events
- realtime:connected
- task:updated
- project:updated

Socket.IO authenticates using the worksphere_session cookie.

## Reliability
- Persistent SQLite job storage
- Unique job keys for enqueue deduplication
- Atomic job claiming
- 30-second processing leases
- Recovery of expired processing jobs
- Configurable retry attempts
- Dead-letter handling
- Idempotent notification inserts
- Analytics UPSERT operations
- Transactional task/project creation and job enqueue

## Run Locally

Install dependencies:

npm install

Start backend:

npm run dev

The worker starts with the backend server.

## Build and Tests

npm run build

npm test

## Limitations
- SQLite is used instead of Redis/BullMQ.
- Worker runs in the backend process.
- Socket.IO events are transient.
- Notifications are stored in-app; external email delivery is not implemented.
- Exactly-once execution of arbitrary external side effects is not guaranteed.

