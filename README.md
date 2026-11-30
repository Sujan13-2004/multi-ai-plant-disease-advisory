# Multi-AI Agent Architecture for Plant Disease Prediction and Advisory

**Project ID:** PRJ-17  
**Repository:** [https://github.com/Sujan13-2004/multi-ai-plant-disease-advisory](https://github.com/Sujan13-2004/multi-ai-plant-disease-advisory)  
**Target Environment:** Windows 10/11 (PowerShell) & Linux / WSL (Ubuntu)

---

## 1. Project Introduction

**PRJ-17 (Multi-AI Agent Architecture for Plant Disease Prediction and Advisory)** is a full-stack crop health diagnostic and agronomic advisory platform. Farmers can upload 1 to 3 leaf photographs, receive disease predictions powered by a trained **EfficientNet-B0** neural network across **38 PlantVillage classes**, view consensus-verified explanations, ask follow-up agricultural questions in **English** or **Kannada**, use hands-free Web Speech voice assistance, and download a structured 6-section bilingual **PDF Report**.

> [!IMPORTANT]
> Only the **Disease Detection Model** (`EfficientNet-B0`) is a trained deep-learning network. The **Image Processing Agent** and **Feature Analysis Agent** use deterministic computer-vision and quantitative logic. The earlier Weather Context Agent is not part of the approved 7-component architecture.

---

## 2. Problem Statement

Smallholder farmers often face three practical challenges when using single-model plant disease detectors:
1. **Inconsistent Smartphone Photo Quality:** Outdoor shadows, motion blur, and low contrast reduce classifier reliability when images are fed directly into a CNN without quality checks.
2. **Ambiguous Single-Angle Symptoms:** Early foliar infections across related crops look visually similar from a single angle; relying on one photo without consensus validation leads to overconfident errors.
3. **Language, Readability & Chemical Safety Barriers:** Standard ML tools output raw English class labels or unsafe pesticide guesses rather than verified, native-language agronomic guidance (such as Kannada) grounded in Krishi Vigyan Kendra (KVK) standards.

---

## 3. Project Objectives

1. **Pre-Inference Quality & Feature Analysis:** Validate uploaded image blur, brightness, contrast, and resolution before classification, rejecting unreadable inputs and computing supporting leaf metrics.
2. **Multi-Image Consensus Diagnosis:** Classify 1 to 3 leaf images across 38 crop-disease categories using PyTorch `EfficientNet-B0` and cross-check predictions for agreement or uncertainty.
3. **Evidence-Based Decision & Safety Policy:** Combine quality, visual features, model probabilities, and consensus into a transparent diagnostic conclusion while never fabricating unverified chemical dosages.
4. **Bilingual Accessibility (`en` / `kn`):** Deliver structured English and authentic Kannada advisory responses, Web Speech voice input/output, Interactive Q&A, and downloadable Unicode PDF reports.
5. **Authenticated Farmer History:** Protect prediction and chat endpoints with bcrypt/JWT authentication and persist farmer diagnosis history in PostgreSQL.

---

## 4. Seven Approved Main Components

| # | Component | Implementation | Role in Pipeline |
|---:|---|---|---|
| **1** | **Image Processing Agent** | Pillow, NumPy (`agents/image_processing_agent.py`) | Checks resolution, blur (Laplacian variance), brightness, and contrast; enhances moderately soft images; flags unusable inputs. |
| **2** | **Feature Analysis Agent** | NumPy / structured metrics (`agents/feature_analysis_agent.py`) | Outputs leaf coverage, lesion ratio, healthy tissue %, chlorosis index, and texture homogeneity to support decisions. |
| **3** | **Disease Detection Model** | PyTorch EfficientNet-B0 (`agents/disease_detection_model.py`) | Classifies `3 x 224 x 224` RGB tensors across **38 PlantVillage classes** (14 crops), returning confidence and top-5 rankings. |
| **4** | **Multi-Image Comparison** | Consensus logic (`agents/multi_image_comparison.py`) | Evaluates 1–3 submitted images to detect strong agreement, partial agreement, or conflicting disease signals. |
| **5** | **Decision Agent** | Rule-based synthesis (`agents/decision_agent.py`) | Combines quality, features, predictions, and consensus into a conclusive, uncertain, or re-upload conclusion. |
| **6** | **Advisory Agent** | Curated Knowledge Base (`agents/advisory_agent.py`) | Retrieves verified cultural, organic, preventative, and KVK guidance for all 38 classes and powers Interactive Q&A. |
| **7** | **Translation Layer** | Rule-based localization (`agents/translation_layer.py`) | Generates pure English (`en`) and Kannada (`kn`) output bundles (`translations.en`, `translations.kn`) without altering numeric scores. |

---

## 5. Technology Stack

- **Backend:** Python 3.12, FastAPI, Uvicorn, Pydantic v2, Pydantic Settings
- **Deep Learning & Computer Vision:** PyTorch (`torch`, `torchvision`), `timm`, `opencv-python-headless`, Pillow, NumPy, Pandas, Matplotlib
- **Database & Auth:** PostgreSQL 14–16, `psycopg2-binary` (`ThreadedConnectionPool`), `bcrypt`, `python-jose[cryptography]` (HS256 JWT)
- **Frontend:** React 19, Vite 5, JavaScript (ES2022), `pdfmake` (`^0.3.14`), CSS3
- **Accessibility & Fonts:** Web Speech API (`en-IN`, `kn-IN`), bundled Unicode `NotoSans` & `NotoSansKannada` TTF fonts (`frontend/public/fonts/`)
- **Testing:** `pytest`, `pytest-asyncio`, `httpx` (FastAPI `TestClient`), Node assertions (`frontend/verify_voice_assistant.js`)

---

## 6. Project Folder Structure

```text
multi-ai-plant-disease-advisory/
├── .env.example                            # Template environment variables (placeholders only)
├── .gitignore                              # Excludes .env, venv/, node_modules/, dist/, *.pth, raw/processed datasets
├── pytest.ini                              # Pytest discovery settings
├── requirements.txt                        # Python backend and ML dependencies
├── README.md                               # Project documentation & setup guide
│
├── agents/                                 # 7-Component Multi-AI Pipeline
│   ├── image_processing_agent.py           # Component 1
│   ├── feature_analysis_agent.py           # Component 2
│   ├── disease_detection_model.py          # Component 3 (EfficientNet-B0 wrapper)
│   ├── multi_image_comparison.py           # Component 4
│   ├── decision_agent.py                   # Component 5
│   ├── advisory_agent.py                   # Component 6 + Interactive Q&A logic
│   ├── translation_layer.py                # Component 7 (English & Kannada)
│   ├── pipeline.py                         # Main pipeline orchestrator
│   └── knowledge_base/                     # 38-class EN & KN curated agricultural KBs
│
├── backend/
│   ├── app/
│   │   ├── main.py                         # FastAPI app, CORS & /api/v1 router
│   │   ├── core/                           # config.py (.env settings), security.py (JWT/bcrypt)
│   │   ├── api/v1/endpoints/               # health.py, auth.py, disease.py, advisory.py, dataset.py
│   │   ├── db/database.py                  # PostgreSQL pool, init_db(), CRUD functions
│   │   └── schemas/                        # Pydantic request/response schemas
│   └── tests/                              # Automated pytest test suites
│
├── frontend/
│   ├── package.json                        # React 19, Vite 5, pdfmake, oxlint
│   ├── package-lock.json                   # Locked npm dependency tree
│   ├── vite.config.js                      # Vite dev server & /api proxy
│   ├── verify_voice_assistant.js           # Node verification for voice & EN/KN speech text
│   ├── public/
│   │   ├── fonts/                          # NotoSans & NotoSansKannada .ttf PDF fonts
│   │   └── phase2-data/                    # Static dataset summary JSON/CSV & chart PNGs
│   └── src/
│       ├── App.jsx                         # Routing & protected navigation (VITE_API_URL)
│       ├── services/                       # api.js, voiceAssistant.js
│       ├── utils/                          # advisoryFormatter.js, pdfReportGenerator.js
│       ├── i18n/translations.js            # EN & KN UI dictionaries
│       └── components/                     # LiveDiagnosis, AdvisoryResponseRenderer, InteractiveQA, VoiceAssistant, etc.
│
├── database/
│   ├── schema.sql                          # PostgreSQL DDL matching database.py
│   ├── seeds.sql                           # Early reference seed SQL
│   └── README.md                           # Database setup reference
│
├── datasets/
│   ├── metadata/                           # 38-class labels, stats & split_manifest.csv
│   ├── visualizations/                     # Dataset distribution chart PNGs
│   ├── scripts/                            # download_dataset.py, inspect_and_verify.py, split_and_prepare.py, verify_splits_pytorch.py
│   ├── raw/.gitkeep                        # Target folder for extracted PlantVillage raw images (ignored by Git)
│   └── processed/.gitkeep                  # Target folder for train/val/test 224x224 splits (ignored by Git)
│
├── models/
│   ├── architecture/efficientnet_b0.py     # PyTorch EfficientNet-B0 definition & checkpoint loader
│   ├── config.py / dataset.py / evaluate.py / train.py / preprocessing.py
│   └── weights/.gitkeep                    # Target folder for efficientnet_b0_plantvillage_best.pth (ignored by Git)
│
├── docs/                                   # Architecture, API, Database & Model Training docs
├── notebooks/                              # Phase3_EfficientNet_B0_Training.ipynb
└── scripts/                                # KB generation & SQLite-to-Postgres migration utilities
```

---

## 7. Installation Instructions (Windows)

### Prerequisites
- **Python 3.12.x** (64-bit, added to `PATH`)
- **Node.js `>=20.19.0` or `>=22.12.0` LTS** (with `npm`)
- **PostgreSQL 14, 15, or 16** (native Windows installer or WSL Ubuntu on `127.0.0.1:5432`)
- **Browser:** Google Chrome or Microsoft Edge (recommended for Web Speech API voice features)

### Step 1: Clone the Repository
```powershell
git clone https://github.com/Sujan13-2004/multi-ai-plant-disease-advisory.git
cd multi-ai-plant-disease-advisory
```

### Step 2: Backend Setup (Python Virtual Environment)
```powershell
py -3.12 -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
pip check
```
*(If PowerShell blocks `Activate.ps1`, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.)*

### Step 3: Frontend Setup
```powershell
cd frontend
npm install
npm run build
cd ..
```
Verify that `frontend\public\fonts\` contains all four `.ttf` files (`NotoSans-Regular.ttf`, `NotoSans-Bold.ttf`, `NotoSansKannada-Regular.ttf`, `NotoSansKannada-Bold.ttf`) for bilingual PDF reports.

---

## 8. PostgreSQL Database Setup

1. Ensure PostgreSQL is running on `127.0.0.1:5432`.
2. Connect as the `postgres` superuser (`psql`) and create the database and application role:
   ```sql
   CREATE DATABASE plant_disease_db;
   CREATE USER plantai_user WITH ENCRYPTED PASSWORD 'choose_a_strong_password';
   GRANT ALL PRIVILEGES ON DATABASE plant_disease_db TO plantai_user;
   ALTER DATABASE plant_disease_db OWNER TO plantai_user;
   \c plant_disease_db
   GRANT ALL ON SCHEMA public TO plantai_user;
   ```
3. **Create `.env` from `.env.example`:**
   ```powershell
   Copy-Item .env.example .env
   .\venv\Scripts\python.exe -c "import secrets; print(secrets.token_hex(32))"
   ```
   Open `.env` and set the generated string as `SECRET_KEY` and set your PostgreSQL password as `POSTGRES_PASSWORD`:
   ```env
   PROJECT_NAME="Multi-AI Plant Disease Prediction and Advisory"
   PROJECT_ID="PRJ-17"
   SECRET_KEY="<PASTE_GENERATED_64_CHAR_HEX_SECRET>"
   ALGORITHM="HS256"
   ACCESS_TOKEN_EXPIRE_MINUTES=1440
   POSTGRES_SERVER="127.0.0.1"
   POSTGRES_PORT=5432
   POSTGRES_USER="plantai_user"
   POSTGRES_PASSWORD="<YOUR_POSTGRES_PASSWORD>"
   POSTGRES_DB="plant_disease_db"
   BACKEND_CORS_ORIGINS=["http://localhost:5173", "http://127.0.0.1:5173"]
   ```
4. **Automatic Table Creation:** Starting the FastAPI backend executes `backend/app/db/database.py::init_db()`, which automatically creates `farmers` and `diagnosis_history` (matching [database/schema.sql](database/schema.sql)) and seeds the demo account (`demo@plantai.org` / `PlantAI@2026`).

---

## 9. Model Checkpoint & PlantVillage Dataset Setup

Binary weights (`.pth`) and image folders (`datasets/raw/`, `datasets/processed/`) are excluded from Git by `.gitignore` so cloning remains fast.

### A. Trained EfficientNet-B0 Checkpoint (`46.91 MB`)
- **Required File:** `models/weights/efficientnet_b0_plantvillage_best.pth`
- **Architecture:** `EfficientNet-B0` (`Dropout(0.2) -> Linear(1280, 38)`, `4,056,226` parameters)
- **SHA-256 Checksum:** `67E821EDE5DC96BFBB5E476A9806B3B05E9C0B7F998E79353A867A2C97ADB2E8`
- **How to Obtain:** Download `efficientnet_b0_plantvillage_best.pth` from the repository's **GitHub Releases** (or shared project Drive link) and place it inside `models/weights/`.
- Verify locally in PowerShell:
  ```powershell
  (Get-FileHash .\models\weights\efficientnet_b0_plantvillage_best.pth -Algorithm SHA256).Hash
  ```
- *(Without the checkpoint, Component 3 runs in unweighted architecture mode—endpoints run, but predictions are not calibrated.)*

### B. PlantVillage Dataset (`54,305` Images Across `38` Classes)
- **Dataset Splits:** `train: 37,997` (70%), `val: 8,129` (15%), `test: 8,179` (15%), verified zero hash leakage (`datasets/metadata/split_manifest.csv`).
- **Live Prediction:** You do **not** need the full dataset just to run the web application and upload leaf photos—all metadata and charts are already included in `datasets/metadata/` and `frontend/public/phase2-data/`.
- **For Retraining / Evaluation / Full Test Suite:** Obtain `PlantVillage_original.zip` (`~827.8 MB`) via Mendeley Data (`python datasets/scripts/download_dataset.py`) or shared Drive, then run:
  ```powershell
  .\venv\Scripts\python.exe datasets/scripts/split_and_prepare.py
  .\venv\Scripts\python.exe datasets/scripts/verify_splits_pytorch.py
  ```

---

## 10. Startup Commands & API Documentation URLs

Open **two PowerShell terminals** in the project root:

**Terminal 1 — Backend (Port `8000`):**
```powershell
.\venv\Scripts\Activate.ps1
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

**Terminal 2 — Frontend (Port `5173`):**
```powershell
cd frontend
npm run dev
```

### URLs & API Documentation
- **Frontend Web App:** [http://localhost:5173](http://localhost:5173)
- **Swagger UI (API Docs):** [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc API Docs:** [http://localhost:8000/redoc](http://localhost:8000/redoc)
- **OpenAPI JSON:** [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json)
- **System Health Check:** [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

*(Optional frontend override: create `frontend/.env` with `VITE_API_URL="http://localhost:8000/api/v1"` if hosting the backend elsewhere.)*

---

## 11. Testing Instructions

**Run backend suites that do not require the downloaded PlantVillage image split** (requires PostgreSQL running and `.env` configured):
```powershell
.\venv\Scripts\Activate.ps1
pytest backend/tests/test_health.py backend/tests/test_farmer_auth.py backend/tests/test_interactive_qa.py backend/tests/test_complete_38_class_kb.py backend/tests/test_translation_layer.py backend/tests/test_model_architecture.py -v
```
*(Run all suites including `test_trained_model_integration.py`, `test_phase3_verification.py`, and `test_training_pipeline.py` after restoring `datasets/processed/` and `models/weights/efficientnet_b0_plantvillage_best.pth`.)*

**Run frontend checks:**
```powershell
cd frontend
node verify_voice_assistant.js
npm run build
```

---

## 12. Pending Implementation Tasks (For Next Developer)

1. **Publish Model Checkpoint Asset:** Upload `efficientnet_b0_plantvillage_best.pth` (`46.91 MB`) to **GitHub Releases** (or configure **Git LFS** if team policy permits) and add the direct download link above.
2. **Replace `FeatureAnalysisAgent` Static Values with Live OpenCV Analysis:** Update [`agents/feature_analysis_agent.py`](agents/feature_analysis_agent.py) to compute real segmentation, lesion area %, chlorosis index, and GLCM texture metrics from each uploaded leaf photo rather than returning static metrics.
3. **Return Persisted `report_id` in `/api/v1/disease/predict`:** Update [`backend/app/api/v1/endpoints/disease.py`](backend/app/api/v1/endpoints/disease.py) to include the inserted `diagnosis_history.id` in the JSON response so downloaded PDF cover pages automatically show a database Report ID.
4. **Make `test_diagnosis_history.py` Self-Contained & Decouple Import-Time DB Init:** Create isolated fixture users instead of asserting pre-existing local accounts in `test_10_real_accounts_isolation_demo_madan_vinay`, and move `database.py::init_db()` into FastAPI's startup lifespan so pure unit tests can run without PostgreSQL.
5. **Run Full Model Evaluation Report:** Execute `python -m models.evaluate --weights models/weights/efficientnet_b0_plantvillage_best.pth` on the test set (`8,179` images) to generate `models/history/test_evaluation_report.json` and `confusion_matrix.png`.
6. **Clean Up Legacy Files & Lint Tooling:** Remove unused Phase 1 stubs (`agents/disease_diagnosis_agent.py`, `agents/orchestrator_agent.py`), obsolete `database/seeds.sql`, and duplicate nested folders inside `database/database/`; upgrade to Node `>=20.19.0`/`22.x` and refresh `frontend/package-lock.json` so `npm run lint` (`oxlint`) runs on Windows; remove the hardcoded fallback `SECRET_KEY` default in `backend/app/core/config.py`.
7. **Automated E2E UI Tests & Containerization (Optional):** Add Playwright tests for login, 1–3 image upload, Kannada Q&A, and PDF download, plus `Dockerfile` / `docker-compose.yml` for one-command deployment.
