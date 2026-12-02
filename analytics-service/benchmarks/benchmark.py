import time
import sys
from pathlib import Path
from datetime import date

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.analytics import build_analytics
from app.models import AnalyticsRequest


def main():
    count = 10000
    tasks = []
    for i in range(count):
        tasks.append({
            "id": i + 1,
            "project_id": 1,
            "title": f"Task {i + 1}",
            "assignee": f"user{i % 100}@example.com",
            "status": "completed" if i % 3 == 0 else "in_progress",
            "priority": "high" if i % 5 == 0 else "medium",
            "created_at": "2026-11-01T09:00:00",
            "completed_at": "2026-11-03T09:00:00" if i % 3 == 0 else None,
            "due_date": "2026-11-04"
        })
    payload = AnalyticsRequest.model_validate({
        "as_of": date(2026, 12, 2),
        "projects": [{"id": 1, "name": "Benchmark", "status": "active", "tasks": tasks}]
    })
    start = time.perf_counter()
    result = build_analytics(payload)
    elapsed = time.perf_counter() - start
    print(f"Tasks processed: {count}")
    print(f"Elapsed seconds: {elapsed:.4f}")
    print(f"Tasks per second: {count / elapsed:.0f}")
    print(f"Completed tasks: {result['cycle_time']['completed_tasks']}")


if __name__ == "__main__":
    main()
