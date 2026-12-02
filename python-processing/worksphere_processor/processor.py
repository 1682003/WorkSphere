import csv
import json
import sqlite3
import tempfile
from collections import defaultdict
from datetime import date, datetime
from pathlib import Path


REQUIRED_COLUMNS = {
    "organization_id",
    "task_id",
    "project_id",
    "task_title",
    "status",
    "priority",
    "task_created_at",
    "task_updated_at",
}

ALLOWED_STATUSES = {"todo", "in_progress", "completed"}
ALLOWED_PRIORITIES = {"low", "medium", "high"}


class ProcessingError(Exception):
    """Safe, user-facing processing error."""


def parse_date(value, field_name, row_number):
    if not value:
        return None

    try:
        return datetime.fromisoformat(
            value.strip().replace("Z", "+00:00")
        ).date()
    except ValueError:
        try:
            return date.fromisoformat(value.strip())
        except ValueError:
            raise ProcessingError(
                f"Invalid date in column '{field_name}' at row {row_number}."
            )


def validate_row(row, row_number):
    for column in REQUIRED_COLUMNS:
        if column not in row:
            raise ProcessingError(
                f"Missing required column: {column}"
            )

        if not (row.get(column) or "").strip():
            raise ProcessingError(
                f"Empty required value in '{column}' at row {row_number}."
            )

    status = row["status"].strip().lower()
    priority = row["priority"].strip().lower()

    if status not in ALLOWED_STATUSES:
        raise ProcessingError(
            f"Invalid task status at row {row_number}."
        )

    if priority not in ALLOWED_PRIORITIES:
        raise ProcessingError(
            f"Invalid task priority at row {row_number}."
        )

    parse_date(row["task_created_at"], "task_created_at", row_number)
    parse_date(row["task_updated_at"], "task_updated_at", row_number)

    if row.get("due_date", "").strip():
        parse_date(row["due_date"], "due_date", row_number)

    if row.get("activity_created_at", "").strip():
        parse_date(
            row["activity_created_at"],
            "activity_created_at",
            row_number
        )

    for field in ("organization_id", "task_id", "project_id"):
        if not row[field].strip().isdigit():
            raise ProcessingError(
                f"Invalid numeric value in '{field}' at row {row_number}."
            )


def create_database(connection):
    connection.executescript("""
        CREATE TABLE tasks (
            organization_id INTEGER NOT NULL,
            task_id INTEGER NOT NULL,
            project_id INTEGER NOT NULL,
            task_title TEXT NOT NULL,
            assigned_to TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL,
            priority TEXT NOT NULL,
            due_date TEXT,
            task_created_at TEXT NOT NULL,
            task_updated_at TEXT NOT NULL,
            PRIMARY KEY (organization_id, task_id)
        );

        CREATE TABLE activities (
            organization_id INTEGER NOT NULL,
            activity_id TEXT NOT NULL,
            task_id INTEGER NOT NULL,
            actor_email TEXT NOT NULL DEFAULT '',
            action TEXT NOT NULL DEFAULT '',
            activity_created_at TEXT,
            PRIMARY KEY (organization_id, activity_id),
            FOREIGN KEY (organization_id, task_id)
                REFERENCES tasks (organization_id, task_id)
        );

        CREATE INDEX idx_tasks_assignee
        ON tasks (organization_id, assigned_to);

        CREATE INDEX idx_tasks_due_date
        ON tasks (due_date, status);
    """)


def insert_row(connection, row):
    organization_id = int(row["organization_id"])
    task_id = int(row["task_id"])

    connection.execute("""
        INSERT INTO tasks (
            organization_id, task_id, project_id, task_title,
            assigned_to, status, priority, due_date,
            task_created_at, task_updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(organization_id, task_id)
        DO UPDATE SET
            project_id = excluded.project_id,
            task_title = excluded.task_title,
            assigned_to = excluded.assigned_to,
            status = excluded.status,
            priority = excluded.priority,
            due_date = excluded.due_date,
            task_updated_at = excluded.task_updated_at
    """, (
        organization_id,
        task_id,
        int(row["project_id"]),
        row["task_title"].strip(),
        row.get("assigned_to", "").strip(),
        row["status"].strip().lower(),
        row["priority"].strip().lower(),
        row.get("due_date", "").strip() or None,
        row["task_created_at"].strip(),
        row["task_updated_at"].strip(),
    ))

    activity_id = row.get("activity_id", "").strip()

    if activity_id:
        connection.execute("""
            INSERT OR IGNORE INTO activities (
                organization_id, activity_id, task_id,
                actor_email, action, activity_created_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            organization_id,
            activity_id,
            task_id,
            row.get("actor_email", "").strip(),
            row.get("action", "").strip(),
            row.get("activity_created_at", "").strip() or None,
        ))


def get_metrics(connection):
    return """
        WITH activity_counts AS (
            SELECT organization_id, task_id, COUNT(*) AS activity_count
            FROM activities
            GROUP BY organization_id, task_id
        )
        SELECT
            t.organization_id,
            CASE
                WHEN t.assigned_to = '' THEN 'Unassigned'
                ELSE t.assigned_to
            END AS assignee,
            COUNT(*) AS total_tasks,
            SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END),
            SUM(CASE WHEN t.status = 'in_progress' THEN 1 ELSE 0 END),
            SUM(CASE WHEN t.status = 'todo' THEN 1 ELSE 0 END),
            SUM(
                CASE
                    WHEN t.due_date IS NOT NULL
                    AND date(t.due_date) < date(?)
                    AND t.status != 'completed'
                    THEN 1 ELSE 0
                END
            ),
            SUM(COALESCE(ac.activity_count, 0))
        FROM tasks t
        LEFT JOIN activity_counts ac
            ON ac.organization_id = t.organization_id
            AND ac.task_id = t.task_id
        GROUP BY t.organization_id, t.assigned_to
        ORDER BY t.organization_id, assignee
    """


def write_csv_report(connection, output_path, as_of):
    query = get_metrics(connection)
    cursor = connection.execute(query, (as_of.isoformat(),))

    output_path.parent.mkdir(parents=True, exist_ok=True)

    with output_path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)

        writer.writerow([
            "organization_id",
            "assignee",
            "total_tasks",
            "completed_tasks",
            "in_progress_tasks",
            "todo_tasks",
            "overdue_tasks",
            "task_activity_count",
            "completion_rate_percent",
        ])

        for row in cursor:
            total = row[2]
            completed = row[3]
            rate = round((completed / total) * 100, 2) if total else 0

            writer.writerow([
                row[0], row[1], row[2], row[3], row[4],
                row[5], row[6], row[7], rate
            ])


def write_json_report(connection, output_path, as_of, rows_processed):
    metrics_cursor = connection.execute(
        get_metrics(connection), (as_of.isoformat(),)
    )

    output_path.parent.mkdir(parents=True, exist_ok=True)

    total_tasks = connection.execute(
        "SELECT COUNT(*) FROM tasks"
    ).fetchone()[0]

    completed_tasks = connection.execute(
        "SELECT COUNT(*) FROM tasks WHERE status = 'completed'"
    ).fetchone()[0]

    overdue_count = connection.execute("""
        SELECT COUNT(*) FROM tasks
        WHERE due_date IS NOT NULL
        AND date(due_date) < date(?)
        AND status != 'completed'
    """, (as_of.isoformat(),)).fetchone()[0]

    with output_path.open("w", encoding="utf-8") as file:
        file.write("{\n")
        file.write(f'  "report_date": "{as_of.isoformat()}",\n')
        file.write(f'  "rows_processed": {rows_processed},\n')
        file.write(f'  "total_tasks": {total_tasks},\n')
        file.write(f'  "completed_tasks": {completed_tasks},\n')
        file.write(f'  "overdue_tasks_count": {overdue_count},\n')

        file.write('  "productivity_by_assignee": [\n')

        first = True

        for row in metrics_cursor:
            if not first:
                file.write(",\n")
            first = False

            total = row[2]
            completed = row[3]
            rate = round((completed / total) * 100, 2) if total else 0

            item = {
                "organization_id": row[0],
                "assignee": row[1],
                "total_tasks": row[2],
                "completed_tasks": row[3],
                "in_progress_tasks": row[4],
                "todo_tasks": row[5],
                "overdue_tasks": row[6],
                "task_activity_count": row[7],
                "completion_rate_percent": rate,
            }

            file.write("    " + json.dumps(item))

        file.write("\n  ],\n")
        file.write('  "overdue_work": [\n')

        overdue_cursor = connection.execute("""
            SELECT organization_id, task_id, project_id,
                   task_title, assigned_to, due_date, status
            FROM tasks
            WHERE due_date IS NOT NULL
            AND date(due_date) < date(?)
            AND status != 'completed'
            ORDER BY due_date
        """, (as_of.isoformat(),))

        first = True

        for row in overdue_cursor:
            if not first:
                file.write(",\n")
            first = False

            item = {
                "organization_id": row[0],
                "task_id": row[1],
                "project_id": row[2],
                "task_title": row[3],
                "assigned_to": row[4] or "Unassigned",
                "due_date": row[5],
                "status": row[6],
            }

            file.write("    " + json.dumps(item))

        file.write("\n  ]\n")
        file.write("}\n")


def process_export(input_path, csv_output, json_output, as_of=None):
    input_path = Path(input_path)
    csv_output = Path(csv_output)
    json_output = Path(json_output)

    if not input_path.exists() or not input_path.is_file():
        raise ProcessingError("Input CSV file does not exist.")

    report_date = as_of or date.today()

    if isinstance(report_date, str):
        try:
            report_date = date.fromisoformat(report_date)
        except ValueError:
            raise ProcessingError("Report date must use YYYY-MM-DD format.")

    rows_processed = 0

    try:
        with tempfile.TemporaryDirectory(prefix="worksphere_") as temp_dir:
            database_path = Path(temp_dir) / "processing.db"

            connection = sqlite3.connect(database_path)
            connection.execute("PRAGMA journal_mode = OFF")
            connection.execute("PRAGMA synchronous = OFF")
            connection.execute("PRAGMA temp_store = FILE")
            connection.execute("PRAGMA cache_size = -2000")

            try:
                create_database(connection)

                with input_path.open(
                    "r", newline="", encoding="utf-8-sig"
                ) as file:
                    reader = csv.DictReader(file)

                    if not reader.fieldnames:
                        raise ProcessingError("Input CSV is empty.")

                    missing = REQUIRED_COLUMNS - set(reader.fieldnames)

                    if missing:
                        raise ProcessingError(
                            "Missing required CSV columns: "
                            + ", ".join(sorted(missing))
                        )

                    for row_number, row in enumerate(reader, start=2):
                        validate_row(row, row_number)
                        insert_row(connection, row)
                        rows_processed += 1

                        if rows_processed % 1000 == 0:
                            connection.commit()

                connection.commit()

                write_csv_report(connection, csv_output, report_date)
                write_json_report(
                    connection, json_output, report_date, rows_processed
                )

                unique_tasks = connection.execute(
                    "SELECT COUNT(*) FROM tasks"
                ).fetchone()[0]

                return {
                    "rows_processed": rows_processed,
                    "unique_tasks": unique_tasks,
                    "csv_report": str(csv_output),
                    "json_report": str(json_output),
                    "report_date": report_date.isoformat(),
                }

            finally:
                connection.close()

    except ProcessingError:
        raise
    except (OSError, sqlite3.Error, csv.Error, UnicodeError):
        raise ProcessingError(
            "Processing failed. Check the input file and output locations."
        )
