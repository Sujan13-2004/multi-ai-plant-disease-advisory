"""
Migration Script: SQLite to PostgreSQL (PRJ-17)
Safely migrates the farmers table and existing accounts from database/plant_disease.db
into PostgreSQL (plant_disease_db) running in WSL.
Preserves bcrypt password hashes, IDs, timestamps, and prevents duplicate records.
"""

import os
import sys
import sqlite3
import psycopg2
from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

# Load environment configuration from .env
load_dotenv(".env")

PG_HOST = os.getenv("POSTGRES_SERVER", "127.0.0.1")
PG_PORT = int(os.getenv("POSTGRES_PORT", 5432))
PG_USER = os.getenv("POSTGRES_USER", "plantai_user")
PG_PASSWORD = os.getenv("POSTGRES_PASSWORD", "")
PG_DB = os.getenv("POSTGRES_DB", "plant_disease_db")

SQLITE_PATH = Path("database/plant_disease.db")


def migrate():
    if not SQLITE_PATH.exists():
        raise FileNotFoundError(f"SQLite database file not found at {SQLITE_PATH}")

    print(f"Connecting to SQLite: {SQLITE_PATH}...")
    sqlite_conn = sqlite3.connect(str(SQLITE_PATH))
    sqlite_conn.row_factory = sqlite3.Row
    sqlite_cur = sqlite_conn.cursor()

    # Read SQLite farmers
    sqlite_cur.execute("SELECT id, full_name, email, mobile_number, hashed_password, preferred_language, is_active, created_at FROM farmers ORDER BY id;")
    sqlite_rows = sqlite_cur.fetchall()
    print(f"Read {len(sqlite_rows)} farmer records from SQLite.")

    # Connect to PostgreSQL
    print(f"Connecting to PostgreSQL at {PG_HOST}:{PG_PORT}/{PG_DB} as user '{PG_USER}'...")
    pg_conn = psycopg2.connect(
        host=PG_HOST,
        port=PG_PORT,
        dbname=PG_DB,
        user=PG_USER,
        password=PG_PASSWORD,
        connect_timeout=5
    )
    pg_cur = pg_conn.cursor()

    try:
        # Phase 3: Create table matching SQLite schema
        print("Creating PostgreSQL farmers table schema if not exists...")
        pg_cur.execute("""
            CREATE TABLE IF NOT EXISTS farmers (
                id SERIAL PRIMARY KEY,
                full_name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                mobile_number VARCHAR(20) NOT NULL,
                hashed_password TEXT NOT NULL,
                preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
            CREATE INDEX IF NOT EXISTS idx_farmers_email ON farmers(email);
        """)
        pg_conn.commit()
        print("PostgreSQL farmers table and index verified.")

        # Phase 4: Migrate farmer records
        migrated_count = 0
        for row in sqlite_rows:
            is_active_bool = bool(row["is_active"])
            pg_cur.execute(
                """
                INSERT INTO farmers (id, full_name, email, mobile_number, hashed_password, preferred_language, is_active, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (email) DO UPDATE SET
                    full_name = EXCLUDED.full_name,
                    mobile_number = EXCLUDED.mobile_number,
                    hashed_password = EXCLUDED.hashed_password,
                    preferred_language = EXCLUDED.preferred_language,
                    is_active = EXCLUDED.is_active;
                """,
                (
                    row["id"],
                    row["full_name"],
                    row["email"].lower().strip(),
                    row["mobile_number"],
                    row["hashed_password"],
                    row["preferred_language"],
                    is_active_bool,
                    row["created_at"],
                )
            )
            migrated_count += 1

        # Synchronize PostgreSQL autoincrement sequence
        pg_cur.execute("SELECT setval('farmers_id_seq', COALESCE((SELECT MAX(id) FROM farmers), 1));")
        pg_conn.commit()
        print(f"Successfully migrated {migrated_count} farmer accounts into PostgreSQL.")

        # Verification
        pg_cur.execute("SELECT COUNT(*) FROM farmers;")
        pg_count = pg_cur.fetchone()[0]
        print(f"Total farmer accounts in PostgreSQL: {pg_count}")

        pg_cur.execute("SELECT id, full_name, email, mobile_number, preferred_language, is_active FROM farmers ORDER BY id;")
        for r in pg_cur.fetchall():
            print(f"  Verified Account ID {r[0]}: Name='{r[1]}', Email='{r[2]}', Mobile='{r[3]}', Lang='{r[4]}', Active={r[5]}")

        # Verify bcrypt hash validation using backend's security module
        from backend.app.core.security import verify_password

        pg_cur.execute("SELECT hashed_password FROM farmers WHERE email = 'demo@plantai.org';")
        demo_pwd_hash = pg_cur.fetchone()[0]
        is_demo_valid = verify_password("PlantAI@2026", demo_pwd_hash)
        print(f"Verified demo account password hash integrity: {'VALID' if is_demo_valid else 'INVALID'}")
        assert is_demo_valid, "Bcrypt hash integrity check failed!"

        print("ALL MIGRATION CHECKS PASSED.")
    finally:
        pg_cur.close()
        pg_conn.close()
        sqlite_cur.close()
        sqlite_conn.close()


if __name__ == "__main__":
    migrate()
