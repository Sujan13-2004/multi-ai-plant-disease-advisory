# Multi-AI Agent Architecture (PRJ-17)

## Approved Architecture Overview
The system coordinates **seven cooperating agents/components** to diagnose foliar diseases and deliver localized, context-aware agricultural advisory, as approved in the project technical design (`Project_Detail_final.docx`).

```
                              [Farmer Input: 1 to 3 Leaf Images]
                                             │
                       ┌─────────────────────┴─────────────────────┐
                       │                                           │
                       ▼ (per image)                               ▼ (per image)
        ┌───────────────────────────────┐           ┌───────────────────────────────┐
        │  1. Image Processing Agent    │           │   2. Feature Analysis Agent   │
        │     - Blur check (Laplacian)  │           │      - Leaf segmentation      │
        │     - Brightness & contrast   │           │      - Lesion / healthy ratio │
        │     - Moderate enhancement    │           │      - Color & texture stats  │
        └──────────────┬────────────────┘           └──────────────┬────────────────┘
                       │                                           │
                       └─────────────────────┬─────────────────────┘
                                             │
                                             ▼ (per image)
                               ┌───────────────────────────┐
                               │ 3. Disease Detection Model│
                               │    - PyTorch EfficientNet │
                               │    - 38 PlantVillage label│
                               └─────────────┬─────────────┘
                                             │
                                             ▼ (aggregates 1 to 3 images)
                               ┌───────────────────────────┐
                               │ 4. Multi-Image Comparison │
                               │    - Agreement: evidence  │
                               │    - Conflict: uncertainty│
                               └─────────────┬─────────────┘
                                             │
                                             ▼
                               ┌───────────────────────────┐
                               │     5. Decision Agent     │
                               │    - Quality + Features   │
                               │    - Predictions + Consensus
                               │    - Uncertainty & re-upload
                               └─────────────┬─────────────┘
                                             │
                                             ▼
                               ┌───────────────────────────┐
                               │     6. Advisory Agent     │
                               │    - Curated knowledge base
                               │    - ZERO unsupported dosage
                               │    - KVK / expert referral │
                               └─────────────┬─────────────┘
                                             │
                                             ▼
                               ┌───────────────────────────┐
                               │    7. Translation Layer   │
                               │    - Kannada (kn) / English
                               │    - Localized presentation│
                               └─────────────┬─────────────┘
                                             │
                                             ▼
                              [Localized Farmer Result]
```

## The Seven Approved Components

1. **Image Processing Agent (`image_processing_agent.py`)**
   - **Technology:** OpenCV, Pillow
   - **Responsibility:** Validates format and resolution; calculates Laplacian blur variance, brightness, and contrast; enhances moderately poor images; flags severely degraded images as unusable to request a replacement rather than proceeding.

2. **Feature Analysis Agent (`feature_analysis_agent.py`)**
   - **Technology:** OpenCV, NumPy
   - **Responsibility:** Segments the leaf from background; computes leaf surface area, affected vs healthy tissue ratio, chlorosis/necrosis indices, and texture statistics. Supports — does not independently diagnose — disease prediction.

3. **Disease Detection Model (`disease_detection_model.py`)**
   - **Technology:** Deep Learning (EfficientNet-B0 via PyTorch)
   - **Responsibility:** Ingests normalized image tensors (3 x 224 x 224) and outputs healthy/diseased classification, top disease category across 38 PlantVillage classes, and confidence score.

4. **Multi-Image Comparison (`multi_image_comparison.py`)**
   - **Technology:** Rule-based comparison logic
   - **Responsibility:** Compares per-image predictions across 1 to 3 images submitted by the farmer; flags consensus as strong supporting evidence, and flags disagreement as a trigger for explicit uncertainty.

5. **Decision Agent (`decision_agent.py`)**
   - **Technology:** Multi-signal decision logic
   - **Responsibility:** Combines image quality, visual features, model predictions, and multi-image consensus into one final, confidence-rated conclusion. Determines if a re-upload is needed when quality is unusable or symptoms conflict significantly.

6. **Advisory Agent (`advisory_agent.py`)**
   - **Technology:** Curated agricultural knowledge-base lookup (`curated_advisory_kb.py`)
   - **Responsibility:** Retrieves verified disease symptoms, cultural management, organic biological remedies, and prevention practices. Directs farmers to Krishi Vigyan Kendra (KVK) or extension officers for physical inspection.
   - **Strict Policy:** Never generates unsupported chemical or pesticide dosages.

7. **Translation Layer (`translation_layer.py`)**
   - **Technology:** Rule-based localization
   - **Responsibility:** Converts the language-independent structured result into the farmer's selected language (Kannada `kn` or English `en` initially).
