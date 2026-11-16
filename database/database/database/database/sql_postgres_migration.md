PROJECT: PRJ-17 – Plant Disease Prediction and Advisory System

TASK: PostgreSQL Migration – Step 1: Environment Inspection.

OBJECTIVE:
Prepare the existing project for migration from SQLite to PostgreSQL.

IMPORTANT: This is an inspection-only task. Do not modify application files or databases yet.

1. Check whether PostgreSQL is installed on this Windows computer.
2. Identify the installed PostgreSQL version.
3. Check whether the PostgreSQL Windows service exists.
4. Check whether the PostgreSQL service is running.
5. Check whether port 5432 is available.
6. Check whether psql command-line tools are accessible.
7. Inspect the existing PostgreSQL configuration in:
   - backend/app/core/config.py
   - .env.example
   - requirements.txt
8. Inspect the existing SQLite connection and schema.
9. Inspect existing database/schema.sql and database/seeds.sql.
10. Identify all application files that need changes for PostgreSQL migration.

SECURITY:
- Never display passwords or JWT secrets.
- Do not modify or delete the SQLite database.
- Do not install packages yet.
- Do not create or modify database tables.
- Do not change authentication code.

FINAL REPORT:
Provide:
- PostgreSQL installation status.
- PostgreSQL version.
- Service status.
- Port 5432 status.
- psql availability.
- Required packages.
- Files requiring migration.
- Recommended next steps.

Stop after inspection and wait for approval.