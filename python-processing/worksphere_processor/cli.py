import argparse
import sys
from datetime import date

from .processor import ProcessingError, process_export


def main():
    parser = argparse.ArgumentParser(
        description="Process large WorkSphere task activity CSV exports."
    )

    parser.add_argument("--input", required=True, help="Input CSV file")
    parser.add_argument(
        "--csv-output",
        default="output/productivity-report.csv"
    )
    parser.add_argument(
        "--json-output",
        default="output/productivity-report.json"
    )
    parser.add_argument(
        "--as-of",
        default=date.today().isoformat(),
        help="Report date in YYYY-MM-DD format"
    )

    args = parser.parse_args()

    try:
        result = process_export(
            args.input,
            args.csv_output,
            args.json_output,
            args.as_of
        )

        print("Processing completed successfully.")
        print(f"Rows processed: {result['rows_processed']}")
        print(f"Unique tasks: {result['unique_tasks']}")
        print(f"Report date: {result['report_date']}")
        print(f"CSV report: {result['csv_report']}")
        print(f"JSON report: {result['json_report']}")

    except ProcessingError as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
