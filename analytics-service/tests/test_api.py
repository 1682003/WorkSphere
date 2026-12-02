import os
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)
KEY = "test-service-key"


@pytest.fixture(autouse=True)
def configure_key(monkeypatch):
    monkeypatch.setenv("SERVICE_API_KEY", KEY)


def sample_payload():
    return {
        "as_of": "2026-12-02",
        "projects": [{
            "id": 10,
            "name": "Website Redesign",
            "status": "active",
            "tasks": [
                {
                    "id": 1, "project_id": 10, "title": "Build page",
                    "assignee": "anuj@example.com", "status": "completed",
                    "priority": "high", "created_at": "2026-11-20T10:00:00",
                    "completed_at": "2026-11-22T10:00:00", "due_date": "2026-11-23"
                },
                {
                    "id": 2, "project_id": 10, "title": "Review page",
                    "assignee": "anuj@example.com", "status": "in_progress",
                    "priority": "high", "created_at": "2026-11-21T10:00:00",
                    "completed_at": None, "due_date": "2026-11-25"
                }
            ]
        }]
    }


def test_health_and_readiness():
    assert client.get("/health").status_code == 200
    assert client.get("/ready").status_code == 200


def test_analytics_success():
    response = client.post("/analytics", json=sample_payload(),
                           headers={"X-Service-API-Key": KEY})
    assert response.status_code == 200
    data = response.json()
    assert data["project_health"][0]["overdue_tasks"] == 1
    assert data["workload"][0]["open_tasks"] == 1
    assert data["cycle_time"]["average_cycle_time_days"] == 2.0
    assert data["delivery"]["on_time_rate_percent"] == 100.0


def test_unauthorized_request():
    response = client.post("/analytics", json=sample_payload())
    assert response.status_code == 401


def test_invalid_task_project_boundary():
    payload = sample_payload()
    payload["projects"][0]["tasks"][0]["project_id"] = 999
    response = client.post("/analytics", json=payload,
                           headers={"X-Service-API-Key": KEY})
    assert response.status_code == 422


def test_completed_task_requires_completion_timestamp():
    payload = sample_payload()
    payload["projects"][0]["tasks"][0]["completed_at"] = None
    response = client.post("/analytics", json=payload,
                           headers={"X-Service-API-Key": KEY})
    assert response.status_code == 422


def test_readiness_fails_without_configuration(monkeypatch):
    monkeypatch.delenv("SERVICE_API_KEY", raising=False)
    assert client.get("/ready").status_code == 503

def test_duplicate_project_ids_are_rejected():
    payload = sample_payload()
    payload["projects"].append(payload["projects"][0].copy())

    response = client.post(
        "/analytics",
        json=payload,
        headers={"X-Service-API-Key": KEY},
    )

    assert response.status_code == 422


def test_invalid_task_status_is_rejected():
    payload = sample_payload()
    payload["projects"][0]["tasks"][0]["status"] = "unknown"

    response = client.post(
        "/analytics",
        json=payload,
        headers={"X-Service-API-Key": KEY},
    )

    assert response.status_code == 422


def test_unknown_fields_are_rejected():
    payload = sample_payload()
    payload["unexpected"] = "not allowed"

    response = client.post(
        "/analytics",
        json=payload,
        headers={"X-Service-API-Key": KEY},
    )

    assert response.status_code == 422


def test_completed_at_before_created_at_is_rejected():
    payload = sample_payload()
    payload["projects"][0]["tasks"][0]["completed_at"] = "2026-11-19T10:00:00"

    response = client.post(
        "/analytics",
        json=payload,
        headers={"X-Service-API-Key": KEY},
    )

    assert response.status_code == 422
