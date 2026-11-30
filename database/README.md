# PostgreSQL Database (PRJ-17)

## Overview
PostgreSQL (version 14–16) is the designated relational database engine for PRJ-17, connecting via `psycopg2-binary` (`ThreadedConnectionPool`) configured from `.env` (`backend/app/core/config.py`).

## Runtime Schema Architecture (`backend/app/db/database.py`)
The runtime backend initializes and manages two relational tables via `init_db()`:

1. **`farmers`**
   - `id` (`SERIAL PRIMARY KEY`)
   - `full_name` (`VARCHAR(255) NOT NULL`)
   - `email` (`VARCHAR(255) UNIQUE NOT NULL`)
   - `mobile_number` (`VARCHAR(20) NOT NULL`)
   - `hashed_password` (`TEXT NOT NULL`, bcrypt hash)
   - `preferred_language` (`VARCHAR(10) NOT NULL DEFAULT 'en'`, `'en'` or `'kn'`)
   - `is_active` (`BOOLEAN NOT NULL DEFAULT TRUE`)
   - `created_at` (`TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP`)
   - Index: `idx_farmers_email` on `farmers(email)`

2. **`diagnosis_history`**
   - `id` (`SERIAL PRIMARY KEY`)
   - `farmer_id` (`INTEGER NOT NULL REFERENCES farmers(id) ON DELETE CASCADE`)
   - `crop_name` (`VARCHAR(100)`)
   - `disease_name` (`VARCHAR(255)`)
   - `confidence` (`FLOAT`)
   - `prediction_result` (`VARCHAR(30)`)
   - `image_count` (`INTEGER DEFAULT 1`)
   - `preferred_language` (`VARCHAR(10) DEFAULT 'en'`)
   - `created_at` (`TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP`)
   - Indexes: `idx_diagnosis_history_farmer_id` and `idx_diagnosis_history_created_at`

## Setup & Initialization on a Fresh Machine

1. **Create Database and Application Role (`psql` as superuser `postgres`):**
   ```sql
   CREATE DATABASE plant_disease_db;
   CREATE USER plantai_user WITH ENCRYPTED PASSWORD 'your_secure_password';
   GRANT ALL PRIVILEGES ON DATABASE plant_disease_db TO plantai_user;
   ALTER DATABASE plant_disease_db OWNER TO plantai_user;
   \c plant_disease_db
   GRANT ALL ON SCHEMA public TO plantai_user;
   ```

2. **Automatic Initialization (Recommended):**
   Once `.env` is configured and PostgreSQL is running on `127.0.0.1:5432`, starting the FastAPI backend (`uvicorn backend.app.main:app ...`) automatically executes `backend/app/db/database.py::init_db()`, creating `farmers` and `diagnosis_history` if missing and seeding the demo account (`demo@plantai.org`) idempotently.

3. **Manual Schema Reference (Optional):**
   To apply the matching DDL manually without altering existing data:
   ```powershell
   psql -h 127.0.0.1 -p 5432 -U plantai_user -d plant_disease_db -f database/schema.sql
   ```

> **Note:** Curated crop and disease agronomic guidance (38 PlantVillage classes in English and Kannada) is served from the curated knowledge base modules (`agents/knowledge_base/`) rather than database tables, ensuring zero unapproved chemical dosage drift. `database/seeds.sql` is preserved only as an earlier reference artifact and is not required at runtime.
