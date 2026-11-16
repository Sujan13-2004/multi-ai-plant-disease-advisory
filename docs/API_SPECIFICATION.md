# REST API Specification (PRJ-17)

## Base URL
```
http://localhost:8000/api/v1
```

## Approved Architecture Reference
Aligned with `Project_Detail_final.docx` (MCA Technical Design).

---

## 1. System Health & Components
- **`GET /health`**
  - **Description:** Returns operational telemetry and lists the 7 approved architecture components.
  - **Response 200 OK:**
    ```json
    {
      "status": "healthy",
      "project_id": "PRJ-17",
      "project_name": "Multi-AI Plant Disease Prediction and Advisory",
      "version": "1.0.0",
      "approved_components": [
        "Image Processing Agent",
        "Feature Analysis Agent",
        "Disease Detection Model",
        "Multi-Image Comparison",
        "Decision Agent",
        "Advisory Agent",
        "Translation Layer"
      ],
      "details": {
        "fastapi": "running",
        "model_architecture": "EfficientNet-B0 (PyTorch stub)",
        "knowledge_base": "Curated agricultural guidelines active (no unsupported dosages)",
        "languages_supported": ["English (en)", "Kannada (kn)"],
        "database_target": "PostgreSQL"
      }
    }
    ```

---

## 2. Multi-Component Disease Analysis (1 to 3 Images)
- **`POST /disease/predict`**
  - **Description:** Submits 1 to 3 leaf photographs through the seven approved components.
  - **Content-Type:** `multipart/form-data`
  - **Parameters:**
    - `files`: 1 to 3 image files (JPEG/PNG/WEBP).
    - `crop_hint` (form string, optional): e.g., `Tomato`, `Potato`.
    - `language` (form string, optional): `en` (English) or `kn` (Kannada).
  - **Response 200 OK:**
    ```json
    {
      "project_id": "PRJ-17",
      "pipeline_status": "completed",
      "images_processed": 2,
      "language": "en",
      "per_image_evaluations": [
        {
          "image_index": 1,
          "quality": {
            "status": "usable",
            "reason": "Image quality is sufficient for diagnostic inference.",
            "request_new_image": false,
            "metrics": {"blur_score": 92.4, "brightness": 128.5, "contrast": 44.1}
          },
          "features": {
            "status": "analyzed",
            "leaf_coverage_ratio": 0.82,
            "estimated_lesion_area_pct": 18.5,
            "healthy_tissue_pct": 81.5
          },
          "prediction": {
            "crop": "Tomato",
            "disease_name": "Early Blight",
            "plantvillage_label": "Tomato___Early_blight",
            "confidence": 0.895
          }
        }
      ],
      "multi_image_comparison": {
        "total_images": 2,
        "status": "strong_agreement",
        "consensus": true,
        "uncertainty_triggered": false,
        "agreement_ratio": 1.0,
        "summary": "All 2 images consistently agree on Early Blight."
      },
      "decision": {
        "decision": "conclusive_diagnosis",
        "final_conclusion": "Diagnosed Tomato as Early Blight.",
        "crop": "Tomato",
        "disease_category": "Early Blight",
        "plantvillage_label": "Tomato___Early_blight",
        "confidence_level": 0.895,
        "uncertainty_level": "low",
        "needs_reupload": false
      },
      "advisory": {
        "crop": "Tomato",
        "disease": "Early Blight",
        "pathogen": "Alternaria solani (Fungus)",
        "symptoms": ["Dark concentric target rings on older foliage."],
        "cultural_management": ["Prune lower leaves; use drip irrigation."],
        "organic_biological_methods": ["Apply Trichoderma harzianum or neem extract."],
        "preventative_measures": ["Practice 2 to 3-year crop rotation."],
        "expert_consultation_guidance": "Consult Krishi Vigyan Kendra (KVK) if symptoms escalate.",
        "safety_notice": "Strict agronomic policy: This system does not generate unsupported chemical or pesticide dosages."
      }
    }
    ```

---

## 3. Curated Agronomic Advisory
- **`POST /advisory/generate`**
  - **Description:** Direct query to the Advisory Agent curated knowledge base. Supports English and Kannada.
  - **Request Body:**
    ```json
    {
      "crop": "Tomato",
      "disease": "Early Blight",
      "plantvillage_label": "Tomato___Early_blight",
      "language": "kn"
    }
    ```
  - **Response 200 OK:**
    ```json
    {
      "status": "available",
      "crop": "Tomato",
      "disease": "Early Blight",
      "crop_localized": "ಟೊಮೇಟೊ",
      "disease_localized": "ಮುಂಚಿನ ಕಳೆ ರೋಗ (Early Blight)",
      "pathogen": "Alternaria solani (Fungus)",
      "symptoms": ["Dark concentric target rings on older foliage."],
      "cultural_management": ["Prune lower leaves; use drip irrigation."],
      "organic_biological_methods": ["Apply Trichoderma harzianum or neem extract."],
      "preventative_measures": ["Practice 2 to 3-year crop rotation."],
      "expert_consultation_guidance": "Consult Krishi Vigyan Kendra (KVK) if symptoms escalate.",
      "safety_notice": "Strict agronomic policy: This system does not generate unsupported chemical or pesticide dosages.",
      "safety_notice_localized": "ಎಚ್ಚರಿಕೆ: ಈ ವ್ಯವಸ್ಥೆಯು ಯಾವುದೇ ಅನುಮೋದಿತವಲ್ಲದ ಕೀಟನಾಶಕಗಳ ಪ್ರಮಾಣವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ..."
    }
    ```
