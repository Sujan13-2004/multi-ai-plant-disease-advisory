"""
Database Management Layer for PRJ-17 Farmer Authentication.
Connects to PostgreSQL database with thread-safe connection pooling
and RealDictCursor row mapping.
Maintains backward compatibility with synchronous callers.
"""

import logging
import threading
from datetime import datetime, timezone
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
        # Minimal non-destructive mobile verification columns (preserves all existing records)
        cursor.execute("ALTER TABLE farmers ADD COLUMN IF NOT EXISTS mobile_verified BOOLEAN NOT NULL DEFAULT FALSE;")
        cursor.execute("ALTER TABLE farmers ADD COLUMN IF NOT EXISTS mobile_verified_at TIMESTAMP WITHOUT TIME ZONE;")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS mobile_verification_sessions (
                id SERIAL PRIMARY KEY,
                session_token_hash VARCHAR(64) UNIQUE NOT NULL,
                phone_e164 VARCHAR(20) NOT NULL,
                otp_hash VARCHAR(64),
                otp_provider VARCHAR(20) NOT NULL DEFAULT 'dev',
                send_count INTEGER NOT NULL DEFAULT 0,
                last_sent_at TIMESTAMP WITHOUT TIME ZONE,
                verify_attempts INTEGER NOT NULL DEFAULT 0,
                verified_at TIMESTAMP WITHOUT TIME ZONE,
                expires_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
                consumed_at TIMESTAMP WITHOUT TIME ZONE,
                client_ip VARCHAR(64),
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)
        cursor.execute("ALTER TABLE mobile_verification_sessions ADD COLUMN IF NOT EXISTS otp_hash VARCHAR(64);")
        cursor.execute("ALTER TABLE mobile_verification_sessions ADD COLUMN IF NOT EXISTS otp_provider VARCHAR(20) NOT NULL DEFAULT 'dev';")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_otp_sessions_phone_sent ON mobile_verification_sessions(phone_e164, last_sent_at);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_otp_sessions_ip_sent ON mobile_verification_sessions(client_ip, last_sent_at);")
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
            SELECT id, full_name, email, mobile_number, mobile_verified, mobile_verified_at, hashed_password, preferred_language, is_active, created_at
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
            SELECT id, full_name, email, mobile_number, mobile_verified, mobile_verified_at, hashed_password, preferred_language, is_active, created_at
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
    mobile_verified: bool = False,
    mobile_verified_at: Optional[datetime] = None,
) -> Dict[str, Any]:
    """Create a new farmer record in the database."""
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO farmers (full_name, email, mobile_number, mobile_verified, mobile_verified_at, hashed_password, preferred_language, is_active)
            VALUES (%s, %s, %s, %s, %s, %s, %s, TRUE)
            RETURNING id, full_name, email, mobile_number, mobile_verified, mobile_verified_at, preferred_language, is_active, created_at;
            """,
            (
                full_name.strip(),
                email.strip().lower(),
                mobile_number.strip(),
                bool(mobile_verified),
                mobile_verified_at,
                hashed_password,
                preferred_language,
            ),
        )
        created_row = cursor.fetchone()
        conn.commit()
        return dict(created_row)
    finally:
        conn.close()


def _utc_now_naive() -> datetime:
    """Return timezone-naive UTC datetime for consistent PostgreSQL TIMESTAMP comparisons."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def get_latest_otp_send_at(phone_e164: str) -> Optional[datetime]:
    """Return the most recent OTP send timestamp for a given phone number."""
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT MAX(last_sent_at) AS latest_sent
            FROM mobile_verification_sessions
            WHERE phone_e164 = %s
            """,
            (phone_e164,),
        )
        row = cursor.fetchone()
        return row["latest_sent"] if row and row["latest_sent"] else None
    finally:
        conn.close()


def count_recent_otp_sends(
    phone_e164: str,
    client_ip: str,
    since_dt: datetime,
) -> Dict[str, int]:
    """Count total OTP send events in the rolling window for phone and IP."""
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT COALESCE(SUM(send_count), 0) AS phone_sends
            FROM mobile_verification_sessions
            WHERE phone_e164 = %s AND last_sent_at >= %s
            """,
            (phone_e164, since_dt),
        )
        phone_sends = int(cursor.fetchone()["phone_sends"] or 0)

        ip_sends = 0
        if client_ip:
            cursor.execute(
                """
                SELECT COALESCE(SUM(send_count), 0) AS ip_sends
                FROM mobile_verification_sessions
                WHERE client_ip = %s AND last_sent_at >= %s
                """,
                (client_ip, since_dt),
            )
            ip_sends = int(cursor.fetchone()["ip_sends"] or 0)

        return {"phone_sends": phone_sends, "ip_sends": ip_sends}
    finally:
        conn.close()


def create_or_refresh_otp_session(
    session_token_hash: str,
    phone_e164: str,
    expires_at: datetime,
    sent_at: datetime,
    client_ip: str = "",
    existing_token_hash: Optional[str] = None,
    otp_hash: Optional[str] = None,
    otp_provider: str = "dev",
) -> Dict[str, Any]:
    """
    Create a new hashed OTP verification session, or refresh an existing unconsumed session
    belonging to the exact same phone number. Never stores plaintext session tokens or OTP codes.
    """
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        if existing_token_hash:
            cursor.execute(
                """
                UPDATE mobile_verification_sessions
                SET session_token_hash = %s,
                    otp_hash = %s,
                    otp_provider = %s,
                    send_count = send_count + 1,
                    last_sent_at = %s,
                    verify_attempts = 0,
                    verified_at = NULL,
                    expires_at = %s,
                    client_ip = %s
                WHERE session_token_hash = %s
                  AND phone_e164 = %s
                  AND consumed_at IS NULL
                RETURNING id, phone_e164, otp_provider, send_count, last_sent_at, verify_attempts, verified_at, expires_at, consumed_at;
                """,
                (
                    session_token_hash,
                    otp_hash,
                    otp_provider,
                    sent_at,
                    expires_at,
                    client_ip[:64],
                    existing_token_hash,
                    phone_e164,
                ),
            )
            updated = cursor.fetchone()
            if updated:
                conn.commit()
                return dict(updated)

        cursor.execute(
            """
            INSERT INTO mobile_verification_sessions (
                session_token_hash, phone_e164, otp_hash, otp_provider, send_count, last_sent_at,
                verify_attempts, verified_at, expires_at, consumed_at, client_ip, created_at
            )
            VALUES (%s, %s, %s, %s, 1, %s, 0, NULL, %s, NULL, %s, %s)
            RETURNING id, phone_e164, otp_provider, send_count, last_sent_at, verify_attempts, verified_at, expires_at, consumed_at;
            """,
            (session_token_hash, phone_e164, otp_hash, otp_provider, sent_at, expires_at, client_ip[:64], sent_at),
        )
        row = cursor.fetchone()
        conn.commit()
        return dict(row)
    finally:
        conn.close()


def get_otp_session_by_token_hash(session_token_hash: str) -> Optional[Dict[str, Any]]:
    """Retrieve a mobile verification session using its SHA-256 token digest."""
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT id, phone_e164, otp_hash, otp_provider, send_count, last_sent_at, verify_attempts,
                   verified_at, expires_at, consumed_at, client_ip, created_at
            FROM mobile_verification_sessions
            WHERE session_token_hash = %s
            """,
            (session_token_hash,),
        )
        row = cursor.fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def increment_otp_verify_attempt(session_id: int, max_attempts: int) -> Optional[int]:
    """
    Atomically increment verify_attempts if below max_attempts.
    Returns the new attempt count, or None if the limit was already reached.
    """
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE mobile_verification_sessions
            SET verify_attempts = verify_attempts + 1
            WHERE id = %s
              AND verify_attempts < %s
              AND consumed_at IS NULL
            RETURNING verify_attempts;
            """,
            (session_id, max_attempts),
        )
        row = cursor.fetchone()
        conn.commit()
        return int(row["verify_attempts"]) if row else None
    finally:
        conn.close()


def mark_otp_session_verified(
    session_id: int,
    verified_at: datetime,
    expires_at: datetime,
) -> bool:
    """Mark an unconsumed verification session as verified and purge any OTP hash."""
    init_db()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE mobile_verification_sessions
            SET verified_at = %s,
                expires_at = %s,
                otp_hash = NULL
            WHERE id = %s
              AND consumed_at IS NULL
              AND verified_at IS NULL
            RETURNING id;
            """,
            (verified_at, expires_at, session_id),
        )
        row = cursor.fetchone()
        conn.commit()
        return bool(row)
    finally:
        conn.close()


def register_verified_farmer(
    session_token_hash: str,
    phone_e164: str,
    full_name: str,
    email: str,
    hashed_password: str,
    preferred_language: str = "en",
) -> Optional[Dict[str, Any]]:
    """
    Atomically consume a verified, unexpired, unused OTP session bound to the exact
    phone_e164 and insert the new farmer row in ONE PostgreSQL transaction.
    Returns None if the session is missing, unverified, expired, mismatched, or already used.
    Rolls back session consumption automatically if the INSERT fails.
    """
    init_db()
    now_dt = _utc_now_naive()
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE mobile_verification_sessions
            SET consumed_at = %s
            WHERE session_token_hash = %s
              AND phone_e164 = %s
              AND verified_at IS NOT NULL
              AND consumed_at IS NULL
              AND expires_at > %s
            RETURNING id, verified_at;
            """,
            (now_dt, session_token_hash, phone_e164, now_dt),
        )
        consumed = cursor.fetchone()
        if not consumed:
            conn.rollback()
            return None

        cursor.execute(
            """
            INSERT INTO farmers (
                full_name, email, mobile_number, mobile_verified, mobile_verified_at,
                hashed_password, preferred_language, is_active
            )
            VALUES (%s, %s, %s, TRUE, %s, %s, %s, TRUE)
            RETURNING id, full_name, email, mobile_number, mobile_verified, mobile_verified_at,
                      preferred_language, is_active, created_at;
            """,
            (
                full_name.strip(),
                email.strip().lower(),
                phone_e164,
                consumed["verified_at"],
                hashed_password,
                preferred_language,
            ),
        )
        created_row = cursor.fetchone()
        conn.commit()
        return dict(created_row)
    except Exception:
        conn.rollback()
        raise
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
