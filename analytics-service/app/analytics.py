from collections import defaultdict
from datetime import date
from statistics import mean
from .models import AnalyticsRequest


def build_analytics(payload: AnalyticsRequest) -> dict:
    project_health = []
    workload = defaultdict(lambda: {"open_tasks": 0, "high_priority_open_tasks": 0})
    cycle_days = []
    completed_count = 0
    on_time_count = 0
    late_count = 0

    for project in payload.projects:
        tasks = project.tasks
        completed = [t for t in tasks if t.status == "completed"]
        open_tasks = [t for t in tasks if t.status != "completed"]
        overdue = [
            t for t in open_tasks
            if t.due_date is not None and t.due_date < payload.as_of
        ]
        completion = round((len(completed) / len(tasks) * 100), 2) if tasks else 0.0
        project_health.append({
            "project_id": project.id,
            "project_name": project.name,
            "project_status": project.status,
            "total_tasks": len(tasks),
            "completed_tasks": len(completed),
            "open_tasks": len(open_tasks),
            "overdue_tasks": len(overdue),
            "completion_rate_percent": completion,
            "health": "at_risk" if overdue else ("complete" if not open_tasks else "on_track"),
        })

        for task in open_tasks:
            person = task.assignee or "Unassigned"
            workload[person]["open_tasks"] += 1
            if task.priority == "high":
                workload[person]["high_priority_open_tasks"] += 1

        for task in completed:
            days = (task.completed_at - task.created_at).total_seconds() / 86400
            cycle_days.append(days)
            completed_count += 1
            if task.due_date is None or task.completed_at.date() <= task.due_date:
                on_time_count += 1
            else:
                late_count += 1

    total_completed_with_due = on_time_count + late_count
    return {
        "as_of": payload.as_of.isoformat(),
        "project_health": project_health,
        "workload": [
            {"assignee": name, **values}
            for name, values in sorted(workload.items())
        ],
        "cycle_time": {
            "completed_tasks": completed_count,
            "average_cycle_time_days": round(mean(cycle_days), 2) if cycle_days else None,
        },
        "delivery": {
            "completed_tasks": completed_count,
            "on_time_tasks": on_time_count,
            "late_tasks": late_count,
            "on_time_rate_percent": round(on_time_count / total_completed_with_due * 100, 2)
            if total_completed_with_due else None,
        },
    }
