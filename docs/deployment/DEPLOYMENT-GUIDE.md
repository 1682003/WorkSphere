# WorkSphere Deployment Guide

## Local environment
Run the application using Docker Compose and the local environment file.

## Staging
Staging requires:
- A Linux server with Docker and Docker Compose.
- STAGING_HOST
- STAGING_USER
- STAGING_SSH_KEY
- A securely configured server environment file.
- Access to published GHCR images.

## Production
Production requires:
- A separate production server.
- PRODUCTION_HOST
- PRODUCTION_USER
- PRODUCTION_SSH_KEY.
- A GitHub Environment named production.
- Required reviewers enabled for production approval.

## Rollback
Use a previously published Git SHA image tag to restore the
last known working version.

## Security
Never commit .env files, passwords, SSH private keys or API tokens.

## Current implementation boundary
The CI pipeline builds and publishes images.
Remote deployment and rollback require configured server infrastructure.
No deployment is reported as successful until verified on the target server.
