# PRJ-17: EfficientNet-B0 Model Training & Pipeline Guide

## 1. Overview
This document specifies the deep learning training pipeline for **Component 3 (Disease Detection Model)** of the MCA Final-Year Project **PRJ-17: Multi-AI Agent Architecture for Plant Disease Prediction and Advisory**.

The model classifies leaf photographs into **38 distinct crop-disease and healthy categories** from the peer-reviewed PlantVillage dataset.

---

## 2. Model Architecture Specifications

| Property | Value / Specification |
| :--- | :--- |
| **Base Architecture** | `torchvision.models.efficientnet_b0` |
| **Pretrained Weights** | ImageNet-1K (`EfficientNet_B0_Weights.DEFAULT`) |
| **Input Dimensions** | $3 \times 224 \times 224$ (RGB) |
| **Normalization** | ImageNet Mean: `[0.485, 0.456, 0.406]`, Std: `[0.229, 0.224, 0.225]` |
| **Backbone Stages** | 8 Inverted Residual Block stages (MBConv1, MBConv6) |
| **Backbone Parameters** | 4,007,548 |
| **Feature Dimension** | 1,280 pooled features |
| **Classifier Head** | `nn.Dropout(p=0.2)` $\to$ `nn.Linear(in_features=1280, out_features=38)` |
| **Classifier Parameters**| 48,678 |
| **Total Parameters** | **4,056,226** ($\sim 4.06\text{ Million}$) |
| **Target Output Classes**| Exactly 38 categories (matching `datasets/metadata/class_to_idx.json`) |

---

## 3. Dataset Partitions & Isolation Policy

The model utilizes the reproducible 70 / 15 / 15 partitions prepared during Phase 2:

* **Training Split (`train`):** **37,997 photographs** ($69.97\%$) across 38 classes.
* **Validation Split (`val`):** **8,129 photographs** ($14.97\%$) across 38 classes.
* **Testing Split (`test`):** **8,179 photographs** ($15.06\%$) across 38 classes.
* **Total Volume:** **54,305 photographs** (100% verified, 0 corrupted).

> [!IMPORTANT]
> **Test Dataset Isolation Policy:**
> The `test` partition is strictly quarantined during training, validation, hyperparameter tuning, and early stopping. It is loaded exclusively by `models/evaluate.py` to produce final, unbiased performance benchmarks.

---

## 4. Class Imbalance Mitigation Strategy

### Rationale
In the PlantVillage dataset, class sizes in the training set vary from **106 images** (`Potato___healthy`) to **3,854 images** (`Orange___Haunglongbing`), resulting in a $\sim 36:1$ ratio between maximum and minimum classes.

### Selected Approach: Smooth Inverse Square-Root Class Weighting
Instead of minority oversampling via `WeightedRandomSampler` (which forces the network to repeatedly view the same 106 images $30\times$ more often per epoch, causing severe memorization/overfitting of minority leaves), we employ **Class-Weighted CrossEntropyLoss**:

$$w_c = \frac{1}{\sqrt{N_c}}$$

Normalized so that:

$$\frac{1}{C} \sum_{c=1}^{C} w_c = 1.0$$

Where:
* $N_c$ is the number of training samples in class $c$.
* $C = 38$ is the total class count.

This provides balanced gradient contributions across rare and dominant diseases while processing every training image once per epoch.

---

## 5. Data Augmentation Pipeline

Stochastic augmentations are applied **strictly to the training set**:
1. **`RandomResizedCrop(224, scale=(0.8, 1.0))`**: Simulates variable distance between camera and foliar canopy.
2. **`RandomHorizontalFlip(p=0.5)`**: Exploits the natural bilateral symmetry of leaves.
3. **`RandomRotation(degrees=15)`**: Simulates leaf orientation variations in field photography.
4. **`ColorJitter(brightness=0.1, contrast=0.1, saturation=0.1)`**: Simulates diurnal and cloud lighting variations.
5. **`ToTensor()` & ImageNet Normalization**: Normalizes tensor ranges.

**Validation and Testing transforms** are strictly deterministic (bilinear resize to $224 \times 224$ and ImageNet normalization with zero stochastic perturbations).

---

## 6. Training Hyperparameters

```python
{
    "model_name": "EfficientNet-B0",
    "batch_size": 32,
    "epochs": 15,
    "learning_rate": 5e-4,
    "weight_decay": 1e-4,
    "optimizer": "AdamW",
    "scheduler": "CosineAnnealingLR (eta_min=1e-6)",
    "label_smoothing": 0.05,
    "early_stopping_patience": 4,
    "early_stopping_min_delta": 0.001,
    "random_seed": 42
}
```

---

## 7. Execution Guide

### Option A: Training on Google Colab (Recommended)
Because the local host lacks a discrete NVIDIA GPU, training on Google Colab's free **NVIDIA T4 GPU** accelerates training from $\sim 18\text{ hours}$ on CPU down to **$25\text{–}35\text{ minutes}$**.

1. Open Google Colab: [colab.research.google.com](https://colab.research.google.com).
2. Upload the provided notebook: [`notebooks/Phase3_EfficientNet_B0_Training.ipynb`](file:///c:/Users/sujan/OneDrive/Desktop/multi-ai-plant-disease-advisory/notebooks/Phase3_EfficientNet_B0_Training.ipynb).
3. Set runtime to GPU: **Runtime $\to$ Change runtime type $\to$ Hardware accelerator $\to$ T4 GPU**.
4. Follow the cells to mount Google Drive or upload `PlantVillage_original.zip`.
5. Execute training. The notebook will save `efficientnet_b0_plantvillage_best.pth` and `training_curves.png`.
6. Download the resulting checkpoint and place it in the local repository at:
   `models/weights/efficientnet_b0_plantvillage_best.pth`

### Option B: Local Training (Testing / CPU)
To run a dry-run test of the training pipeline locally without performing a full training job:
```powershell
# Dry run verification (executes 1 epoch on 2 batches)
.\venv\Scripts\python.exe -m models.train --dry-run
```

To run full local training (requires patience on CPU):
```powershell
.\venv\Scripts\python.exe -m models.train --epochs 15 --batch-size 16 --device cpu
```

---

## 8. Test Set Evaluation & Model Deployment

Once `efficientnet_b0_plantvillage_best.pth` is placed in `models/weights/`:

1. Run the independent evaluation script:
   ```powershell
   .\venv\Scripts\python.exe -m models.evaluate --weights models/weights/efficientnet_b0_plantvillage_best.pth
   ```
   This generates:
   * `models/history/test_evaluation_report.json` (Top-1, Top-5, Macro/Weighted F1, Per-class metrics)
   * `models/history/confusion_matrix.png` (38-class heatmap)

2. Component 3 ([`agents/disease_detection_model.py`](file:///c:/Users/sujan/OneDrive/Desktop/multi-ai-plant-disease-advisory/agents/disease_detection_model.py)) and the FastAPI endpoint `POST /api/v1/disease/predict` will automatically detect the checkpoint and perform live neural network inference.

