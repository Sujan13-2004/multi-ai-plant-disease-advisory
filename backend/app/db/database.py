"""
Database Management Layer for PRJ-17 Farmer Authentication.
Connects to PostgreSQL database with thread-safe connection pooling
and RealDictCursor row mapping.
Maintains backward compatibility with synchronous callers.
"""

import logging
import threading
from typing import Optional, Dict, Any
import psycopg2
from psycopg2.extras import RealDictCursor
from psycopg2.pool import ThreadedConnectionPool
from backend.app.core.config import settings
from backend.app.core.security import get_password_hash

logger = logging.getLogger(__name__)

_POOL: Optional[ThreadedConnectionPool] = None
_POOL_LOCK = threading.Lock()
_DB_INITIALIZED = False


class PooledConnectionWrapper:
    """
    Wrapper around psycopg2 connection from ThreadedConnectionPool.
    Ensures cursor produces dict-like RealDictRow objects, provides
    convenience .execute() method, and returns connection to pool on .close().
    """
    def __init__(self, conn, pool: ThreadedConnectionPool):
        self._conn = conn
        self._pool = pool
        self._closed = False

    def cursor(self, *args, **kwargs):
        if "cursor_factory" not in kwargs:
            kwargs["cursor_factory"] = RealDictCursor
        return self._conn.cursor(*args, **kwargs)

    def commit(self):
        return self._conn.commit()

    def rollback(self):
        return self._conn.rollback()

    def execute(self, query: str, vars: Optional[tuple] = None):
        cur = self.cursor()
        cur.execute(query, vars)
        return cur

    def close(self):
        if not self._closed:
            self._closed = True
            try:
                if not self._conn.closed:
                    self._conn.rollback()
                self._pool.putconn(self._conn)
            except Exception as e:
                logger.warning(f"Error returning connection to pool: {e}")

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if exc_type:
            self.rollback()
        self.close()

    def __getattr__(self, name):
        return getattr(self._conn, name)


def _get_pool() -> ThreadedConnectionPool:
    """Retrieve or initialize the thread-safe connection pool."""
    global _POOL
    if _POOL is None or _POOL.closed:
        with _POOL_LOCK:
            if _POOL is None or _POOL.closed:
                try:
                    _POOL = ThreadedConnectionPool(
                        minconn=1,
                        maxconn=10,
                        host=settings.POSTGRES_SERVER,
                        port=settings.POSTGRES_PORT,
                        user=settings.POSTGRES_USER,
                        password=settings.POSTGRES_PASSWORD,
                        dbname=settings.POSTGRES_DB,
                        cursor_factory=RealDictCursor
                    )
                    logger.info("PostgreSQL ThreadedConnectionPool initialized.")
                except Exception as e:
                    logger.error(f"Failed to initialize PostgreSQL connection pool: {e}")
                    raise
    return _POOL


def close_pool():
    """Closes all connections in the pool."""
    global _POOL
    with _POOL_LOCK:
        if _POOL is not None and not _POOL.closed:
            _POOL.closeall()
            _POOL = None


def get_connection() -> PooledConnectionWrapper:
    """Returns a PostgreSQL connection from the connection pool."""
    pool = _get_pool()
    conn = pool.getconn()
    return PooledConnectionWrapper(conn, pool)


def init_db(force: bool = False):
    """
    Initializes the PostgreSQL database schema once.
    Creates farmers table if it does not already exist.
    Seeds the demo agronomist account for system testing and backward compatibility.
    """
    global _DB_INITIALIZED
    if _DB_INITIALIZED and not force:
        return

    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("""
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
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_farmers_email ON farmers(email);")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS diagnosis_history (
                id SERIAL PRIMARY KEY,
                farmer_id INTEGER NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
                crop_name VARCHAR(100),
                disease_name VARCHAR(255),
                confidence FLOAT,
                prediction_result VARCHAR(30),
                image_count INTEGER DEFAULT 1,
                preferred_language VARCHAR(10) DEFAULT 'en',
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_diagnosis_history_farmer_id ON diagnosis_history(farmer_id);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_diagnosis_history_created_at ON diagnosis_history(created_at);")
        conn.commit()

        # Seed demo user if not present
        cursor.execute("SELECT id FROM farmers WHERE email = %s", ("demo@plantai.org",))
        if not cursor.fetchone():
            cursor.execute(
                """
                INSERT INTO farmers (full_name, email, mobile_number, hashed_password, preferred_language, is_active)
                VALUES (%s, %s, %s, %s, %s, TRUE)
                """,
                (
                    "Demo Agronomist",
                    "demo@plantai.org",
                    "9876543210",
                    get_password_hash("PlantAI@2026"),
                    "en",
                ),
            )
            conn.commit()
            logger.info("Demo agronomist seeded successfully into PostgreSQL database.")
        _DB_INITIALIZED = True
    finally:
        conn.close()


def get_farmer_by_email(email: str) -> Optional[Dict[str, Any]]:
    """Retrieve farmer profile by normalized email address."""
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT id, full_name, email, mobile_number, hashed_password, preferred_language, is_active, created_at
            FROM farmers
            WHERE LOWER(email) = LOWER(%s)
            """,
            (email.strip(),),
        )
        row = cursor.fetchone()
        if row:
            return dict(row)
        return None
    finally:
        conn.close()


def get_farmer_by_id(farmer_id: int) -> Optional[Dict[str, Any]]:
    """Retrieve farmer profile by ID."""
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT id, full_name, email, mobile_number, hashed_password, preferred_language, is_active, created_at
            FROM farmers
            WHERE id = %s
            """,
            (farmer_id,),
        )
        row = cursor.fetchone()
        if row:
            return dict(row)
        return None
    finally:
        conn.close()


def create_farmer(
    full_name: str,
    email: str,
    mobile_number: str,
    hashed_password: str,
    preferred_language: str = "en",
) -> Dict[str, Any]:
    """Create a new farmer record in the database."""
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO farmers (full_name, email, mobile_number, hashed_password, preferred_language, is_active)
            VALUES (%s, %s, %s, %s, %s, TRUE)
            RETURNING id, full_name, email, mobile_number, preferred_language, is_active, created_at;
            """,
            (
                full_name.strip(),
                email.strip().lower(),
                mobile_number.strip(),
                hashed_password,
                preferred_language,
            ),
        )
        created_row = cursor.fetchone()
        conn.commit()
        return dict(created_row)
    finally:
        conn.close()


def create_diagnosis_record(
    farmer_id: int,
    crop_name: str,
    disease_name: str,
    confidence: float,
    prediction_result: str,
    image_count: int = 1,
    preferred_language: str = "en",
) -> Dict[str, Any]:
    """Insert a diagnosis history record for an authenticated farmer."""
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO diagnosis_history (
                farmer_id, crop_name, disease_name, confidence, prediction_result, image_count, preferred_language
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING id, farmer_id, crop_name, disease_name, confidence, prediction_result, image_count, preferred_language, created_at;
            """,
            (
                int(farmer_id),
                str(crop_name) if crop_name else "Unknown",
                str(disease_name) if disease_name else "Unknown",
                float(confidence) if confidence is not None else 0.0,
                str(prediction_result) if prediction_result else "conclusive_diagnosis",
                int(image_count) if image_count else 1,
                str(preferred_language) if preferred_language else "en",
            ),
        )
        row = cursor.fetchone()
        conn.commit()
        logger.info(
            f"Database INSERT committed: diagnosis_history id={row['id']} for farmer_id={farmer_id} (crop={crop_name}, disease={disease_name})"
        )
        return dict(row)
    except Exception as e:
        conn.rollback()
        logger.error(f"Database error in create_diagnosis_record for farmer_id={farmer_id}: {e}")
        raise
    finally:
        conn.close()


def get_farmer_diagnosis_history(
    farmer_id: int,
    limit: int = 10,
    offset: int = 0
) -> Dict[str, Any]:
    """Retrieve paginated diagnosis history records for a specific farmer (newest first)."""
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT COUNT(*) as total FROM diagnosis_history WHERE farmer_id = %s",
            (farmer_id,),
        )
        total_count = cursor.fetchone()["total"]

        cursor.execute(
            """
            SELECT id, farmer_id, crop_name, disease_name, confidence, prediction_result, image_count, preferred_language, created_at
            FROM diagnosis_history
            WHERE farmer_id = %s
            ORDER BY created_at DESC, id DESC
            LIMIT %s OFFSET %s
            """,
            (farmer_id, limit, offset),
        )
        records = [dict(r) for r in cursor.fetchall()]
        return {
            "total": total_count,
            "items": records,
            "limit": limit,
            "offset": offset,
        }
    finally:
        conn.close()


# Ensure initialized once
init_db()
