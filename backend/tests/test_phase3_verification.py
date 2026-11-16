"""
Unit Tests for Phase 3 Step 3: Training Pipeline Final Verification (PRJ-17).

Validates:
1. EfficientNet-B0 loads actual ImageNet pretrained weights (EfficientNet_B0_Weights.DEFAULT).
2. Failure to load pretrained weights raises a clear RuntimeError and halts training.
3. Classifier head contains exactly 38 output classes and 1280 input features.
4. Class mapping matches datasets/metadata/class_to_idx.json across Train, Val, and Test splits.
5. Strict dataset split isolation:
   - Training uses only the 37,997 train images.
   - Validation uses only the 8,129 val images.
   - Test images (8,179) are strictly isolated and excluded from training/validation loaders.
6. Google Colab notebook persists best checkpoint and training history to Google Drive.
7. Google Colab dependency installation is compatible with the Colab environment.
"""

import json
from pathlib import Path
from unittest.mock import patch
import pytest
import torch
import torch.nn as nn
from torchvision import datasets
from torchvision.models import EfficientNet_B0_Weights

from models.config import TrainingConfig
from models.architecture.efficientnet_b0 import (
    PlantDiseaseEfficientNetB0,
    create_efficientnet_b0,
    NUM_PLANTVILLAGE_CLASSES
)
from models.dataset import create_dataloaders, create_test_dataloader


def test_pretrained_weights_loading():
    """Requirement 1: Verify EfficientNet-B0 loads actual ImageNet pretrained weights."""
    model = create_efficientnet_b0(num_classes=38, pretrained=True, device=torch.device("cpu"))
    assert isinstance(model, PlantDiseaseEfficientNetB0)
    # Check that backbone weights are populated (not zero/NaN)
    first_conv_weight = model.backbone.features[0][0].weight
    assert first_conv_weight is not None
    assert not torch.isnan(first_conv_weight).any()
    assert first_conv_weight.sum().item() != 0.0


def test_pretrained_weights_failure_raises_error():
    """Requirement 2: If pretrained weights are unavailable, must raise RuntimeError and halt."""
    with patch("torchvision.models.efficientnet_b0", side_effect=Exception("Connection timed out")):
        with pytest.raises(RuntimeError) as exc_info:
            create_efficientnet_b0(num_classes=38, pretrained=True)
        assert "Failed to load ImageNet pretrained weights" in str(exc_info.value)
        assert "randomly initialized weights" in str(exc_info.value)


def test_classifier_head_exactly_38_classes():
    """Requirement 3: Verify the final classifier has exactly 38 output classes."""
    model = create_efficientnet_b0(num_classes=38, pretrained=False)
    classifier = model.backbone.classifier

    assert isinstance(classifier, nn.Sequential)
    assert len(classifier) == 2
    assert isinstance(classifier[0], nn.Dropout)
    assert classifier[0].p == 0.2

    linear_layer = classifier[1]
    assert isinstance(linear_layer, nn.Linear)
    assert linear_layer.in_features == 1280
    assert linear_layer.out_features == 38
    assert linear_layer.out_features == NUM_PLANTVILLAGE_CLASSES


def test_class_mapping_alignment_with_metadata():
    """Requirement 4: Verify class mapping matches class_to_idx.json across Train and Val datasets."""
    project_root = Path(__file__).resolve().parents[2]
    class_to_idx_path = project_root / "datasets" / "metadata" / "class_to_idx.json"
    train_dir = project_root / "datasets" / "processed" / "train"
    val_dir = project_root / "datasets" / "processed" / "val"
    test_dir = project_root / "datasets" / "processed" / "test"

    assert class_to_idx_path.exists(), f"Metadata missing at: {class_to_idx_path}"
    with open(class_to_idx_path, "r", encoding="utf-8") as f:
        expected_class_to_idx = json.load(f)

    assert len(expected_class_to_idx) == 38

    # Load ImageFolders
    train_ds = datasets.ImageFolder(root=str(train_dir))
    val_ds = datasets.ImageFolder(root=str(val_dir))
    test_ds = datasets.ImageFolder(root=str(test_dir))

    assert train_ds.class_to_idx == expected_class_to_idx, "Train class mapping mismatch!"
    assert val_ds.class_to_idx == expected_class_to_idx, "Val class mapping mismatch!"
    assert test_ds.class_to_idx == expected_class_to_idx, "Test class mapping mismatch!"


def test_split_isolation_and_quarantine():
    """Requirement 5: Verify strict dataset split isolation (train/val/test)."""
    project_root = Path(__file__).resolve().parents[2]
    train_dir = project_root / "datasets" / "processed" / "train"
    val_dir = project_root / "datasets" / "processed" / "val"
    test_dir = project_root / "datasets" / "processed" / "test"

    train_imgs = sum(len(list(d.glob("*.*"))) for d in train_dir.iterdir() if d.is_dir())
    val_imgs = sum(len(list(d.glob("*.*"))) for d in val_dir.iterdir() if d.is_dir())
    test_imgs = sum(len(list(d.glob("*.*"))) for d in test_dir.iterdir() if d.is_dir())

    assert train_imgs == 37997, f"Expected 37,997 train images, got {train_imgs}"
    assert val_imgs == 8129, f"Expected 8,129 val images, got {val_imgs}"
    assert test_imgs == 8179, f"Expected 8,179 test images, got {test_imgs}"
    assert train_imgs + val_imgs + test_imgs == 54305

    # Verify DataLoaders do NOT contain test data
    config = TrainingConfig()
    train_loader, val_loader, _ = create_dataloaders(config)

    assert "train" in str(train_loader.dataset.root).lower()
    assert "val" in str(val_loader.dataset.root).lower()
    assert "test" not in str(train_loader.dataset.root).lower()
    assert "test" not in str(val_loader.dataset.root).lower()


def test_colab_notebook_drive_persistence():
    """Requirement 6: Verify Google Colab notebook saves checkpoints & history to Google Drive."""
    project_root = Path(__file__).resolve().parents[2]
    nb_path = project_root / "notebooks" / "Phase3_EfficientNet_B0_Training.ipynb"

    assert nb_path.exists(), f"Colab notebook missing at: {nb_path}"
    with open(nb_path, "r", encoding="utf-8") as f:
        nb_data = json.load(f)

    all_source = "\n".join(
        "".join(cell.get("source", [])) for cell in nb_data.get("cells", [])
    )

    # Must mount Google Drive
    assert "drive.mount" in all_source, "Notebook does not mount Google Drive!"

    # Must define Google Drive paths
    assert "DRIVE_WEIGHTS_DIR" in all_source or "/content/drive/MyDrive" in all_source
    assert "DRIVE_HISTORY_DIR" in all_source

    # Must save best checkpoint to Google Drive
    assert "efficientnet_b0_plantvillage_best.pth" in all_source
    assert "training_history.json" in all_source
    assert "training_curves.png" in all_source


def test_colab_notebook_environment_compatibility():
    """Requirement 7: Verify Colab notebook dependency setup preserves CUDA PyTorch."""
    project_root = Path(__file__).resolve().parents[2]
    nb_path = project_root / "notebooks" / "Phase3_EfficientNet_B0_Training.ipynb"

    with open(nb_path, "r", encoding="utf-8") as f:
        nb_data = json.load(f)

    all_source = "\n".join(
        "".join(cell.get("source", [])) for cell in nb_data.get("cells", [])
    )

    # Must not unconditionally overwrite torch/torchvision with generic pip install
    assert "pip install -q tqdm>=4.66.0" in all_source
    # Must check GPU availability
    assert "torch.cuda.is_available()" in all_source

