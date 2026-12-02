# Assessment 06 - WorkSphere FastAPI Analytics Service

An independently deployable FastAPI service for project health, workload, cycle-time and delivery analytics.

## Requirements
- Python 3.12+
- Install packages: `pip install -r requirements.txt`
- Copy `.env.example` to `.env` and set a strong `SERVICE_API_KEY`. Never commit `.env`.

## Run locally (PowerShell)
```powershell
cd analytics-service
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Set the service key in the current PowerShell session, then run:
```powershell
$env:SERVICE_API_KEY="your-long-random-secret"
uvicorn app.main:app --reload
```
You can keep the key in a local `.env` file for your own deployment, but do not commit it.
Interactive API documentation: `http://127.0.0.1:8000/docs`.

## Endpoints
- `GET /health`: process health; no authentication.
- `GET /ready`: readiness; returns 503 until `SERVICE_API_KEY` is configured.
- `POST /analytics`: authenticated analytics endpoint. Supply `X-Service-API-Key`.

The analytics endpoint accepts a validated JSON snapshot of projects and tasks. It returns project health, open workload by assignee, average completion cycle time, and on-time delivery metrics.

## Example request
Use `sample_data/request.json` as the request body and send header:
`X-Service-API-Key: <your configured key>`.

## Run tests
```powershell
pytest -q
```

## Run correctness/performance benchmark
```powershell
python benchmarks/benchmark.py
```
The benchmark validates and processes 10,000 generated task records and reports elapsed time and throughput.

## Design decisions and limitations
- The service is stateless and independently deployable; it accepts a data snapshot rather than connecting directly to the WorkSphere database.
- Pydantic validates payload shape, enums, IDs, project/task boundaries, duplicate IDs and completion timestamps before business calculations.
- Analytics rules live in the Python service, not in the UI.
- API-key authentication uses constant-time comparison. Missing server configuration produces a safe 503; invalid or missing client keys produce 401.
- Error responses do not expose stack traces or secret values.
- Cycle time is `completed_at - created_at`. On-time delivery is calculated for completed tasks with a due date; tasks without due dates are treated as not late and included in the on-time count. (Update this rule if the business definition changes.)
- Health and readiness endpoints intentionally expose only minimal status information.
