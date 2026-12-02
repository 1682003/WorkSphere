import hmac
import os
from fastapi import Header, HTTPException, status


def require_service_key(x_service_api_key: str | None = Header(default=None)):
    expected = os.getenv("SERVICE_API_KEY", "")
    if not expected:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Service authentication is not configured",
        )
    if not x_service_api_key or not hmac.compare_digest(x_service_api_key, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing service API key",
        )
