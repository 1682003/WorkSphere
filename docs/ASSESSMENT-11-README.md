# Assessment 11 – CI/CD Pipeline

## Automated pipeline

- Backend tests and build
- Frontend lint, TypeScript checks, tests and build
- Analytics pytest suite
- Trivy vulnerability scanning
- Docker builds for all three services
- GHCR publishing on master
- Git SHA image tags for version tracking

## Environments

Local development uses Docker Compose.

Staging and production require separate Linux servers with Docker,
Docker Compose and securely configured environment variables.

## GitHub environments

Create two environments in repository Settings > Environments:

1. staging
2. production

Configure required reviewers for production.

## Required secrets

Staging:
- STAGING_HOST
- STAGING_USER
- STAGING_SSH_KEY

Production:
- PRODUCTION_HOST
- PRODUCTION_USER
- PRODUCTION_SSH_KEY

## Container registry

Images are published to GitHub Container Registry.
Both latest and Git commit SHA tags are generated.

## Rollback

The rollback workflow accepts a previous 40-character Git commit SHA
and validates the selected image version.

Actual rollback requires a configured production server.

## Security

Never commit environment files, API keys, passwords or private SSH keys.

## Current limitations

The staging and production jobs currently validate deployment credentials.
They do not perform remote deployment.

The rollback workflow validates the requested version but does not
change a running server.

Actual deployment requires infrastructure and server-side configuration.
