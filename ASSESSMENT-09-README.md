# Assessment 09 — Docker and Environment Setup

## Overview
WorkSphere is containerized using Docker Compose.

## Services
- Frontend: Next.js, port 3000
- Backend: Express API, port 4000
- Analytics: FastAPI, port 8000
- PostgreSQL: port 5432, internal network
- Redis: port 6379, internal network

## Requirements
- Docker Desktop
- Docker Compose

## Configuration
1. Copy `.env.docker.example` to `.env.docker`.
2. Replace all placeholder secrets with strong unique values.
3. Never commit `.env.docker`.
4. Validate configuration:

   docker compose --env-file .env.docker config --quiet

## Start the application

    docker compose --env-file .env.docker up --build -d

## Check services

    docker compose --env-file .env.docker ps

## View logs

    docker compose --env-file .env.docker logs --tail 100

## Health endpoints
- Backend: http://localhost:4000/api/v1/health
- Analytics: http://localhost:8000/health
- Frontend: http://localhost:3000

## Persistence and networking
Docker named volumes persist backend SQLite data, PostgreSQL data, and Redis data.
The frontend and backend communicate through Docker networks.
PostgreSQL and Redis are not published to host ports.

## Architecture notes and current limitations
- The backend currently uses SQLite for application data. PostgreSQL is provisioned as a separate infrastructure service but is not yet connected to the backend application.
- Redis is provisioned with password protection and persistent storage but is not yet integrated into the application's job queue.
- The background worker currently starts within the backend process; it is not a separately deployed worker container.
- Email and S3 integrations require real provider credentials to perform external operations.

These are current implementation boundaries and should not be interpreted as completed integrations.

## Stop services

    docker compose --env-file .env.docker down

To also delete persistent volumes (this permanently removes stored container data):

    docker compose --env-file .env.docker down -v
