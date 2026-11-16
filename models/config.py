"""
Training Configuration & Hyperparameters for EfficientNet-B0 (PRJ-17).
"""

from dataclasses import dataclass, field
from pathlib import Path
from typing import Tuple, List, Optional
import torch


@dataclass
class TrainingConfig:
    """
    Centralized configuration for PlantVillage 38-class EfficientNet-B0 training.
    """
    # --------------------------------------------------------------------------
    # Project & Hardware
    # --------------------------------------------------------------------------
    project_id: str = "PRJ-17"
    model_name: str = "EfficientNet-B0"
    num_classes: int = 38
    seed: int = 42
    device: str = "cuda" if torch.cuda.is_available() else "cpu"

    # --------------------------------------------------------------------------
    # Directory Paths
    # --------------------------------------------------------------------------
    project_root: Path = field(default_factory=lambda: Path(__file__).resolve().parents[1])
    dataset_dir: Path = field(default_factory=lambda: Path(__file__).resolve().parents[1] / "datasets" / "processed")
    train_dir: Path = field(default_factory=lambda: Path(__file__).resolve().parents[1] / "datasets" / "processed" / "train")
    val_dir: Path = field(default_factory=lambda: Path(__file__).resolve().parents[1] / "datasets" / "processed" / "val")
    test_dir: Path = field(default_factory=lambda: Path(__file__).resolve().parents[1] / "datasets" / "processed" / "test")
    metadata_dir: Path = field(default_factory=lambda: Path(__file__).resolve().parents[1] / "datasets" / "metadata")
    weights_dir: Path = field(default_factory=lambda: Path(__file__).resolve().parents[1] / "models" / "weights")
    history_dir: Path = field(default_factory=lambda: Path(__file__).resolve().parents[1] / "models" / "history")
    class_to_idx_path: Path = field(default_factory=lambda: Path(__file__).resolve().parents[1] / "datasets" / "metadata" / "class_to_idx.json")

    # --------------------------------------------------------------------------
    # Model Input Specifications
    # --------------------------------------------------------------------------
    image_size: Tuple[int, int] = (224, 224)
    channels: int = 3
    imagenet_mean: List[float] = field(default_factory=lambda: [0.485, 0.456, 0.406])
    imagenet_std: List[float] = field(default_factory=lambda: [0.229, 0.224, 0.225])

    # --------------------------------------------------------------------------
    # Hyperparameters
    # --------------------------------------------------------------------------
    pretrained: bool = True
    dropout_rate: float = 0.2
    batch_size: int = 32
    num_workers: int = 2 if torch.cuda.is_available() else 0
    pin_memory: bool = torch.cuda.is_available()
    epochs: int = 15
    learning_rate: float = 5e-4
    weight_decay: float = 1e-4
    label_smoothing: float = 0.05

    # --------------------------------------------------------------------------
    # Scheduler & Early Stopping
    # --------------------------------------------------------------------------
    scheduler_type: str = "cosine"  # "cosine" or "plateau"
    min_lr: float = 1e-6
    early_stopping_patience: int = 4
    early_stopping_min_delta: float = 0.001

    # --------------------------------------------------------------------------
    # Class Imbalance Handling
    # --------------------------------------------------------------------------
    use_class_weights: bool = True
    class_weight_method: str = "inverse_sqrt"  # "inverse_sqrt" or "inverse"

    # --------------------------------------------------------------------------
    # Output Checkpoint Names
    # --------------------------------------------------------------------------
    best_weights_name: str = "efficientnet_b0_plantvillage_best.pth"
    last_weights_name: str = "efficientnet_b0_plantvillage_last.pth"
    history_file_name: str = "training_history.json"
    curves_plot_name: str = "training_curves.png"

    def __post_init__(self):
        """Ensure necessary output directories exist."""
        self.weights_dir.mkdir(parents=True, exist_ok=True)
        self.history_dir.mkdir(parents=True, exist_ok=True)


default_config = TrainingConfig()

