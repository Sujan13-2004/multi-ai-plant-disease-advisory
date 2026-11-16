"""
Database Session Management for PRJ-17.
Provides connection handlers with PostgreSQL engine.
"""

from backend.app.core.config import settings
from backend.app.db.database import (
    get_connection,
    init_db,
    close_pool,
    create_diagnosis_record,
    get_farmer_diagnosis_history,
)

# Initialize database schema
init_db()

__all__ = [
    "get_connection",
    "init_db",
    "close_pool",
    "create_diagnosis_record",
    "get_farmer_diagnosis_history",
]
