WorkSphere – Assessment 14 and 15

## Production Deployment, Architecture and Incident Response



## 1. Deployment Architecture



WorkSphere runs locally using Docker Compose.



Services:

- Nginx: Reverse proxy and HTTP entry point.

- Next.js: Frontend application.

- Express: Backend REST API.

- Python: Analytics service.

- SQLite: Current primary application database.

- PostgreSQL: Provisioned but not integrated as primary database.

- Redis: Provisioned but not integrated as primary cache or queue.



```mermaid

flowchart TB

&#x20;   User\[Browser] --> Nginx\[Nginx Reverse Proxy]

&#x20;   Nginx --> Frontend\[Next.js Frontend]

&#x20;   Nginx --> Backend\[Express API]

&#x20;   Frontend --> SQLite\[(SQLite)]

&#x20;   Backend --> SQLite

&#x20;   Backend --> Analytics\[Python Analytics]

&#x20;   PostgreSQL\[(PostgreSQL - Provisioned)]

&#x20;   Redis\[(Redis - Provisioned)]
```



## 2. Local Deployment Verification



Verified on 2 December 2026:

- Docker Compose configuration validation succeeded.

- Six containers were running and healthy.

- Nginx configuration validation succeeded.

- Application returned HTTP 200 at localhost port 8080.

- Backend health endpoint returned success=true.

- Frontend production build passed.

- Backend TypeScript build passed.



This verifies local deployment only.



## 3. Public Deployment Limitations



No public production URL, custom domain or HTTPS deployment has been verified.



The GitHub Actions pipeline contains Docker image build and publish steps. Staging and production jobs currently check deployment credentials; they do not perform remote deployment.



The rollback workflow validates a Git SHA image tag but does not execute a server-side rollback.



## 4. Database Architecture



SQLite is the current primary application database.



Frontend and backend use separate logical task tables and data models in the shared database file.



PostgreSQL is provisioned but is not the primary application database.



Recommended improvements:

- Migrate application persistence to PostgreSQL.

- Add verified database migrations.

- Configure off-site backups.

- Perform and document a full restore test.

- Add database monitoring.



## 5. Task Concurrency



The covered frontend task update route uses optimistic concurrency.



It checks an expected version before updating a task. A successful update increments the version. A stale version returns HTTP 409.



Status and assignee activity records are written in the same transaction for the covered operations.



Frontend automated tests cover successful updates, missing expected versions and version conflicts.



Backend task update concurrency has not been verified to provide the same protection.



## 6. Incident Response Matrix



| Incident | Existing Control | Drill Status |

|---|---|---|

| Database latency | Database and health checks | Dedicated latency drill not verified |

| Redis outage | Redis container provisioned | Recovery drill not verified |

| Duplicate jobs | Job keys and retry mechanisms | Full duplicate-delivery drill not verified |

| External email failure | Timeout and error handling | Full provider recovery drill not verified |

| Stale task update | Frontend version check and HTTP 409 tests | Covered by automated tests |

| Cross-tenant access | Organization and role checks | Dedicated live attack drill not verified |



## 7. Incident Response Procedure



1\. Record incident time and affected service.

2\. Check container health and application logs.

3\. Identify the affected request or background job.

4\. Limit further impact.

5\. Preserve relevant logs and backups.

6\. Recover the affected service.

7\. Run health checks and relevant tests.

8\. Document root cause and corrective action.



This is the documented response procedure, not evidence that all incident drills have been executed.



## 8. Background Jobs and Notifications



The backend contains job processing mechanisms with job keys and retry handling.



In-app notification insertion uses database-level duplicate protection in the relevant path.



Complete end-to-end external email delivery and retry behavior has not been verified.



## 9. Backup and Recovery



A SQLite online backup was created from the running application container and copied to the local backups directory.



The isolated backup copy passed SQLite integrity validation.



Limitations:

- Backup is stored locally.

- Off-site backup storage is not configured.

- A destructive restore test has not been completed.

- Recovery time objectives have not been measured.



## 10. CI/CD



Repository workflows:

- `.github/workflows/ci.yml`

- `.github/workflows/pipeline.yml`

- `.github/workflows/rollback.yml`



They define application checks, security scanning and Docker image build/publish steps.



Staging and production jobs currently validate credential configuration. They do not perform remote deployment.



Rollback workflow validates an image tag but does not restore a production server.



Successful GitHub Actions runs and published images must be checked independently before being claimed as evidence.



## 11. Known Limitations



- No verified public production URL or HTTPS endpoint.

- SQLite remains the primary database.

- PostgreSQL and Redis are provisioned but not integrated as primary infrastructure.

- Frontend and backend task models are separate.

- Backend task concurrency protection is not verified to match frontend behavior.

- Complete cross-service activity history is not established.

- Full external email delivery and retry behavior is not verified.

- Not all incident scenarios have been executed as controlled drills.

- A destructive database restore test has not been completed.

- Remote staging and production deployment are not implemented.



## 12. Verification Summary



Latest verified automated tests:

- Frontend: 53 passed.

- Backend: 31 passed.

- Total: 84 passed, 0 failed.



Builds:

- Frontend production build: passed.

- Backend TypeScript build: passed.



Local Docker:

- Six containers running and healthy.

- Nginx returned HTTP 200.

- Backend health endpoint returned success=true.



These results describe the verified local implementation, not a public production deployment.

