# Database Schema Documentation (PRJ-17)

## Database Engine
- **RDBMS:** PostgreSQL (14+)
- **ORM / Driver:** SQLAlchemy 2.0 (Async) + `asyncpg` / `psycopg2-binary`

## Approved Architecture Reference
Aligned with `Project_Detail_final.docx` (MCA Technical Design).

---

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ DIAGNOSIS_HISTORY : submits
    CROPS ||--|{ DISEASES : categorizes
    DISEASES ||--o{ DIAGNOSIS_HISTORY : identified_in
    DIAGNOSIS_HISTORY ||--|| ADVISORY_LOGS : generates

    USERS {
        int id PK
        string email UK
        string hashed_password
        string full_name
        string role
        string preferred_language
        boolean is_active
        timestamp created_at
    }

    CROPS {
        int id PK
        string name UK
        string name_kannada
        string scientific_name
        text description
        timestamp created_at
    }

    DISEASES {
        int id PK
        int crop_id FK
        string name
        string name_kannada
        string pathogen_type
        string plantvillage_label UK
        text symptoms
        timestamp created_at
    }

    DIAGNOSIS_HISTORY {
        uuid id PK
        int user_id FK
        int predicted_disease_id FK
        int images_count
        string image_quality_status
        jsonb feature_metrics
        numeric confidence_score
        string uncertainty_level
        boolean multi_image_consensus
        string selected_language
        string model_version
        timestamp created_at
    }

    ADVISORY_LOGS {
        uuid id PK
        uuid diagnosis_id FK
        string agent_name
        jsonb cultural_practices
        jsonb organic_controls
        jsonb preventative_measures
        text kvk_expert_guidance
        text safety_notice
        timestamp created_at
    }
```

---

## Tables Detail

### 1. `users`
Maintains user records for farmers, agronomists, and system administrators with bcrypt password hashes and language preference (`en` or `kn`).

### 2. `crops`
Reference catalog of crops with both English and Kannada nomenclature.

### 3. `diseases`
38 PlantVillage foliar disease categories linked to crops and symptoms in English and Kannada.

### 4. `diagnosis_history`
Stores diagnostic submissions across 1 to 3 images, including image quality classification (`usable`, `enhanced`, `unusable`), segmented feature statistics, confidence scores, multi-image consensus flags, and explicit uncertainty levels.

### 5. `advisory_logs`
Stores the curated cultural, organic, and preventative management guidance retrieved by the Advisory Agent. Strictly records verified non-dosage agricultural advice and Krishi Vigyan Kendra (KVK) referral audit trails.
