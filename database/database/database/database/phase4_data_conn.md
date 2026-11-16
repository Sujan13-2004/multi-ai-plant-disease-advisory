We are starting the PostgreSQL migration for my PRJ-17 Plant Disease Prediction and Advisory project.

### PostgreSQL Setup (Already Completed)

PostgreSQL 16.15 is installed and running in WSL Ubuntu 24.04.

A separate database and user have been created successfully.

- Database name: plant_disease_db
- Username: plantai_user
- Host: 127.0.0.1
- Port: 5432
- Password: Read from my local environment configuration. Do not hardcode or expose it.

I successfully connected to this database using psql.

### Main Objective

Migrate the existing PRJ-17 backend from SQLite to PostgreSQL without losing existing farmer accounts or breaking any functionality.

### Step 1: Inspect the Existing Project

Inspect the following:

1. Current SQLite database connection.
2. SQLAlchemy models and database configuration.
3. Farmer registration and login.
4. JWT authentication.
5. Farmer profile functionality.
6. Existing database tables and records.
7. Existing PostgreSQL schema.sql and seeds.sql.
8. All backend files that use SQLite.
9. Current requirements.txt and installed database dependencies.
10. PostgreSQL connectivity from Windows to WSL.

### Step 2: Prepare a Migration Plan

Identify:

- Tables that need to be created in PostgreSQL.
- Differences between SQLite and PostgreSQL schemas.
- How to migrate existing farmer accounts.
- How to preserve bcrypt password hashes.
- Required changes to backend configuration.
- Required environment variables.
- Required database dependencies.
- How to verify the migration.

### Important Safety Rules

- DO NOT delete the existing SQLite database.
- DO NOT modify or delete existing farmer records.
- DO NOT reset passwords.
- DO NOT expose database passwords.
- DO NOT commit .env files to GitHub.
- DO NOT create duplicate tables unnecessarily.
- DO NOT change the approved seven-component project architecture.
- Preserve all existing frontend and backend functionality.
- Do not introduce new agents or unnecessary features.

### Step 3: Final Report

First, complete the inspection and provide a report containing:

1. Current database architecture.
2. Existing SQLite tables and record counts.
3. PostgreSQL connection test results.
4. Files that need modification.
5. Proposed PostgreSQL schema.
6. Safe migration procedure.
7. Risks and precautions.
8. Testing plan.

**IMPORTANT: This is an inspection-only task. Do not modify code, migrate data, or install packages yet. Wait for my approval before implementation.**