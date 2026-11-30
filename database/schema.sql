-- =============================================================================
-- PRJ-17: Multi-AI Agent Architecture for Plant Disease Prediction and Advisory
-- Database: PostgreSQL
-- Runtime Schema Reference matching backend/app/db/database.py (init_db)
-- Note: Do NOT modify or drop populated tables in production environments;
--       backend/app/db/database.py executes these idempotent statements on startup.
-- =============================================================================

-- 1. Registered Farmers Table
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

-- 2. Farmer Diagnosis History Table (Per-Submission Evaluation across 1-3 Images)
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

CREATE INDEX IF NOT EXISTS idx_diagnosis_history_farmer_id ON diagnosis_history(farmer_id);
CREATE INDEX IF NOT EXISTS idx_diagnosis_history_created_at ON diagnosis_history(created_at);
