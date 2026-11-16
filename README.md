#start code

# Multi-AI Agent Architecture for Plant Disease Prediction and Advisory

**Project ID:** PRJ-17<br/>
**Academic Degree:** Master of Computer Applications (MCA) Final-Year Project<br/>
**Approved Architecture Reference:** `Project_Detail_final.docx` (Guide Review Document)<br/>
**Repository Remote:** [https://github.com/Sujan13-2004/multi-ai-plant-disease-advisory.git](https://github.com/Sujan13-2004/multi-ai-plant-disease-advisory.git)<br/>
**Target Environment:** Windows 10/11 & Linux / WSL (Ubuntu)

---

## 1. Project Overview & Motivation

**PRJ-17** is an intelligent agricultural decision-support system designed to predict foliar plant diseases and provide context-aware, actionable agronomic advisory in the farmer's native language.

The architecture directly addresses three core agricultural constraints:
1. **Variable Image Quality:** Farmers photograph crops with entry-level smartphones under uneven outdoor lighting, yielding blur, noise, or poor contrast.
2. **Visually Confusable Foliar Symptoms:** A single photograph is often insufficient to distinguish similar foliar symptoms. The system accepts 1 to 3 images and compares evidence across angles.
3. **Language & Literacy Barriers:** Scientific agricultural terms are inaccessible to smallholder farmers. The system provides a complete Translation Layer and Multilingual Voice Assistance supporting **Kannada (`kn`)** alongside **English (`en`)**.

Rather than relying on a monolithic classifier, the system coordinates **seven cooperating agents and components** governed by strict safety and agronomist referral policies.

> [!IMPORTANT]
> The **Image Processing Agent** and **Feature Analysis Agent** are deterministic computer-vision and numerical-analysis components (OpenCV, Pillow, NumPy), not deep learning models. Only the **Disease Detection Model** (EfficientNet-B0) is a trained neural network. The unapproved Weather Context Agent has been permanently removed.

---

## 2. The Seven Approved Components

| # | Component | Technology | Responsibility |
|:---:|---|---|---|
| **1** | **Image Processing Agent** | OpenCV, Pillow | Validates format; checks blur (Laplacian variance), brightness, contrast, noise; enhances moderately degraded images; requests re-upload if unusable. |
| **2** | **Feature Analysis Agent** | OpenCV, NumPy | Segments leaf tissue; computes leaf area, lesion percentage, color (HSV/LAB), and texture metrics (GLCM). Supports upstream decision logic. |
| **3** | **Disease Detection Model** | PyTorch (EfficientNet-B0) | Input: preprocessed image (3 x 224 x 224). Classifies across **38 PlantVillage categories** (14 crops, 26 diseases, 12 healthy states) with confidence score and top-5 rankings. |
| **4** | **Multi-Image Comparison** | Rule-based consensus logic | Analyzes 1 to 3 images per submission; evaluates consensus agreement versus conflicting classifications; assigns multi-image certainty. |
| **5** | **Decision Agent** | Multi-signal synthesis | Combines image quality, visual feature metrics, model predictions, and multi-image consensus into a final diagnostic conclusion with explicit uncertainty reporting. |
| **6** | **Advisory Agent** | Curated Knowledge Base | Retrieves verified symptoms, cultural management, organic biological remedies, and preventative measures across all 38 classes. **Strictly zero unsupported pesticide dosages.** Directs escalating infections to local Krishi Vigyan Kendra (KVK). |
| **7** | **Translation Layer** | Rule-based localization | Converts structured diagnostic and advisory outputs into native **Kannada (`kn`)** or **English (`en`)**, with Web Speech API voice synthesis and speech-to-text recognition. |

---

## 3. Technology Stack

- **Backend:** Python 3.12, FastAPI, Uvicorn, Pydantic v2, Pydantic Settings
- **Machine Learning & CV:** PyTorch 2.5, Torchvision, OpenCV (`opencv-python-headless`), Pillow, NumPy, SciPy, scikit-learn
- **Database & Pooling:** PostgreSQL 16 (WSL / Native), `psycopg2-binary`, `ThreadedConnectionPool`
- **Authentication & Security:** Passlib with bcrypt, Python-Jose (JWT with HS256), OAuth2 password bearer
- **Frontend:** React 19, Vite 5, JavaScript (ES2022), CSS3 (Responsive Grid/Flexbox, Dark Agronomic Theme)
- **Voice & Accessibility:** Web Speech API (SpeechSynthesis and SpeechRecognition in `kn-IN` and `en-IN`)
- **Testing:** Pytest, HTTPX, FastAPI TestClient

---

## 4. Project Directory Structure

```
multi-ai-plant-disease-advisory/
│
├── .gitignore                      # Git exclusions (venv, node_modules, weights, datasets, .env)
├── .env.example                    # Template environment variables for local development
├── pytest.ini                      # Pytest discovery and configuration
├── requirements.txt                # Backend Python dependencies
├── README.md                       # Master project documentation
│
├── agents/                         # Multi-AI Agent Architecture (Approved 7 Components)
│   ├── __init__.py                 # Exports all 7 agents and pipeline
│   ├── image_processing_agent.py   # Component 1: Quality assessment, blur/brightness/contrast
│   ├── feature_analysis_agent.py   # Component 2: Leaf segmentation & lesion analysis
│   ├── disease_detection_model.py  # Component 3: EfficientNet-B0 inference wrapper (CUDA/CPU)
│   ├── multi_image_comparison.py   # Component 4: 1-3 image submission consensus engine
│   ├── decision_agent.py           # Component 5: Multi-signal diagnostic decision & uncertainty
│   ├── advisory_agent.py           # Component 6: Curated agricultural advisory lookup (no dosages)
│   ├── translation_layer.py        # Component 7: Kannada and English localization
│   ├── pipeline.py                 # End-to-end multi-agent pipeline orchestrator
│   └── knowledge_base/             # Curated Agricultural Knowledge Base (38 classes)
│       ├── curated_advisory_kb.py  # Comprehensive English agronomic guidelines & KVK referrals
│       └── kannada_advisory_kb.py  # Native Kannada agronomic guidelines & terminologies
│
├── backend/                        # FastAPI Application Service
│   ├── app/
│   │   ├── main.py                 # FastAPI application, CORS, router registration
│   │   ├── core/
│   │   │   ├── config.py           # Pydantic Settings configuration from .env
│   │   │   └── security.py         # Bcrypt password hashing & JWT token handling
│   │   ├── api/
│   │   │   ├── deps.py             # get_current_farmer dependency injection via JWT
│   │   │   └── v1/
│   │   │       ├── api_router.py   # API v1 routes aggregation
│   │   │       └── endpoints/
│   │   │           ├── health.py   # System health and component telemetry
│   │   │           ├── auth.py     # Farmer register, login, profile, logout
│   │   │           ├── disease.py  # 1-3 image prediction & farmer history retrieval
│   │   │           ├── advisory.py # Advisory generation & interactive Q&A chat
│   │   │           └── dataset.py  # Dataset statistics & visualizations
│   │   ├── db/
│   │   │   └── database.py         # PostgreSQL connection pool, schema init & CRUD operations
│   │   └── schemas/                # Pydantic request and response models
│   └── tests/                      # Automated test suites (> 250 tests)
│       ├── test_health.py          # System telemetry & pipeline unit tests
│       ├── test_farmer_auth.py     # Farmer registration, login, JWT protection tests
│       ├── test_diagnosis_history.py # History persistence, pagination & farmer isolation tests
│       ├── test_interactive_qa.py  # Interactive Q&A chat & voice text sanitization tests
│       └── test_38_class_kb.py     # All 38 agricultural knowledge base coverage tests
│
├── frontend/                       # React 19 + Vite Frontend SPA
│   ├── package.json                # Frontend dependencies and build scripts
│   ├── vite.config.js              # Vite server & reverse proxy configuration
│   ├── index.html                  # HTML entry point
│   ├── src/
│   │   ├── App.jsx                 # Main navigation, protected route switcher & state management
│   │   ├── App.css                 # Global styling and component layouts
│   │   ├── components/             # React modular components
│   │   │   ├── LiveDiagnosis.jsx   # 1-3 leaf image uploader, pipeline run & voice advisory
│   │   │   ├── DiagnosisHistory.jsx# Farmer diagnosis history table with pagination & filters
│   │   │   ├── Login.jsx           # Farmer authentication login form
│   │   │   ├── Register.jsx        # Farmer registration form with language selection
│   │   │   ├── FarmerProfile.jsx   # Farmer profile management & quick navigation
│   │   │   └── Phase2Dashboard.jsx # Dataset distributions and telemetry analytics
│   │   ├── services/
│   │   │   └── api.js              # Centralized backend HTTP client
│   │   └── i18n/
│   │       └── translations.js     # Bilingual translation dictionary (English & Kannada)
│   └── public/                     # Static graphics, icons, and dataset metadata
│
├── database/                       # Database Schemas & Initialization
│   ├── schema.sql                  # PostgreSQL DDL table definitions
│   ├── seeds.sql                   # Initial crops and diseases seed data
│   └── README.md                   # Database setup instructions
│
├── datasets/                       # Dataset Management & Scripts
│   ├── metadata/                   # Class mappings, dataset distribution JSON/CSV
│   │   ├── class_labels.json       # 38 PlantVillage class labels
│   │   ├── class_to_idx.json       # Class index lookup
│   │   └── dataset_statistics.json # Dataset class counts and split metrics
│   ├── scripts/                    # Scripts for dataset preparation and verification
│   └── visualizations/             # Class and split distribution chart assets
│
├── models/                         # Deep Learning Model Architecture
│   ├── architecture/
│   │   └── efficientnet_b0.py      # PyTorch EfficientNet-B0 architecture (38 classes)
│   ├── preprocessing.py            # Image transformation pipeline (224x224, ImageNet norm)
│   ├── evaluate.py                 # Accuracy, precision, recall, and F1-score evaluation
│   ├── train.py                    # Training pipeline with AdamW, Cosine Annealing, Early Stopping
│   └── weights/
│       └── .gitkeep                # Checkpoint placeholder (.pth weights excluded from git)
│
├── notebooks/                      # Jupyter Training Notebooks
│   └── Phase3_EfficientNet_B0_Training.ipynb # Google Colab / GPU training notebook
│
├── docs/                           # Architectural Documentation
│   ├── ARCHITECTURE.md             # Blueprint of the 7-component system
│   ├── API_SPECIFICATION.md        # REST API endpoints reference
│   ├── DATABASE_SCHEMA.md          # PostgreSQL ERD and table relationship specs
│   └── MODEL_TRAINING.md           # Model training parameters and evaluation metrics
│
└── scripts/                        # Utility & Migration Scripts
    ├── migrate_sqlite_to_postgres.py # SQLite to PostgreSQL data migration script
    ├── backup_sqlite.py            # Local SQLite backup utility
    └── build_knowledge_bases.py    # Knowledge base generation script
```

---

## 5. Prerequisites & Environment Setup

### System Prerequisites
- **Python:** 3.12.x recommended
- **Node.js:** v18.x or v20.x with `npm`
- **PostgreSQL:** Version 14, 15, or 16 (Installed natively on Windows or in WSL Ubuntu)
- **Git:** Version 2.30+

### Clone the Repository
```bash
git clone https://github.com/Sujan13-2004/multi-ai-plant-disease-advisory.git
cd multi-ai-plant-disease-advisory
```

---

## 6. PostgreSQL Database Setup

1. **Start PostgreSQL service:**
   - On Windows: Ensure the PostgreSQL Windows Service is running.
   - On WSL (Ubuntu):
     ```bash
     sudo service postgresql start
     ```

2. **Create the Database and User:**
   ```bash
   sudo -u postgres psql
   ```
   Execute the following SQL commands:
   ```sql
   CREATE DATABASE plant_disease_db;
   CREATE USER plantai_user WITH ENCRYPTED PASSWORD 'your_secure_password';
   GRANT ALL PRIVILEGES ON DATABASE plant_disease_db TO plantai_user;
   ALTER DATABASE plant_disease_db OWNER TO plantai_user;
   \c plant_disease_db
   GRANT ALL ON SCHEMA public TO plantai_user;
   \q
   ```

3. **Schema Initialization:**
   The backend automatically creates the `farmers` and `diagnosis_history` tables and seeds the `Demo Agronomist` account upon initial startup (`init_db()`).

---

## 7. Backend Setup & Startup

1. **Create and Activate Virtual Environment:**
   ```powershell
   # Windows (PowerShell)
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```
   ```bash
   # Linux / macOS / WSL
   python3 -m venv venv
   source venv/bin/activate
   ```

2. **Install Python Dependencies:**
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to create your local `.env`:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your actual database credentials:
   ```env
   PROJECT_NAME="Multi-AI Plant Disease Prediction and Advisory"
   PROJECT_ID="PRJ-17"
   SECRET_KEY="generate-a-strong-random-secret-key"
   ALGORITHM="HS256"
   ACCESS_TOKEN_EXPIRE_MINUTES=1440

   POSTGRES_SERVER="127.0.0.1"
   POSTGRES_PORT=5432
   POSTGRES_USER="plantai_user"
   POSTGRES_PASSWORD="your_secure_password"
   POSTGRES_DB="plant_disease_db"

   BACKEND_CORS_ORIGINS=["http://localhost:5173", "http://127.0.0.1:5173"]
   ```

4. **Run Automated Tests:**
   ```bash
   pytest -v
   ```
   All test suites should pass cleanly.

5. **Start FastAPI Development Server:**
   ```bash
   uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
   ```
   - **Swagger Interactive API Documentation:** [http://localhost:8000/docs](http://localhost:8000/docs)
   - **ReDoc Documentation:** [http://localhost:8000/redoc](http://localhost:8000/redoc)
   - **Health Telemetry:** [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

---

## 8. Frontend Setup & Startup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Run Production Build Verification:**
   ```bash
   npm run build
   ```

4. **Start Vite Development Server:**
   ```bash
   npm run dev
   ```
   - Open your browser at: [http://localhost:5173](http://localhost:5173)

---

## 9. Model Checkpoint Setup

The project uses a custom-trained **PyTorch EfficientNet-B0** classifier trained on 54,305 PlantVillage images across 38 categories:
- **Architecture:** EfficientNet-B0 (Dropout = 0.2, Linear Head = 1280 -> 38)
- **Target File Location:** `models/weights/efficientnet_b0_plantvillage_best.pth`
- **File Size:** ~46.9 MB

> [!NOTE]
> Binary `.pth` weight files are excluded from Git to prevent repository bloat. When the weights file is absent, the backend runs in **architecture mode**, enabling UI, tests, database operations, and mock evaluations.
>
> To enable full deep learning predictions:
> 1. Obtain `efficientnet_b0_plantvillage_best.pth` from the team cloud drive or GitHub Releases.
> 2. Place it into `models/weights/efficientnet_b0_plantvillage_best.pth`.
> 3. Restart the backend service. The startup log will display: `Loaded trained weights from: models/weights/efficientnet_b0_plantvillage_best.pth`.

---

## 10. Default Seed Account for Testing

For immediate testing, the database automatically seeds a demo agronomist account:
- **Email:** `demo@plantai.org`
- **Password:** `PlantAI@2026`
- **Role:** Agronomist / Farmer
- **Language:** English (`en`)

You can also click **🌱 Register** on the frontend to create a new farmer account with your preferred language (Kannada or English).

---

## 11. Instructions for Collaborators & Future Development

If you are continuing development on this repository:

1. **Branching Strategy:**
   - Always create a feature branch before making changes:
     ```bash
     git checkout -b friend-development
     ```
   - Do not commit directly to `main`.
2. **Never Commit Secrets:**
   - Keep your local `.env`, SQLite `.db` files, and `.pth` weight files uncommitted.
   - Verify with `git status` before committing.
3. **Run All Tests Before Committing:**
   ```bash
   pytest backend/tests/test_health.py -v
   pytest backend/tests/test_farmer_auth.py -v
   pytest backend/tests/test_diagnosis_history.py -v
   pytest backend/tests/test_interactive_qa.py -v
   npm --prefix frontend run build
   ```
4. **Push and Create a Pull Request:**
   ```bash
   git push origin friend-development
   ```
   Open a Pull Request on GitHub targeting `main` for review.
