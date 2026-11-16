"""
Unit Tests for Phase 3 Step 2: EfficientNet-B0 Training Pipeline (PRJ-17).

Validates:
1. TrainingConfig default specifications and directory resolution.
2. Training transform augmentation layers (stochastic) vs. Validation transform (deterministic).
3. Class weights computation for mitigating 36:1 class imbalance.
4. DataLoaders isolation: Test partition is strictly excluded from training loaders.
5. EarlyStopping logic and patience counting.
6. Pure-Python/NumPy evaluation metric calculations (top-1, macro F1, confusion matrix).
"""

from pathlib import Path
import pytest
import torch
import numpy as np
from PIL import Image

from models.config import TrainingConfig
from models.dataset import (
    get_train_transforms,
    get_val_transforms,
    compute_class_weights,
    create_dataloaders
)
from models.train import EarlyStopping
from models.evaluate import compute_metrics


def test_training_config_defaults():
    """Verify configuration parameters match approved project specifications."""
    config = TrainingConfig()
    assert config.project_id == "PRJ-17"
    assert config.model_name == "EfficientNet-B0"
    assert config.num_classes == 38
    assert config.image_size == (224, 224)
    assert config.seed == 42
    assert config.pretrained is True
    assert config.dropout_rate == 0.2
    assert config.weights_dir.exists()
    assert config.history_dir.exists()


def test_train_transforms_data_augmentation():
    """Verify training transforms include all 4 specified augmentations and produce (3, 224, 224)."""
    train_trans = get_train_transforms(image_size=(224, 224))
    transform_types = [type(t).__name__ for t in train_trans.transforms]

    # Must contain specified augmentations
    assert "RandomResizedCrop" in transform_types
    assert "RandomHorizontalFlip" in transform_types
    assert "RandomRotation" in transform_types
    assert "ColorJitter" in transform_types
    assert "ToTensor" in transform_types
    assert "Normalize" in transform_types

    # Test execution on PIL Image
    img = Image.new("RGB", (300, 300), color=(100, 150, 200))
    tensor = train_trans(img)
    assert tensor.shape == (3, 224, 224)
    assert tensor.dtype == torch.float32


def test_val_transforms_deterministic():
    """Verify validation transforms are strictly deterministic without stochastic augmentations."""
    val_trans = get_val_transforms(image_size=(224, 224))
    transform_types = [type(t).__name__ for t in val_trans.transforms]

    # No stochastic augmentations allowed in validation
    assert "RandomResizedCrop" not in transform_types
    assert "RandomHorizontalFlip" not in transform_types
    assert "RandomRotation" not in transform_types
    assert "ColorJitter" not in transform_types

    # Must be deterministic: applying twice produces identical tensors
    img = Image.new("RGB", (300, 300), color=(120, 180, 90))
    tensor1 = val_trans(img)
    tensor2 = val_trans(img)
    assert torch.equal(tensor1, tensor2), "Validation transforms must be deterministic"


def test_class_weights_computation():
    """Verify class-weighting correctly penalizes rare classes higher than dominant classes."""
    # Synthetic counts: class 0 has 100 images, class 1 has 3000 images, others have 1000
    counts = [1000] * 38
    counts[0] = 100   # Rare class (minority)
    counts[1] = 3000  # Dominant class (majority)

    weights = compute_class_weights(counts, num_classes=38, method="inverse_sqrt")

    assert weights.shape == (38,)
    assert weights.dtype == torch.float32
    # Rare class must receive strictly higher loss weight than dominant class
    assert weights[0] > weights[1], f"Expected weights[0] > weights[1], got {weights[0]} <= {weights[1]}"
    # Mean of normalized weights should be 1.0 (+/- 1e-4)
    assert abs(weights.mean().item() - 1.0) < 1e-4


def test_dataloaders_exclude_test_split():
    """Verify training DataLoaders load only train and val, strictly isolating test data."""
    config = TrainingConfig()
    train_loader, val_loader, class_weights = create_dataloaders(config)

    assert train_loader is not None
    assert val_loader is not None
    assert class_weights is not None
    assert len(class_weights) == 38

    # Verify datasets are train and val only
    assert "train" in str(train_loader.dataset.root).lower()
    assert "val" in str(val_loader.dataset.root).lower()
    assert "test" not in str(train_loader.dataset.root).lower()
    assert "test" not in str(val_loader.dataset.root).lower()


def test_early_stopping_logic():
    """Verify EarlyStopping correctly triggers when validation loss stagnates."""
    es = EarlyStopping(patience=3, min_delta=0.01, mode="min")

    # Epoch 1: Loss = 1.00 (Initial best)
    assert es(1.00) is False
    assert es.counter == 0
    assert es.is_best is True

    # Epoch 2: Loss = 0.95 (Improved by > 0.01)
    assert es(0.95) is False
    assert es.counter == 0
    assert es.is_best is True

    # Epoch 3: Loss = 0.948 (Stagnant, improvement < min_delta 0.01)
    assert es(0.948) is False
    assert es.counter == 1
    assert es.is_best is False

    # Epoch 4: Loss = 0.950 (Stagnant)
    assert es(0.950) is False
    assert es.counter == 2

    # Epoch 5: Loss = 0.952 (Patience reached -> Early stop triggered!)
    assert es(0.952) is True
    assert es.early_stop is True


def test_evaluation_metrics_computation():
    """Verify evaluation metric calculations for precision, recall, F1, and confusion matrix."""
    # Synthetic 5 samples across 3 classes: [0, 1, 2]
    targets = np.array([0, 1, 2, 0, 1])
    predictions = np.array([0, 1, 2, 1, 1]) # 4 out of 5 correct (80%)

    metrics = compute_metrics(targets, predictions, num_classes=3)
    assert metrics["total_test_samples"] == 5
    assert metrics["top1_accuracy"] == 80.0

    # Confusion matrix dimension (3x3)
    cm = np.array(metrics["confusion_matrix"])
    assert cm.shape == (3, 3)
    assert cm[0, 0] == 1  # 1 true sample for class 0 predicted as class 0
    assert cm[0, 1] == 1  # 1 true sample for class 0 predicted as class 1

    # Check macro and weighted metrics exist and are in valid bounds
    assert 0.0 <= metrics["macro_avg"]["f1_score"] <= 1.0
    assert 0.0 <= metrics["weighted_avg"]["f1_score"] <= 1.0

