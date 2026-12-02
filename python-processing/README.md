\# WorkSphere - Advanced Python Processing



\## Overview

A reusable Python package that processes large task-activity CSV exports and generates productivity reports without loading the entire dataset into memory.



\## Features

\- Streaming CSV processing.

\- SQLite-based intermediate storage and aggregation.

\- Productivity metrics by organization and assignee.

\- Overdue task identification.

\- CSV and JSON report generation.

\- Input validation and error handling.

\- Duplicate task and activity handling.

\- Organization-aware data separation.



\## Project Structure

\- worksphere\_processor/: Core processing package and CLI.

\- tests/: Automated unit tests.

\- samples/: Sample input and expected reports.

\- benchmarks/: Performance benchmark.

\- output/: Generated reports.



\## Requirements

\- Python 3.12 or later.

\- No external dependencies; uses Python standard library.



\## Setup

From the python-processing directory:



&#x20;   py -3.12 -m venv .venv

&#x20;   .\\.venv\\Scripts\\Activate.ps1



\## Run the Processor



&#x20;   python -m worksphere\_processor --help



\## Run Tests



&#x20;   .\\.venv\\Scripts\\python.exe -m unittest discover -s tests -v



\## Run Benchmark



&#x20;   .\\.venv\\Scripts\\python.exe benchmarks\\benchmark.py 100000



The benchmark measures processing time, throughput, and Python-tracked memory allocations using tracemalloc.



\## Input Format

The CSV requires organization\_id, task\_id, project\_id, task\_title, status, priority, task\_created\_at, and task\_updated\_at.



Optional fields include assignee, due date, and activity information.



Sample input: samples/sample\_activity\_export.csv



\## Reports

The processor generates productivity reports in CSV and JSON formats, including task totals, completion rates, activity counts, and overdue work.



\## Design Decisions

\- CSV is read incrementally using csv.DictReader.

\- SQLite handles intermediate storage and aggregation.

\- Composite organization and task identifiers maintain tenant separation.

\- Temporary database files are removed after processing.



\## Limitations

\- Processes CSV exports; it does not directly connect to the live application database.

\- Productivity metrics use task and activity counts, not actual working hours.

\- tracemalloc does not measure total process memory, including all SQLite and operating-system allocations.



\## Technology

Python 3.12+, CSV, SQLite, unittest, argparse, tracemalloc.

