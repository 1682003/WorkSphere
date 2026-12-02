import csv
import json
import tempfile
import unittest
from datetime import date
from pathlib import Path

from worksphere_processor.processor import (
    ProcessingError,
    process_export,
)


SAMPLE_COLUMNS = [
    "organization_id", "task_id", "project_id", "task_title",
    "assigned_to", "status", "priority", "due_date",
    "task_created_at", "task_updated_at", "activity_id",
    "actor_email", "action", "entity_type", "entity_id",
    "details", "activity_created_at",
]


def make_row(task_id="1", organization_id="1", status="todo",
             due_date="2026-11-20", activity_id="A1"):
    return {
        "organization_id": organization_id,
        "task_id": task_id,
        "project_id": "10",
        "task_title": "Sample task",
        "assigned_to": "person@example.com",
        "status": status,
        "priority": "medium",
        "due_date": due_date,
        "task_created_at": "2026-11-01",
        "task_updated_at": "2026-11-10",
        "activity_id": activity_id,
        "actor_email": "person@example.com",
        "action": "task_updated",
        "entity_type": "task",
        "entity_id": task_id,
        "details": "Sample activity",
        "activity_created_at": "2026-11-10T10:00:00",
    }


class ProcessorTests(unittest.TestCase):

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.input_file = self.root / "input.csv"
        self.csv_output = self.root / "report.csv"
        self.json_output = self.root / "report.json"

    def tearDown(self):
        self.temp.cleanup()

    def write_rows(self, rows, columns=SAMPLE_COLUMNS):
        with self.input_file.open("w", newline="", encoding="utf-8") as file:
            writer = csv.DictWriter(file, fieldnames=columns)
            writer.writeheader()
            writer.writerows(rows)

    def run_processor(self):
        return process_export(
            self.input_file,
            self.csv_output,
            self.json_output,
            date(2026, 11, 25)
        )

    def test_success_and_productivity_metrics(self):
        rows = [
            make_row("1", status="completed", due_date="2026-11-20"),
            make_row("2", status="todo", due_date="2026-11-20",
                     activity_id="A2"),
            make_row("3", status="in_progress", due_date="2026-11-30",
                     activity_id="A3"),
        ]

        self.write_rows(rows)
        result = self.run_processor()

        self.assertEqual(result["rows_processed"], 3)
        self.assertEqual(result["unique_tasks"], 3)
        self.assertTrue(self.csv_output.exists())
        self.assertTrue(self.json_output.exists())

        report = json.loads(self.json_output.read_text(encoding="utf-8"))
        self.assertEqual(report["total_tasks"], 3)
        self.assertEqual(report["completed_tasks"], 1)
        self.assertEqual(report["overdue_tasks_count"], 1)

    def test_duplicate_task_rows_count_as_one_task(self):
        rows = [
            make_row("1", activity_id="A1"),
            make_row("1", activity_id="A2"),
        ]

        self.write_rows(rows)
        result = self.run_processor()

        self.assertEqual(result["rows_processed"], 2)
        self.assertEqual(result["unique_tasks"], 1)

    def test_same_task_id_in_different_organizations(self):
        rows = [
            make_row("1", organization_id="1", activity_id="A1"),
            make_row("1", organization_id="2", activity_id="A1"),
        ]

        self.write_rows(rows)
        result = self.run_processor()

        self.assertEqual(result["unique_tasks"], 2)

    def test_invalid_status_is_rejected(self):
        row = make_row()
        row["status"] = "unknown"
        self.write_rows([row])

        with self.assertRaises(ProcessingError):
            self.run_processor()

    def test_invalid_date_is_rejected(self):
        row = make_row()
        row["due_date"] = "not-a-date"
        self.write_rows([row])

        with self.assertRaises(ProcessingError):
            self.run_processor()

    def test_missing_required_column_is_rejected(self):
        columns = [column for column in SAMPLE_COLUMNS if column != "task_id"]
        row = make_row()
        row.pop("task_id")
        self.write_rows([row], columns)

        with self.assertRaises(ProcessingError):
            self.run_processor()

    def test_missing_input_file(self):
        with self.assertRaises(ProcessingError):
            process_export(
                self.root / "missing.csv",
                self.csv_output,
                self.json_output,
                date(2026, 11, 25)
            )

    def test_completed_overdue_task_is_not_open_overdue_work(self):
        row = make_row(status="completed", due_date="2026-11-20")
        self.write_rows([row])

        self.run_processor()

        report = json.loads(self.json_output.read_text(encoding="utf-8"))
        self.assertEqual(report["overdue_tasks_count"], 0)

    def test_invalid_report_date(self):
        self.write_rows([make_row()])

        with self.assertRaises(ProcessingError):
            process_export(
                self.input_file,
                self.csv_output,
                self.json_output,
                "25-11-2026"
            )


if __name__ == "__main__":
    unittest.main()
