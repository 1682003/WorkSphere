import csv
import sys
import tempfile
import time
import tracemalloc
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from worksphere_processor.processor import process_export


COLUMNS = [
    "organization_id", "task_id", "project_id", "task_title",
    "assigned_to", "status", "priority", "due_date",
    "task_created_at", "task_updated_at", "activity_id",
    "actor_email", "action", "entity_type", "entity_id",
    "details", "activity_created_at",
]


def generate_dataset(path, count):
    with path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow(COLUMNS)

        for number in range(1, count + 1):
            status = (
                "completed" if number % 3 == 0
                else "in_progress" if number % 3 == 1
                else "todo"
            )

            writer.writerow([
                (number % 5) + 1,
                number,
                (number % 100) + 1,
                f"Benchmark task {number}",
                f"user{number % 50}@example.com",
                status,
                "medium",
                "2026-11-30",
                "2026-11-01",
                "2026-11-20",
                f"ACT{number}",
                f"user{number % 50}@example.com",
                "task_updated",
                "task",
                number,
                "Generated benchmark activity",
                "2026-11-20T10:00:00",
            ])


def main():
    count = int(sys.argv[1]) if len(sys.argv) > 1 else 100000

    with tempfile.TemporaryDirectory() as directory:
        root = Path(directory)
        source = root / "benchmark.csv"

        print(f"Generating {count:,} records...")
        generate_dataset(source, count)

        tracemalloc.start()
        start = time.perf_counter()

        result = process_export(
            source,
            root / "report.csv",
            root / "report.json",
            "2026-12-02",
        )

        elapsed = time.perf_counter() - start
        _, peak = tracemalloc.get_traced_memory()
        tracemalloc.stop()

        print("\n--- BENCHMARK RESULTS ---")
        print(f"Input rows: {result['rows_processed']:,}")
        print(f"Unique tasks: {result['unique_tasks']:,}")
        print(f"Processing time: {elapsed:.2f} seconds")
        print(f"Python peak traced memory: {peak / 1024 / 1024:.2f} MB")
        print(f"Processing speed: {count / elapsed:,.0f} rows/second")


if __name__ == "__main__":
    main()
