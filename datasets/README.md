# PlantVillage Dataset Preparation & Verification (PRJ-17)

## 1. Overview & Provenance
- **Project ID:** PRJ-17
- **Project Title:** Multi-AI Agent Architecture for Plant Disease Prediction and Advisory
- **Phase:** Phase 2 – PlantVillage Dataset Preparation
- **Target Model Architecture:** EfficientNet-B0 (Foliar leaf image input resolution: 224×224 RGB)
- **Primary Source:** Mendeley Data (Peer-reviewed PlantVillage repository)
- **Dataset Citation / DOI:** Arun Pandian, J.; Geetharamani, G. (2019), *"Data for: Identification of Plant Leaf Diseases Using a 9-layer Deep Convolutional Neural Network"*, Mendeley Data, V1, doi: [10.17632/tywbtsjrjv.1](https://doi.org/10.17632/tywbtsjrjv.1)
- **Original Archive Preservation:** `datasets/PlantVillage_original.zip` (868,032,562 bytes, ~827.8 MB) preserved verbatim on disk.

---

## 2. Dataset Inspection & Quality Audit

All foliar photographs across the dataset were rigorously audited using Pillow (`PIL.Image`), OpenCV (`cv2`), and SHA-256 hashing:

| Metric | Measured Value | Verification Result |
| :--- | :--- | :--- |
| **Total Plant Disease Classes** | 38 classes (14 crop species) | Passed (100% matched) |
| **Total Valid Leaf Photographs** | 54,305 images | Passed (0 unreadable) |
| **Corrupted / Damaged Images** | 0 images (0.00%) | Passed (100% integrity) |
| **Original Dimensions** | 256 × 256 pixels | Passed (100% uniform) |
| **Color Channels** | 3 channels (RGB) | Passed (100% 3-channel) |
| **File Format Distribution** | 54,303 `.JPG`, 1 `.PNG`, 1 `.JPEG` | Preserved and normalized |
| **Duplicate Image Groups (SHA-256)**| 21 intra-dataset duplicate images | Grouped to prevent leakage |

---

## 3. Stratified 70/15/15 Partitioning & Data Leakage Prevention

Partitioning strictly followed the MCA project requirements to ensure fair and reproducible deep learning evaluation:

- **Random Seed:** Fixed deterministic `seed = 42`.
- **Stratification:** Class proportions maintained across all 38 categories.
- **Strict Data Leakage Prevention:** Duplicate image hashes were grouped prior to assignment. Identical photographs are mathematically guaranteed to exist in only one split.
- **Leakage Audit Results:**
  - `Train Hash Set ∩ Validation Hash Set = 0` (Zero overlap)
  - `Train Hash Set ∩ Test Hash Set = 0` (Zero overlap)
  - `Validation Hash Set ∩ Test Hash Set = 0` (Zero overlap)

### Partition Summary:
| Split Partition | Image Count | Percentage of Total | Folder Location |
| :--- | :--- | :--- | :--- |
| **Training (Train)** | 37,997 | 69.97% | `datasets/processed/train/` |
| **Validation (Val)** | 8,129 | 14.97% | `datasets/processed/val/` |
| **Testing (Test)** | 8,179 | 15.06% | `datasets/processed/test/` |
| **Total Processed** | **54,305** | **100.00%** | `datasets/processed/` |

---

## 4. Preprocessing for EfficientNet-B0

All processed images have been prepared for consumption by the Phase 3 Disease Detection Model:
1. **Target Dimensions:** 224 × 224 pixels.
2. **Color Mode:** 3-channel RGB (converted from source formats).
3. **Resampling Algorithm:** Bilinear interpolation (`PIL.Image.Resampling.BILINEAR`).
4. **Encoding Quality:** High-fidelity JPEG (Quality 95).
5. **PyTorch Ingestion:** Verified with `torchvision.datasets.ImageFolder` and standard ImageNet normalization (`mean=[0.485, 0.456, 0.406]`, `std=[0.229, 0.224, 0.225]`).

---

## 5. Complete 38-Class Inventory & Split Distribution

| # | Plant Disease Class Name | Raw Images | Train (70%) | Val (15%) | Test (15%) | Crop | Health Status |
|---|---|---|---|---|---|---|---|
| 01 | `Apple___Apple_scab` | 630 | 441 | 94 | 95 | Apple | Diseased |
| 02 | `Apple___Black_rot` | 621 | 434 | 93 | 94 | Apple | Diseased |
| 03 | `Apple___Cedar_apple_rust` | 275 | 192 | 41 | 42 | Apple | Diseased |
| 04 | `Apple___healthy` | 1,645 | 1,151 | 246 | 248 | Apple | Healthy |
| 05 | `Blueberry___healthy` | 1,502 | 1,051 | 225 | 226 | Blueberry | Healthy |
| 06 | `Cherry___healthy` | 854 | 597 | 128 | 129 | Cherry | Healthy |
| 07 | `Cherry___Powdery_mildew` | 1,052 | 736 | 157 | 159 | Cherry | Diseased |
| 08 | `Corn___Cercospora_leaf_spot Gray_leaf_spot` | 513 | 359 | 76 | 78 | Corn | Diseased |
| 09 | `Corn___Common_rust` | 1,192 | 834 | 178 | 180 | Corn | Diseased |
| 10 | `Corn___healthy` | 1,162 | 813 | 174 | 175 | Corn | Healthy |
| 11 | `Corn___Northern_Leaf_Blight` | 985 | 689 | 147 | 149 | Corn | Diseased |
| 12 | `Grape___Black_rot` | 1,180 | 826 | 177 | 177 | Grape | Diseased |
| 13 | `Grape___Esca_(Black_Measles)` | 1,383 | 968 | 207 | 208 | Grape | Diseased |
| 14 | `Grape___healthy` | 423 | 296 | 63 | 64 | Grape | Healthy |
| 15 | `Grape___Leaf_blight_(Isariopsis_Leaf_Spot)` | 1,076 | 753 | 161 | 162 | Grape | Diseased |
| 16 | `Orange___Haunglongbing_(Citrus_greening)` | 5,507 | 3,854 | 826 | 827 | Orange | Diseased |
| 17 | `Peach___Bacterial_spot` | 2,297 | 1,607 | 344 | 346 | Peach | Diseased |
| 18 | `Peach___healthy` | 360 | 251 | 54 | 55 | Peach | Healthy |
| 19 | `Pepper,_bell___Bacterial_spot` | 997 | 697 | 149 | 151 | Pepper | Diseased |
| 20 | `Pepper,_bell___healthy` | 1,478 | 1,034 | 221 | 223 | Pepper | Healthy |
| 21 | `Potato___Early_blight` | 1,000 | 700 | 150 | 150 | Potato | Diseased |
| 22 | `Potato___healthy` | 152 | 106 | 22 | 24 | Potato | Healthy |
| 23 | `Potato___Late_blight` | 1,000 | 700 | 150 | 150 | Potato | Diseased |
| 24 | `Raspberry___healthy` | 371 | 259 | 55 | 57 | Raspberry | Healthy |
| 25 | `Soybean___healthy` | 5,090 | 3,563 | 763 | 764 | Soybean | Healthy |
| 26 | `Squash___Powdery_mildew` | 1,835 | 1,284 | 275 | 276 | Squash | Diseased |
| 27 | `Strawberry___healthy` | 456 | 319 | 68 | 69 | Strawberry | Healthy |
| 28 | `Strawberry___Leaf_scorch` | 1,109 | 776 | 166 | 167 | Strawberry | Diseased |
| 29 | `Tomato___Bacterial_spot` | 2,127 | 1,488 | 319 | 320 | Tomato | Diseased |
| 30 | `Tomato___Early_blight` | 1,000 | 700 | 150 | 150 | Tomato | Diseased |
| 31 | `Tomato___healthy` | 1,591 | 1,113 | 238 | 240 | Tomato | Healthy |
| 32 | `Tomato___Late_blight` | 1,909 | 1,336 | 286 | 287 | Tomato | Diseased |
| 33 | `Tomato___Leaf_Mold` | 952 | 666 | 142 | 144 | Tomato | Diseased |
| 34 | `Tomato___Septoria_leaf_spot` | 1,771 | 1,239 | 265 | 267 | Tomato | Diseased |
| 35 | `Tomato___Spider_mites Two-spotted_spider_mite` | 1,676 | 1,173 | 251 | 252 | Tomato | Diseased |
| 36 | `Tomato___Target_Spot` | 1,404 | 982 | 210 | 212 | Tomato | Diseased |
| 37 | `Tomato___Tomato_mosaic_virus` | 373 | 261 | 55 | 57 | Tomato | Diseased |
| 38 | `Tomato___Tomato_Yellow_Leaf_Curl_Virus` | 5,357 | 3,749 | 803 | 805 | Tomato | Diseased |
| **TOTAL** | **38 Classes** | **54,305** | **37,997** | **8,129** | **8,179** | **14 Crops** | **12 Healthy / 26 Diseased** |

---

## 6. Metadata Artifacts & Visualizations

The dataset module includes structured metadata and high-resolution figures:

### Metadata Files (`datasets/metadata/`):
- `class_distribution.csv`: Comma-separated breakdown of all 38 classes with crop, malady, health status, and raw image counts.
- `class_to_idx.json`: PyTorch-compatible alphabetical mapping of class name strings to integer tensor targets (`0` to `37`).
- `class_labels.json`: Detailed display labels and common English agricultural names for inference presentation.
- `dataset_statistics.json`: Complete automated audit containing dimensions, channel distributions, and duplicate records.
- `split_manifest.csv`: Full traceable manifest containing SHA-256 hashes, source paths, processed paths, and split assignments for all 54,305 images.
- `splits_summary.json`: Partition summary statistics, exact split percentages, and data leakage audit results.

### Visualizations (`datasets/visualizations/`):
1. `class_distribution.png`: 300 DPI horizontal bar chart depicting image volume across all 38 classes color-coded by foliar health status.
2. `crop_distribution.png`: Stacked bar chart showing total foliar counts per crop species partitioned by healthy vs diseased leaves.
3. `healthy_vs_diseased.png`: Donut chart illustrating the global ratio of healthy foliage (28.2%) vs diseased foliage (71.8%).
4. `splits_distribution.png`: Publication-grade horizontal stacked chart showing the 70/15/15 train, validation, and test split balance across all 38 classes.

---

## 7. Execution Scripts (`datasets/scripts/`)

- `download_dataset.py`: Automated retrieval of the verified PlantVillage archive from Mendeley Data with checksum verification and ZIP preservation.
- `inspect_and_verify.py`: Non-destructive auditing of image integrity, channel configurations, dimensions, and SHA-256 duplicate detection.
- `visualize_distribution.py`: Generation of Matplotlib visual figures from structured JSON metadata.
- `split_and_prepare.py`: Reproducible stratified splitting (`seed=42`), hash-group leakage prevention, and 224×224 RGB image formatting.
- `verify_splits_pytorch.py`: PyTorch `torchvision.datasets.ImageFolder` and DataLoader tensor batch pipeline validation.
