-- =============================================================================
-- PRJ-17: Multi-AI Agent Architecture for Plant Disease Prediction and Advisory
-- Database: PostgreSQL
-- Relational Schema aligned with Approved Technical Architecture (Project_Detail_final.docx)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'farmer', -- 'farmer', 'agronomist', 'admin'
    preferred_language VARCHAR(10) DEFAULT 'en', -- 'en', 'kn'
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Crops Table
CREATE TABLE IF NOT EXISTS crops (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    name_kannada VARCHAR(150),
    scientific_name VARCHAR(150),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Diseases Table
CREATE TABLE IF NOT EXISTS diseases (
    id SERIAL PRIMARY KEY,
    crop_id INT REFERENCES crops(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    name_kannada VARCHAR(200),
    pathogen_type VARCHAR(50), -- 'fungus', 'bacterium', 'virus', 'healthy'
    plantvillage_label VARCHAR(200) UNIQUE NOT NULL,
    symptoms TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Diagnosis History Table (Per-Submission Evaluation across 1-3 Images)
CREATE TABLE IF NOT EXISTS diagnosis_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id INT REFERENCES users(id) ON DELETE SET NULL,
    predicted_disease_id INT REFERENCES diseases(id),
    images_count INT DEFAULT 1,
    image_quality_status VARCHAR(50) DEFAULT 'usable', -- 'usable', 'enhanced', 'unusable'
    feature_metrics JSONB,
    confidence_score NUMERIC(5, 4) NOT NULL,
    uncertainty_level VARCHAR(50) DEFAULT 'low', -- 'low', 'moderate', 'high'
    multi_image_consensus BOOLEAN DEFAULT TRUE,
    selected_language VARCHAR(10) DEFAULT 'en',
    model_version VARCHAR(100) DEFAULT 'EfficientNet-B0-PlantVillage-v1.0',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Curated Advisory Logs Table (Zero Unsupported Dosages)
CREATE TABLE IF NOT EXISTS advisory_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    diagnosis_id UUID REFERENCES diagnosis_history(id) ON DELETE CASCADE,
    agent_name VARCHAR(100) DEFAULT 'Advisory Agent',
    cultural_practices JSONB,
    organic_controls JSONB,
    preventative_measures JSONB,
    kvk_expert_guidance TEXT,
    safety_notice TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_diagnosis_user ON diagnosis_history(user_id);
CREATE INDEX IF NOT EXISTS idx_diseases_label ON diseases(plantvillage_label);
