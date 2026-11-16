"""
Dataset Loading, Transform Pipelines & Class Weighting (PRJ-17).
Handles PlantVillage 38-class partitioned data for EfficientNet-B0 training.
"""

import json
import math
from pathlib import Path
from typing import Dict, Any, Tuple, Optional, List, Union

import torch
from torch.utils.data import DataLoader
from torchvision import datasets, transforms

from models.config import TrainingConfig, default_config


def get_train_transforms(image_size: Tuple[int, int] = (224, 224)) -> transforms.Compose:
    """
    Data augmentation pipeline applied strictly to TRAINING images:
    - RandomResizedCrop: Simulates varying leaf camera distances (scale 0.8 - 1.0).
    - RandomHorizontalFlip: Mirror symmetry naturally present in foliar structures.
    - RandomRotation: Simulates leaf orientation variations in field photography (+/- 15 deg).
    - ColorJitter: Simulates daylight and cloud lighting condition changes.
    - ToTensor & ImageNet Normalization: Standard EfficientNet normalization.
    """
    return transforms.Compose([
        transforms.RandomResizedCrop(
            image_size,
            scale=(0.8, 1.0),
            interpolation=transforms.InterpolationMode.BILINEAR
        ),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=15),
        transforms.ColorJitter(brightness=0.1, contrast=0.1, saturation=0.1),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=default_config.imagenet_mean,
            std=default_config.imagenet_std
        )
    ])


def get_val_transforms(image_size: Tuple[int, int] = (224, 224)) -> transforms.Compose:
    """
    Deterministic preprocessing pipeline for VALIDATION and TEST images:
    - Standard bilinear resize to 224 x 224 pixels.
    - ToTensor conversion.
    - Standard ImageNet normalization.
    (No stochastic augmentations applied).
    """
    return transforms.Compose([
        transforms.Resize(
            image_size,
            interpolation=transforms.InterpolationMode.BILINEAR
        ),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=default_config.imagenet_mean,
            std=default_config.imagenet_std
        )
    ])


def compute_class_weights(
    train_dataset_or_counts: Union[datasets.ImageFolder, Dict[int, int], List[int]],
    num_classes: int = 38,
    method: str = "inverse_sqrt",
    device: Optional[torch.device] = None
) -> torch.Tensor:
    """
    Computes class weighting vector for CrossEntropyLoss to address class imbalance.

    Rationale:
    In PlantVillage, training counts range from 106 images (Potato___healthy) to 3,854 images
    (Orange___Haunglongbing), creating a ~36:1 imbalance.
    Rather than oversampling minority classes via WeightedRandomSampler (which causes minority
    overfitting by repeatedly feeding identical leaf photos in an epoch), class-weighted loss
    preserves complete dataset coverage while scaling gradient penalties proportionally.

    Methods:
    - "inverse_sqrt": w_c = 1 / sqrt(N_c), smooth dampening to avoid exploding gradients.
    - "inverse": w_c = N / (C * N_c), standard inverse frequency.

    Args:
        train_dataset_or_counts: ImageFolder dataset or class sample counts dictionary/list.
        num_classes: Total number of classes (38).
        method: "inverse_sqrt" (recommended) or "inverse".
        device: Target torch device.

    Returns:
        torch.Tensor: Normalized weight tensor of shape (num_classes,).
    """
    counts = [0] * num_classes

    if isinstance(train_dataset_or_counts, datasets.ImageFolder):
        # Extract counts from targets
        for _, class_idx in train_dataset_or_counts.samples:
            counts[class_idx] += 1
    elif isinstance(train_dataset_or_counts, dict):
        for idx, count in train_dataset_or_counts.items():
            counts[int(idx)] = count
    elif isinstance(train_dataset_or_counts, (list, tuple)):
        counts = list(train_dataset_or_counts)
    else:
        raise TypeError(f"Unsupported counts format: {type(train_dataset_or_counts)}")

    total_samples = sum(counts)
    weights = []

    for c in counts:
        c_safe = max(c, 1)
        if method == "inverse_sqrt":
            w = 1.0 / math.sqrt(c_safe)
        elif method == "inverse":
            w = total_samples / (num_classes * c_safe)
        else:
            w = 1.0
        weights.append(w)

    weights_tensor = torch.tensor(weights, dtype=torch.float32)

    # Normalize weights so mean is 1.0 (preserves effective learning rate scale)
    weights_tensor = weights_tensor / weights_tensor.mean()

    if device:
        weights_tensor = weights_tensor.to(device)

    return weights_tensor


def get_class_counts_from_metadata(splits_summary_path: Path, class_to_idx_path: Path) -> List[int]:
    """
    Helper to extract exact training class counts in order of class indices from metadata files.
    """
    with open(class_to_idx_path, "r", encoding="utf-8") as f:
        class_to_idx: Dict[str, int] = json.load(f)

    with open(splits_summary_path, "r", encoding="utf-8") as f:
        splits_data = json.load(f)

    per_class = splits_data.get("per_class_splits", {})
    counts = [0] * len(class_to_idx)

    for c_name, idx in class_to_idx.items():
        if c_name in per_class:
            counts[idx] = per_class[c_name].get("train", 0)

    return counts


def create_dataloaders(
    config: Optional[TrainingConfig] = None
) -> Tuple[DataLoader, DataLoader, Optional[torch.Tensor]]:
    """
    Initializes Training and Validation DataLoaders.
    NOTE: The TEST dataset is strictly EXCLUDED to prevent leakage or bias during training.

    Args:
        config: TrainingConfig instance (uses default_config if None).

    Returns:
        Tuple[DataLoader, DataLoader, Optional[torch.Tensor]]:
            (train_loader, val_loader, class_weights_tensor)
    """
    if config is None:
        config = default_config

    if not config.train_dir.exists() or not config.val_dir.exists():
        raise FileNotFoundError(
            f"Dataset splits not found at {config.train_dir} and {config.val_dir}. "
            "Ensure Phase 2 split_and_prepare.py has executed."
        )

    # 1. Dataset Transforms
    train_transform = get_train_transforms(image_size=config.image_size)
    val_transform = get_val_transforms(image_size=config.image_size)

    # 2. ImageFolder Datasets
    train_dataset = datasets.ImageFolder(root=str(config.train_dir), transform=train_transform)
    val_dataset = datasets.ImageFolder(root=str(config.val_dir), transform=val_transform)

    # Verify class alignment and exact class-to-index mapping match
    if len(train_dataset.classes) != config.num_classes:
        raise ValueError(
            f"Expected {config.num_classes} classes in train split, found {len(train_dataset.classes)}"
        )
    if len(val_dataset.classes) != config.num_classes:
        raise ValueError(
            f"Expected {config.num_classes} classes in val split, found {len(val_dataset.classes)}"
        )

    if config.class_to_idx_path and config.class_to_idx_path.exists():
        with open(config.class_to_idx_path, "r", encoding="utf-8") as f:
            expected_class_to_idx = json.load(f)
        if train_dataset.class_to_idx != expected_class_to_idx:
            raise ValueError(
                "Training dataset class mapping does not match datasets/metadata/class_to_idx.json!"
            )
        if val_dataset.class_to_idx != expected_class_to_idx:
            raise ValueError(
                "Validation dataset class mapping does not match datasets/metadata/class_to_idx.json!"
            )

    # 3. Class Weights Calculation
    class_weights = None
    if config.use_class_weights:
        target_device = torch.device(config.device)
        class_weights = compute_class_weights(
            train_dataset_or_counts=train_dataset,
            num_classes=config.num_classes,
            method=config.class_weight_method,
            device=target_device
        )

    # 4. DataLoaders
    train_loader = DataLoader(
        train_dataset,
        batch_size=config.batch_size,
        shuffle=True,
        num_workers=config.num_workers,
        pin_memory=config.pin_memory,
        drop_last=False
    )

    val_loader = DataLoader(
        val_dataset,
        batch_size=config.batch_size,
        shuffle=False,
        num_workers=config.num_workers,
        pin_memory=config.pin_memory,
        drop_last=False
    )

    return train_loader, val_loader, class_weights


def create_test_dataloader(
    config: Optional[TrainingConfig] = None
) -> Tuple[DataLoader, datasets.ImageFolder]:
    """
    Creates the TEST DataLoader for final offline evaluation only.
    Must NOT be called during model training, validation, or hyperparameter search.
    """
    if config is None:
        config = default_config

    if not config.test_dir.exists():
        raise FileNotFoundError(f"Test split directory not found at: {config.test_dir}")

    val_transform = get_val_transforms(image_size=config.image_size)
    test_dataset = datasets.ImageFolder(root=str(config.test_dir), transform=val_transform)

    # Verify class alignment and exact mapping match
    if len(test_dataset.classes) != config.num_classes:
        raise ValueError(
            f"Expected {config.num_classes} classes in test split, found {len(test_dataset.classes)}"
        )

    if config.class_to_idx_path and config.class_to_idx_path.exists():
        with open(config.class_to_idx_path, "r", encoding="utf-8") as f:
            expected_class_to_idx = json.load(f)
        if test_dataset.class_to_idx != expected_class_to_idx:
            raise ValueError(
                "Test dataset class mapping does not match datasets/metadata/class_to_idx.json!"
            )

    test_loader = DataLoader(
        test_dataset,
        batch_size=config.batch_size,
        shuffle=False,
        num_workers=config.num_workers,
        pin_memory=config.pin_memory
    )

    return test_loader, test_dataset

