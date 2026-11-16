# System Architecture Specification (PRJ-17)

## Project Title
**Multi-AI Agent Architecture for Plant Disease Prediction and Advisory**

**Approved Reference:** `Project_Detail_final.docx` (MCA Technical Design & Implementation Plan, 2026)

---

## 1. System Overview & Core Motivations
PRJ-17 addresses three critical real-world agricultural constraints:
1. **Variable Image Quality:** Farmers using low-end mobile phones in field conditions often produce blurred, dark, overexposed, or noisy leaf photographs.
2. **Similar-Looking Diseases:** A single photograph is often insufficient to reliably distinguish visually similar foliar infections (e.g. Early Blight vs. Septoria leaf spot).
3. **Language Barrier:** Smallholder farmers in Karnataka and rural India require actionable advisory in their native language (Kannada) rather than English.

Rather than relying on an isolated deep learning model, the architecture coordinates **seven cooperating agents/components**.

> [!NOTE]
> The **Image Processing Agent** and **Feature Analysis Agent** are computer-vision and numerical-analysis components (OpenCV, Pillow, NumPy), not deep learning models. Only the **Disease Detection Model** (EfficientNet-B0) is a trained neural network in the scope. The unapproved Weather Context Agent has been removed.

---

## 2. The Seven Approved Components

| # | Component | Technical Approach | Primary Responsibility |
|---|---|---|---|
| **1** | **Image Processing Agent** | OpenCV, Pillow | Validates format; checks blur (Laplacian variance), brightness, noise, contrast, resolution; enhances moderately poor images; flags unusable images to request a replacement rather than proceeding. |
| **2** | **Feature Analysis Agent** | OpenCV, NumPy | Segments the leaf; computes leaf area, affected/healthy tissue ratio, colour distribution (chlorosis/necrosis), and texture statistics. Supports — does not independently diagnose — disease prediction. |
| **3** | **Disease Detection Model** | PyTorch (EfficientNet-B0) | Input: processed image tensor (3 x 224 x 224). Output: healthy/diseased status, 38 PlantVillage disease categories, and confidence score. |
| **4** | **Multi-Image Comparison** | Rule-based comparison logic | Evaluates per-image predictions across 1 to 3 images submitted by the farmer; flags agreement as supporting evidence, and disagreement as a trigger for explicit uncertainty. |
| **5** | **Decision Agent** | Multi-signal decision logic | Synthesises image quality, extracted visual features, model predictions/confidence, and multi-image agreement into one final, confidence-rated conclusion with explicit uncertainty reporting. |
| **6** | **Advisory Agent** | Curated knowledge-base lookup | Retrieves verified disease symptoms, cultural management, organic biological remedies, and prevention practices. Directs farmers to Krishi Vigyan Kendra (KVK). **Strictly zero unsupported chemical/pesticide dosages.** |
| **7** | **Translation Layer** | Rule-based localization | Converts the structured, language-independent result into the farmer's selected language (**Kannada** or **English** initially). |

---

## 3. System Architecture Diagram

```
+-----------------------------------------------------------------------------------+
|                                  React Frontend                                   |
|                - Submits 1 to 3 Leaf Images      - Language Selector (en / kn)    |
|                - Quality / Uncertainty Feedback  - Curated Advisory Display       |
+-----------------------------------------+-----------------------------------------+
                                          | HTTP / REST (POST /api/v1/disease/predict)
                                          v
+-----------------------------------------------------------------------------------+
|                               FastAPI Backend (ASGI)                              |
|                   - Request Routing      - Pydantic Validation                    |
|                   - JWT Authentication   - PostgreSQL Session Management          |
+-----------------------------------------+-----------------------------------------+
                                          |
    ======================================v======================================
                         SEVEN-COMPONENT PIPELINE
    =============================================================================
             (Per-Image Processing for each submitted image: 1 to 3)
         +---------------------------------------------------------------+
         |  1. Image Processing Agent   -->   2. Feature Analysis Agent  |
         |     (Quality, Blur, Contrast)       (Segmentation & Lesion %) |
         +-------------------------------+-------------------------------+
                                         |
                                         v
         +---------------------------------------------------------------+
         |  3. Disease Detection Model (EfficientNet-B0 / 38 Classes)    |
         +-------------------------------+-------------------------------+
                                         |
             (Aggregation across submitted images: 1 to 3)
                                         v
         +---------------------------------------------------------------+
         |  4. Multi-Image Comparison (Agreement = Evidence; Conflict = Uncertainty) |
         +-------------------------------+-------------------------------+
                                         |
                                         v
         +---------------------------------------------------------------+
         |  5. Decision Agent (Quality + Features + Consensus -> Decision)|
         +-------------------------------+-------------------------------+
                                         |
                                         v
         +---------------------------------------------------------------+
         |  6. Advisory Agent (Curated Knowledge Base - Zero Dosages)    |
         +-------------------------------+-------------------------------+
                                         |
                                         v
         +---------------------------------------------------------------+
         |  7. Translation Layer (Localized into Kannada 'kn' or English) |
         +---------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
|                                  PostgreSQL RDBMS                                 |
|            - Users     - Crops     - Diseases     - Diagnostic & Advisory Logs    |
+-----------------------------------------------------------------------------------+
```

---

## 4. Decision Agent Rule Logic
The Decision Agent applies structured rule logic:
```
IF image quality is unusable:
    --> Request another clear leaf photograph
ELSE IF multi-image predictions conflict significantly:
    --> Report uncertain result with moderate/high uncertainty rating (do not guess)
ELSE (evidence is consistent):
    --> Formulate final conclusive diagnosis (Crop, Disease/Healthy, Confidence, Low Uncertainty)
```

---

## 5. Advisory Policy & Safety Notice
The Advisory Agent is governed by a strict agricultural extension safety protocol:
- **Zero Unsupported Dosages:** The system never fabricates or generates arbitrary pesticide dosages, concentrations, or chemical application quantities.
- **Curated Evidence:** Guidance is strictly restricted to verified cultural practices (aeration, drip irrigation, pruning), organic biological controls (Trichoderma, neem seed extract), and prevention (crop rotation).
- **KVK Referral:** In all cases of escalating infection, the advisory explicitly directs the farmer to submit leaf specimens to their nearest **Krishi Vigyan Kendra (KVK)** or State Agricultural Extension Office.
