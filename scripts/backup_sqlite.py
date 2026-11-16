import sqlite3
import datetime
from pathlib import Path

def backup_sqlite():
    db_path = Path("database/plant_disease.db")
    if not db_path.exists():
        raise FileNotFoundError(f"Source database {db_path} does not exist!")

    backups_dir = Path("database/backups")
    backups_dir.mkdir(parents=True, exist_ok=True)

    timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_file = backups_dir / f"plant_disease_backup_{timestamp}.db"

    # Use Python's SQLite backup API for a clean, consistent snapshot
    src_conn = sqlite3.connect(str(db_path))
    dst_conn = sqlite3.connect(str(backup_file))

    try:
        src_conn.backup(dst_conn)
        print(f"SUCCESS: SQLite database backed up to: {backup_file}")
        print(f"Source size: {db_path.stat().st_size} bytes")
        print(f"Backup size: {backup_file.stat().st_size} bytes")

        # Verify backup integrity
        cur = dst_conn.cursor()
        cur.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = [r[0] for r in cur.fetchall()]
        print("Backup verified tables:", tables)

        cur.execute("SELECT COUNT(*) FROM farmers;")
        count = cur.fetchone()[0]
        print(f"Backup verified farmers count: {count}")
        return str(backup_file)
    finally:
        dst_conn.close()
        src_conn.close()

if __name__ == "__main__":
    backup_sqlite()
