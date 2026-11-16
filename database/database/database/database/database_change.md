APPROVED: Begin PostgreSQL migration for PRJ-17.

PostgreSQL 16.15 is running in WSL Ubuntu 24.04.

### PostgreSQL connection details

Host: 127.0.0.1
Port: 5432
Database: plant_disease_db
Username: plantai_user
Password: Read securely from the project's local .env file.

### OBJECTIVE

Migrate the existing PRJ-17 backend from SQLite to PostgreSQL while preserving all existing farmer accounts and application functionality.

### PHASE 1: BACKUP AND SAFETY

1. Create a timestamped backup of database/plant_disease.db using Python's SQLite backup API.
2. Preserve the original SQLite database.
3. Check .gitignore and ensure .env and database backup files are not committed to GitHub.
4. Never print passwords, JWT secrets or password hashes in logs.
5. Stop immediately if the backup fails.

### PHASE 2: POSTGRESQL CONFIGURATION

1. Install psycopg2-binary in the project's existing virtual environment.
2. Create or update the root .env file.
3. Configure PostgreSQL using environment variables.
4. Use a synchronous PostgreSQL connection approach because the existing database functions use synchronous sqlite3.
5. Do not introduce an unnecessary asynchronous database rewrite.
6. Verify PostgreSQL connectivity before modifying the active backend database implementation.

### PHASE 3: DATABASE SCHEMA

Create the PostgreSQL farmers table matching the existing SQLite structure:

- id: SERIAL PRIMARY KEY
- full_name: VARCHAR
- email: VARCHAR UNIQUE NOT NULL
- mobile_number: VARCHAR(20) NOT NULL
- hashed_password: TEXT NOT NULL
- preferred_language: VARCHAR DEFAULT 'en'
- is_active: BOOLEAN DEFAULT TRUE
- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

Preserve the existing application's expected data types and behavior.

Do not create unrelated tables or features.

### PHASE 4: MIGRATE EXISTING FARMER ACCOUNTS

Migrate the two existing accounts from SQLite into PostgreSQL.

Requirements:
1. Preserve full_name, email and mobile_number.
2. Preserve the original bcrypt password hashes exactly.
3. Preserve preferred_language, is_active and created_at.
4. Prevent duplicate account insertion.
5. Verify migrated record counts.
6. Never display password hashes.
7. Do not delete SQLite records.

Use a safe, repeatable migration script.

### PHASE 5: BACKEND INTEGRATION

Update the required database files:

- backend/app/db/database.py
- backend/app/db/session.py
- backend/app/core/config.py
- Other database-dependent files only when necessary.

Preserve existing function signatures, including:

- get_farmer_by_email()
- create_farmer()
- get_farmer_by_id()

Update SQL parameter placeholders and database-specific queries correctly.

Preserve:
- Farmer registration
- Login
- JWT authentication
- Farmer profile
- Password verification
- Existing API response formats

Do not change frontend functionality or the approved seven-component architecture.

### PHASE 6: TESTING

Run:

1. PostgreSQL connection test.
2. Farmer account migration verification.
3. Existing authentication tests.
4. Registration test.
5. Login test.
6. Profile test.
7. JWT-protected endpoint test.
8. Existing backend regression tests.
9. Frontend production build.

Do not use real farmer accounts for destructive tests.

If a test fails, identify the actual error and fix it without deleting existing data.

### IMPORTANT RULES

- Never delete database/plant_disease.db.
- Never delete the SQLite backup.
- Never reset existing passwords.
- Never expose secrets.
- Never commit .env.
- Never modify model weights, training datasets or prediction logic unnecessarily.
- Do not claim tests passed unless their actual output confirms it.
- Stop and report any blocking error instead of silently bypassing it.

### FINAL REPORT

Provide:

1. Backup file location.
2. PostgreSQL connection status.
3. Tables created.
4. Number of farmer accounts migrated.
5. Files modified.
6. Tests executed and exact pass/fail counts.
7. Frontend build result.
8. Remaining issues.
9. Instructions to run the migrated application.

Complete the migration carefully and provide the final report.