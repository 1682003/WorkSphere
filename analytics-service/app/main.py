import os
from fastapi import Depends, FastAPI, HTTPException
from .analytics import build_analytics
from .auth import require_service_key
from .models import AnalyticsRequest

app = FastAPI(
    title="WorkSphere Analytics Service",
    version="1.0.0",
    description="Independent analytics API for project health, workload, cycle time and delivery.",
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/ready")
def readiness():
    if not os.getenv("SERVICE_API_KEY"):
        raise HTTPException(status_code=503, detail="Service is not configured")
    return {"status": "ready"}


@app.post("/analytics", dependencies=[Depends(require_service_key)])
def analytics(payload: AnalyticsRequest):
    try:
        return build_analytics(payload)
    except Exception:
        # Do not expose internal exception details to API clients.
        raise HTTPException(status_code=500, detail="Analytics processing failed")
