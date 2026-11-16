# Phase 5 – Step 2 Implementation & Improvement Report: Post-Diagnosis Interactive Agricultural Q&A

**Project:** PRJ-17 – Multi-AI Agent Architecture for Plant Disease Prediction and Advisory  
**Status:** Completed, Improved & Fully Verified  
**Date:** November 16, 2026  

---

## 1. Executive Summary & Problem Resolution

During user review of Phase 5 – Step 2 (Interactive Agricultural Q&A), an issue was identified:
> **Issue:** When the detected disease was `"Strawberry - Leaf scorch"` and the farmer asked *"How can I control this disease?"*, the Advisory Agent returned a fallback response because specific curated advisory information was unavailable for this crop and disease.

### Root Cause Analysis:
1. **Knowledge Base Gap:** While `Strawberry___Leaf_scorch` was registered in `datasets/metadata/class_to_idx.json` (index 26) and in the Kannada translation dictionary (`KANNADA_DISEASES`), detailed agronomic advisory entries (causes, symptoms, cultural controls, organic remedies, prevention, and KVK referral thresholds) were missing from both `agents/knowledge_base/curated_advisory_kb.py` and `agents/knowledge_base/kannada_advisory_kb.py`.
2. **Disease Label Formatting:** Frontend results or farmer prompts often pass `"Strawberry - Leaf scorch"` (with crop prefix, hyphen, or spaces) or authentic Kannada labels (`"ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ"`), which required robust canonical normalization to `Strawberry___Leaf_scorch`.
3. **Keyword Precedence in Intent Classification:** In the previous classifier, generic disease tokens (such as `"scorch"`) were listed inside symptom keywords, which caused questions like *"What organic remedies can I use for strawberry scorch?"* to falsely match symptoms rather than organic controls.

### Improvements Implemented:
1. **Added Verified Agricultural Guidance for Strawberry Leaf Scorch:** Sourced authentic, university-extension verified guidance for Strawberry Leaf Scorch (*Diplocarpon earlianum*) in both English (`curated_advisory_kb.py`) and authentic Kannada (`kannada_advisory_kb.py`), as well as `Strawberry___healthy`.
2. **Enhanced Disease Label Normalization (`normalize_disease_label`):** Strips redundant crop prefixes, normalizes hyphens/delimiters, performs case-insensitive lookups, and supports bidirectional Kannada translations.
3. **Intent Classifier Refinement:** Re-ordered intent prioritization (`is_chemical` -> `is_kvk` -> `is_organic` -> `is_prevention` -> `is_cause` -> `is_symptom` -> `is_control`), removed disease tokens from symptom keywords, and added natural Kannada grammar inflections for disease names ending with `"ರೋಗ"`.
4. **Transparent General Safety Guidance Fallback:** For genuinely unknown or unverified abnormalities, returns a helpful general safety response (`[General Agricultural Guidance • Unverified Abnormality]` / `[ಸಾಮಾನ್ಯ ಕೃಷಿ ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶನ • ದೃಢೀಕರಿಸದ ರೋಗ]`), clearly distinguishing general field hygiene and physical KVK sample submission from verified disease-specific recommendations.
5. **Strict Zero-Dosage Policy Preserved:** Zero synthetic pesticide names or chemical dosages generated across all queries.
6. **Preserved Architecture:** Retained the approved 7-component architecture, JWT authentication, voice assistance, and frontend design.

---

## 2. System Architecture & Q&A Workflow

```
┌────────────────────────────────────────────────────────────────────────┐
│                        MAIN NAVIGATION BAR                             │
│                  [English (en)]  |  [ಕನ್ನಡ (kn)]                       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Master Language State
┌───────────────────────────────────▼────────────────────────────────────┐
│                  LIVE LEAF DIAGNOSIS PORTAL                            │
│  [Diagnosis Results: Strawberry • Leaf Scorch • Confidence: 94.5%]     │
├────────────────────────────────────────────────────────────────────────┤
│             POST-DIAGNOSIS INTERACTIVE AGRICULTURAL Q&A                │
│                                                                        │
│  💬 Ask Questions About Your Plant                                     │
│     [Detected Crop: Strawberry] [Disease: Leaf Scorch] [Conf: 94.5%]   │
│                                                                        │
│  Suggested Question Chips:                                             │
│  [How can I control this disease?]  [What causes this disease?]        │
│  [What organic remedies can I use?] [When should I contact KVK?]       │
│                                                                        │
│  Chat History:                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ 👨‍🌾 Farmer: "How can I control this disease?"                      │  │
│  │                                                                  │  │
│  │ 🌿 Advisory Agent (Topic: Cultural Management):                  │  │
│  │    "Recommended field management for Strawberry with Leaf Scorch │  │
│  │     (Confidence: 94.5%):                                         │  │
│  │     • Prune and destroy dead or heavily scorched older leaves.   │  │
│  │     • Water at base using drip irrigation; avoid overhead.      │  │
│  │     • Space runner plants 12-18 inches apart for aeration.       │  │
│  │     • Apply clean straw mulch to prevent spore splash."          │  │
│  │    [🔊 Listen]                                                   │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  Input Row:                                                            │
│  [🎤 Speak] [ Type your follow-up question here... ] [ Send ➤ ]        │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Protected POST /api/v1/advisory/chat
                                    │ (Authorization: Bearer <JWT Token>)
┌───────────────────────────────────▼────────────────────────────────────┐
│                        BACKEND FASTAPI SERVICE                         │
│                                                                        │
│ 1. JWT Authentication Guard: Depends(get_current_farmer)               │
│ 2. Schema Validation: AdvisoryChatRequest (crop, disease, question)    │
│ 3. Component 6 (Advisory Agent):                                       │
│    • Label Normalizer (normalize_disease_label: handles prefixes)      │
│    • Topic Classifier (strict dosage warning > KVK > organic >         │
│      prevention > causes > symptoms > cultural management)             │
│    • Knowledge Base Resolver (curated_advisory_kb & kannada_kb)        │
│    • Unverified Disease Fallback: [General Agricultural Guidance]      │
│    • Strict Zero Unsupported Chemical / Pesticide Dosage Policy        │
│ 4. Response Dispatcher: AdvisoryChatResponse (answer, topic, safety)   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Curated Agronomic Guidance Added for Strawberry Leaf Scorch

### A. English Specification (`agents/knowledge_base/curated_advisory_kb.py`)
- **Disease Key:** `Strawberry___Leaf_scorch`
- **Crop:** `Strawberry`
- **Disease:** `Leaf Scorch`
- **Pathogen:** *Diplocarpon earlianum* (Fungus)
- **Symptoms:**
  - Irregular, purplish-red to dark brown spots developing on upper leaf surfaces.
  - Centers of spots darken and turn brown or black without a white center (distinguishing from common leaf spot *Mycosphaerella fragariae*).
  - Lesions coalesce, causing leaf margins to curl upward, scorch, and appear burned.
  - In severe cases, purplish lesions spread to petioles, calyxes, and fruit pedicels, stunting fruit growth.
- **Cultural Management:**
  - Prune and destroy dead or heavily scorched older leaves after harvest or during bed renovation.
  - Water at the base of plants using drip irrigation; strictly avoid overhead watering that keeps foliage wet.
  - Ensure adequate spacing between runner plants (12–18 inches) and keep rows narrow to promote rapid leaf drying and aeration.
  - Apply clean straw mulch around the base of plants to prevent soil-borne fungal spores from splashing onto foliage.
- **Organic & Biological Methods:**
  - Apply certified bio-fungicides containing *Bacillus subtilis* or *Trichoderma* species to suppress fungal germination on crowns.
  - Apply preventative sprays of cold-pressed neem seed oil early in the season as a protective foliar barrier.
  - Deploy certified bio-approved copper-based formulations prior to heavy flowering according to organic standards.
- **Preventative Measures:**
  - Plant certified disease-free runner crowns or plugs from inspected, reputable nurseries.
  - Select scorch-resistant or scorch-tolerant strawberry varieties suited to your growing region.
  - Plant on raised beds to optimize water drainage and avoid waterlogged soil conditions.
  - Practice 2 to 3-year crop rotation with non-host crops before re-establishing strawberry beds.
- **Expert Consultation (KVK):**
  - If purplish scorching spreads to more than 20% of new leaf canopy or affects flower trusses during fruit set, consult your local Krishi Vigyan Kendra (KVK) or State Agricultural Extension Specialist with fresh leaf specimens for district-specific management.

### B. Authentic Kannada Specification (`agents/knowledge_base/kannada_advisory_kb.py`)
- **Disease Key:** `Strawberry___Leaf_scorch`
- **Crop:** `ಸ್ಟ್ರಾಬೆರಿ`
- **Disease:** `ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ`
- **Pathogen:** `ಡಿಪ್ಲೋಕಾರ್ಪನ್ ಅರ್ಲಿಯಾನಮ್ (ಶಿಲೀಂಧ್ರ)`
- **Symptoms:**
  - ಎಲೆಗಳ ಮೇಲ್ಭಾಗದಲ್ಲಿ ಅನಿಯಮಿತ ನೇರಳೆ-ಕೆಂಪು ಅಥವಾ ಕಡು ಕಂದು ಬಣ್ಣದ ಚುಕ್ಕೆಗಳು ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತವೆ.
  - ಚುಕ್ಕೆಗಳ ಮಧ್ಯಭಾಗವು ಕಪ್ಪಾಗಿ ತಿರುಗುತ್ತದೆ ಮತ್ತು ಬಿಳಿ ಮಧ್ಯಭಾಗವಿಲ್ಲದೆ ಒಣಗುತ್ತದೆ (ಇದು ಸಾಮಾನ್ಯ ಎಲೆ ಚುಕ್ಕೆ ರೋಗಕ್ಕಿಂತ ಭಿನ್ನವಾಗಿದೆ).
  - ಕಲೆಗಳು ಒಂದಕ್ಕೊಂದು ಬೆರೆತು ಎಲೆಯ ಅಂಚುಗಳು ಮೇಲ್ಮುಖವಾಗಿ ಸುರುಟಿಕೊಂಡು ಬೆಂಕಿಯಲ್ಲಿ ಸುಟ್ಟಂತೆ ಕಮರಿ ಒಣಗುತ್ತವೆ.
  - ತೀವ್ರತರವಾದ ಸೋಂಕು ಎಲೆಯ ತೊಟ್ಟುಗಳು ಮತ್ತು ಹೂವಿನ ಕಾಂಡಗಳಿಗೂ ಹರಡಿ ಹಣ್ಣಿನ ಬೆಳವಣಿಗೆಯನ್ನು ಕುಂಠಿತಗೊಳಿಸುತ್ತದೆ.
- **Cultural Management:**
  - ಕೊಯ್ಲಿನ ನಂತರ ಅಥವಾ ಗಿಡಗಳ ನವೀಕರಣದ ಸಮಯದಲ್ಲಿ ರೋಗಪೀಡಿತ ಮತ್ತು ಕಮರಿದ ಹಳೆಯ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ ನಾಶಮಾಡಿ.
  - ಹನಿ ನೀರಾವರಿ ಪದ್ಧತಿಯನ್ನು ಬಳಸಿ ಗಿಡದ ಬುಡಕ್ಕೆ ನೇರವಾಗಿ ನೀರುಣಿಸಿ; ಎಲೆಗಳ ಮೇಲೆ ನೀರು ಸಿಂಪಡಿಸುವುದನ್ನು ಕಡ್ಡಾಯವಾಗಿ ತಪ್ಪಿಸಿ.
  - ಸಾಲುಗಳಲ್ಲಿ ಗಿಡಗಳ ನಡುವೆ ಸೂಕ್ತ ಅಂತರವನ್ನು (೧೨ ರಿಂದ ೧೮ ಇಂಚು) ಕಾಪಾಡಿಕೊಳ್ಳಿ ಮತ್ತು ಗಾಳಿಯಾಡುವಿಕೆಯನ್ನು ಹೆಚ್ಚಿಸಲು ಸಾಲುಗಳನ್ನು ಕಿರಿದಾಗಿರಿಸಿ.
  - ಮಳೆಯ ನೀರಿನ ಹನಿಗಳೊಂದಿಗೆ ಮಣ್ಣಿನಿಂದ ಶಿಲೀಂಧ್ರ ಬೀಜಕಗಳು ಎಲೆಗಳಿಗೆ ಸಿಡಿಯುವುದನ್ನು ತಡೆಯಲು ಗಿಡದ ಬುಡಕ್ಕೆ ಒಣಹುಲ್ಲಿನ ಹೊದಿಕೆ (ಮಲ್ಚಿಂಗ್) ಮಾಡಿ.
- **Organic & Biological Methods:**
  - ಎಲೆಗಳ ಮೇಲೆ ಶಿಲೀಂಧ್ರ ಬೀಜಕಗಳ ಮೊಳಕೆಯೊಡೆಯುವಿಕೆಯನ್ನು ತಡೆಯಲು ಬ್ಯಾಸಿಲಸ್ ಸಬ್ಟಿಲಿಸ್ ಅಥವಾ ಟ್ರೈಕೋಡರ್ಮಾ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕಗಳನ್ನು ಬಳಸಿ.
  - ಬೆಳೆಯ ಆರಂಭಿಕ ಹಂತದಲ್ಲಿ ರಕ್ಷಣಾತ್ಮಕ ಕವಚವಾಗಿ ಕೋಲ್ಡ್-ಪ್ರೆಸ್ಡ್ ಬೇವಿನ ಎಣ್ಣೆ ಆಧಾರಿತ ನೈಸರ್ಗಿಕ ಕಷಾಯವನ್ನು ಸಿಂಪಡಿಸಿ.
  - ಸಾವಯವ ಪ್ರಮಾಣೀಕೃತ ತಾಮ್ರದ ಆಕ್ಟನೋಯೇಟ್ ಅಥವಾ ತಾಮ್ರದ ಜೈವಿಕ ದ್ರಾವಣವನ್ನು ಹೂಬಿಡುವ ಮುನ್ನ ರಕ್ಷಣಾತ್ಮಕವಾಗಿ ಬಳಸಿ.
- **Preventative Measures:**
  - ಸರ್ಕಾರಿ ಪ್ರಮಾಣೀಕೃತ ನರ್ಸರಿಗಳಿಂದ ರೋಗಮುಕ್ತ ಸ್ಟ್ರಾಬೆರಿ ಸಸಿಗಳನ್ನು ಮಾತ್ರ ನಾಟಿಗೆ ಆಯ್ಕೆ ಮಾಡಿ.
  - ನಿಮ್ಮ ಕೃಷಿ ವಲಯಕ್ಕೆ ಸೂಕ್ತವಾದ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ ನಿರೋಧಕ ಅಥವಾ ಸಹಿಷ್ಣು ತಳಿಗಳನ್ನು ಬೆಳೆಯಿರಿ.
  - ನೀರು ಸರಾಗವಾಗಿ ಬಸಿದುಹೋಗುವಂತೆ ಎತ್ತರಿಸಿದ ಮಡಿಗಳಲ್ಲಿ (ರೈಸ್ಡ್ ಬೆಡ್ಸ್) ಸ್ಟ್ರಾಬೆರಿ ಕೃಷಿ ಮಾಡಿ.
  - ಹೊಸ ಸ್ಟ್ರಾಬೆರಿ ತೋಟ ನಿರ್ಮಿಸುವ ಮುನ್ನ ದ್ವಿದಳ ಧಾನ್ಯಗಳು ಅಥವಾ ಸಿರಿಧಾನ್ಯಗಳೊಂದಿಗೆ ಕನಿಷ್ಠ ೨ ರಿಂದ ೩ ವರ್ಷಗಳ ಕಾಲ ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ.
- **Expert Consultation (KVK):**
  - ಹೂಬಿಡುವ ಅಥವಾ ಕಾಯಿ ಕಟ್ಟುವ ಹಂತದಲ್ಲಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗವು ಹೊಸ ಚಿಗುರಿನ ಶೇಕಡಾ ೨೦ ಕ್ಕಿಂತ ಹೆಚ್ಚು ಹರಡಿದರೆ, ನಿಖರ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ತಕ್ಷಣ ನಿಮ್ಮ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಥವಾ ತೋಟಗಾರಿಕಾ ತಜ್ಞರನ್ನು ಭೌತಿಕ ಎಲೆಯ ಮಾದರಿಯೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಿ.

---

## 4. Normalization and General Safety Fallback

### Disease Label Normalization (`normalize_disease_label`)
Handles all common variations submitted by farmers or the web frontend:
| Input Crop | Input Disease | Canonical Mapped Label | Verified Status |
| :--- | :--- | :--- | :--- |
| `Strawberry` | `Leaf scorch` | `Strawberry___Leaf_scorch` | `True` |
| `Strawberry` | `Strawberry - Leaf scorch` | `Strawberry___Leaf_scorch` | `True` |
| `Strawberry` | `Leaf Scorch` | `Strawberry___Leaf_scorch` | `True` |
| `Strawberry` | `leaf_scorch` | `Strawberry___Leaf_scorch` | `True` |
| `ಸ್ಟ್ರಾಬೆರಿ` | `ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ` | `Strawberry___Leaf_scorch` | `True` |
| `ಸ್ಟ್ರಾಬೆರಿ` | `ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ` | `Strawberry___Leaf_scorch` | `True` |
| `None` | `Strawberry___Leaf_scorch` | `Strawberry___Leaf_scorch` | `True` |
| `Potato` | `Potato - Late blight` | `Potato___Late_blight` | `True` |
| `Tomato` | `Early blight` | `Tomato___Early_blight` | `True` |
| `Dragonfruit` | `MysteryRot` | `Dragonfruit___MysteryRot` | `False` |

### General Safety Guidance for Unverified Diseases
When an unverified abnormality is queried:
- **English Header:** `[General Agricultural Guidance • Unverified Abnormality]`
- **Kannada Header:** `[ಸಾಮಾನ್ಯ ಕೃಷಿ ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶನ • ದೃಢೀಕರಿಸದ ರೋಗ]`
- **Topic Tag:** `general_safety_guidance`
- **Guidance Delivered:** Clearly clarifies that verified extension data is unavailable for the unconfirmed disease, and provides safe physical field hygiene: isolating symptomatic plants, watering at the base via drip irrigation, pruning with disinfected shears, weed sanitation, and taking physical leaf samples in a sealed bag to a local KVK clinic before any chemical action. Zero chemical dosages are generated.

---

## 5. Verification & Test Results

### Test Suite 1: Interactive Q&A Test Suite (`test_interactive_qa.py`)
Command: `.\venv\Scripts\pytest.exe backend/tests/test_interactive_qa.py -v`  
Result: **35 / 35 tests passed (100% pass rate in 0.18s)**

- **English Q&A (Tomato Early Blight):**
  - `test_english_qa_cultural_control` PASSED
  - `test_english_qa_causes` PASSED
  - `test_english_qa_symptoms` PASSED
  - `test_english_qa_organic_control` PASSED
  - `test_english_qa_prevention` PASSED
  - `test_english_qa_kvk_expert` PASSED
  - `test_english_qa_pesticide_warning` PASSED
- **Kannada Q&A (Tomato Early Blight):**
  - `test_kannada_qa_cultural_control` PASSED
  - `test_kannada_qa_causes` PASSED
  - `test_kannada_qa_organic` PASSED
  - `test_kannada_qa_pesticide_warning` PASSED
- **Strawberry Leaf Scorch English Tests:**
  - `test_strawberry_leaf_scorch_cultural_control_en` PASSED
  - `test_strawberry_leaf_scorch_prefix_handling_en` PASSED
  - `test_strawberry_leaf_scorch_symptoms_en` PASSED
  - `test_strawberry_leaf_scorch_organic_en` PASSED
  - `test_strawberry_leaf_scorch_prevention_en` PASSED
  - `test_strawberry_leaf_scorch_kvk_en` PASSED
  - `test_strawberry_leaf_scorch_pesticide_warning_en` PASSED
- **Strawberry Leaf Scorch Kannada Tests:**
  - `test_strawberry_leaf_scorch_cultural_control_kn` PASSED
  - `test_strawberry_leaf_scorch_causes_kn` PASSED
  - `test_strawberry_leaf_scorch_organic_kn` PASSED
  - `test_strawberry_leaf_scorch_symptoms_kn` PASSED
  - `test_strawberry_leaf_scorch_pesticide_warning_kn` PASSED
- **Other Supported Crops & Diseases:**
  - `test_potato_late_blight_cultural_control_en` PASSED
  - `test_potato_late_blight_causes_kn` PASSED
- **Unknown Disease Fallback & General Safety:**
  - `test_unknown_crop_disease_fallback` PASSED
  - `test_unknown_crop_disease_fallback_kn` PASSED
- **Input Validation:**
  - `test_empty_question_raises_value_error` PASSED
- **Endpoint Security & Authorization:**
  - `test_chat_endpoint_valid_authenticated_request` PASSED
  - `test_chat_endpoint_empty_question_rejected` PASSED
  - `test_chat_endpoint_missing_token_blocked` PASSED
  - `test_chat_endpoint_invalid_token_blocked` PASSED
  - `test_chat_endpoint_enforces_jwt_dependency` PASSED
  - `test_chat_endpoint_strawberry_leaf_scorch_en` PASSED
  - `test_chat_endpoint_strawberry_leaf_scorch_kn` PASSED

### Test Suite 2: Complete Backend Regression Test
Command: `.\venv\Scripts\pytest.exe backend/tests/test_interactive_qa.py backend/tests/test_farmer_auth.py backend/tests/test_phase3_verification.py backend/tests/test_model_architecture.py backend/tests/test_training_pipeline.py -v`  
Result: **78 / 78 tests passed (100% pass rate in 10.98s)**

- 35 Interactive Q&A tests: PASSED
- 18 Farmer Authentication & Protected Endpoint tests: PASSED
- 7 Phase 3 Pretrained Weights & Verification tests: PASSED
- 11 Model Architecture & Inference tests: PASSED
- 7 Training Pipeline & Data Loader tests: PASSED

### Test Suite 3: Multilingual Voice Assistant Frontend Verification
Command: `node frontend/verify_voice_assistant.js`  
Result: **All 6 checks passed successfully**
- Capability checks verified.
- English crop keyword matching verified (7/7 passed).
- Kannada crop keyword matching verified (7/7 passed).
- English advisory speech text verified.
- Kannada advisory speech text verified.
- Bilingual translation dictionary key symmetry verified (24/24 keys).

### Test Suite 4: Frontend Production Build
Command: `npm --prefix frontend run build`  
Result: **Built in 2.07s with 0 errors**
- 54 modules transformed.
- `dist/index.html` (0.49 kB)
- `dist/assets/index-BHYEl_lO.css` (53.75 kB)
- `dist/assets/index-BP7lqc-7.js` (343.89 kB)
- Zero syntax, bundling, or JSX errors.

---

## 6. Demonstration Script for Strawberry Leaf Scorch

1. **Farmer Login:**  
   Log in with `demo@plantai.org` / `PlantAI@2026`.
2. **Diagnosis:**  
   Upload a leaf image diagnosed as `Strawberry - Leaf scorch`.
3. **Control Question (English):**  
   - Farmer asks: *"How can I control this disease?"*
   - Advisory Agent returns:  
     `Recommended field management for Strawberry with Leaf Scorch (Confidence: 94.5%): • Prune and destroy dead or heavily scorched older leaves after harvest or during bed renovation. • Water at the base of plants using drip irrigation; strictly avoid overhead watering that keeps foliage wet. • Ensure adequate spacing between runner plants (12-18 inches) and keep rows narrow to promote rapid leaf drying and aeration. • Apply clean straw mulch around the base of plants to prevent soil-borne fungal spores from splashing onto foliage.`
4. **Control Question (Kannada):**  
   - Farmer asks: *"ಈ ರೋಗವನ್ನು ಹೇಗೆ ನಿಯಂತ್ರಿಸುವುದು?"*
   - Advisory Agent returns:  
     `ಸ್ಟ್ರಾಬೆರಿ ಬೆಳೆಯಲ್ಲಿ ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ (ವಿಶ್ವಾಸಾರ್ಹತೆ: 94.5%) ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು: • ಕೊಯ್ಲಿನ ನಂತರ ಅಥವಾ ಗಿಡಗಳ ನವೀಕರಣದ ಸಮಯದಲ್ಲಿ ರೋಗಪೀಡಿತ ಮತ್ತು ಕಮರಿದ ಹಳೆಯ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ ನಾಶಮಾಡಿ. • ಹನಿ ನೀರಾವರಿ ಪದ್ಧತಿಯನ್ನು ಬಳಸಿ ಗಿಡದ ಬುಡಕ್ಕೆ ನೇರವಾಗಿ ನೀರುಣಿಸಿ; ಎಲೆಗಳ ಮೇಲೆ ನೀರು ಸಿಂಪಡಿಸುವುದನ್ನು ಕಡ್ಡಾಯವಾಗಿ ತಪ್ಪಿಸಿ. • ಸಾಲುಗಳಲ್ಲಿ ಗಿಡಗಳ ನಡುವೆ ಸೂಕ್ತ ಅಂತರವನ್ನು (೧೨ ರಿಂದ ೧೮ ಇಂಚು) ಕಾಪಾಡಿಕೊಳ್ಳಿ...`
5. **Pesticide Inquiry Warning:**  
   - Farmer asks: *"What chemical dosage should I spray?"*
   - System returns `Strict Safety Notice: PlantAI enforces a strict agronomic safety policy and does not generate unverified synthetic chemical or pesticide dosages...`

---

## 7. Compliance & Project Commitments

| Requirement | Implementation Verification | Status |
| :--- | :--- | :--- |
| **Inspect Existing Knowledge Bases** | Detailed review of `curated_advisory_kb.py` and `kannada_advisory_kb.py`. | **VERIFIED** |
| **Label Normalization** | Added prefix stripping, delimiter handling, and bidirectional Kannada mapping in `normalize_disease_label`. | **VERIFIED** |
| **Verified Guidance Added** | Complete causes, symptoms, cultural controls, organic methods, prevention, and KVK thresholds added for Strawberry Leaf Scorch in English and Kannada. | **VERIFIED** |
| **General Safety Fallback** | Unverified diseases return clear `[General Agricultural Guidance • Unverified Abnormality]` header and hygienic field measures. | **VERIFIED** |
| **Zero Unsupported Dosages** | Strictly 0 synthetic pesticide names or chemical spray dosages generated. | **VERIFIED** |
| **Preserve 7 Components & Auth** | All functionality kept in Component 6; authentication and voice assistant intact. | **VERIFIED** |
| **Automated Testing** | 35 Interactive Q&A tests, 78 regression tests, voice assistant checks, and Vite build all passed. | **VERIFIED** |
