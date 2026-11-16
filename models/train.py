"""
Complete Training Pipeline for 38-Class EfficientNet-B0 on PlantVillage (PRJ-17).

Key Features:
- Transfer learning with ImageNet-pretrained EfficientNet-B0 weights.
- Class-weighted CrossEntropyLoss for balanced gradient updates.
- AdamW optimizer with Cosine Annealing learning rate schedule.
- Real-time training and validation loss / accuracy tracking.
- Early stopping and best-checkpoint persistence (.pth).
- Training history logging and visual loss/accuracy curve plotting.
- Strict isolation: TEST dataset is NEVER touched during training or validation.
"""

import os
import sys
import json
import time
import random
import argparse
import logging
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple

import torch
import torch.nn as nn
from torch.optim import AdamW
from torch.optim.lr_scheduler import CosineAnnealingLR, ReduceLROnPlateau
import numpy as np

# Configure matplotlib for headless environment
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

from models.config import TrainingConfig, default_config
from models.architecture.efficientnet_b0 import (
    PlantDiseaseEfficientNetB0,
    create_efficientnet_b0,
    get_device,
    NUM_PLANTVILLAGE_CLASSES
)
from models.dataset import create_dataloaders

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)


def set_seed(seed: int = 42) -> None:
    """Sets random seed across all libraries for deterministic reproducibility."""
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)
        torch.backends.cudnn.deterministic = True
        torch.backends.cudnn.benchmark = False
    logger.info(f"Reproducible random seed set to: {seed}")


class EarlyStopping:
    """
    Early stopping monitor: Halts training if validation loss fails to improve
    after a specified number of consecutive epochs (patience).
    """

    def __init__(self, patience: int = 4, min_delta: float = 0.001, mode: str = "min"):
        self.patience = patience
        self.min_delta = min_delta
        self.mode = mode
        self.counter = 0
        self.best_score: Optional[float] = None
        self.early_stop = False
        self.is_best = False

    def __call__(self, current_metric: float) -> bool:
        score = -current_metric if self.mode == "min" else current_metric

        if self.best_score is None:
            self.best_score = score
            self.is_best = True
            return False

        if score < self.best_score + self.min_delta:
            self.counter += 1
            self.is_best = False
            logger.info(f"EarlyStopping counter: {self.counter}/{self.patience} (Best: {-self.best_score:.4f})")
            if self.counter >= self.patience:
                self.early_stop = True
                return True
        else:
            self.best_score = score
            self.is_best = True
            self.counter = 0

        return False


def train_one_epoch(
    model: nn.Module,
    dataloader: torch.utils.data.DataLoader,
    criterion: nn.Module,
    optimizer: torch.optim.Optimizer,
    device: torch.device,
    dry_run: bool = False
) -> Tuple[float, float]:
    """
    Executes a single training epoch across all training batches.
    Returns average training loss and accuracy.
    """
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0

    for batch_idx, (inputs, targets) in enumerate(dataloader):
        inputs = inputs.to(device, non_blocking=True)
        targets = targets.to(device, non_blocking=True)

        optimizer.zero_grad()
        outputs = model(inputs)
        loss = criterion(outputs, targets)
        loss.backward()

        # Gradient clipping to stabilize training
        nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
        optimizer.step()

        running_loss += loss.item() * inputs.size(0)
        _, predicted = outputs.max(1)
        total += targets.size(0)
        correct += predicted.eq(targets).sum().item()

        if dry_run and batch_idx >= 1:
            logger.info("[Dry Run] Breaking train loop after 2 batches.")
            break

    epoch_loss = running_loss / total if total > 0 else 0.0
    epoch_acc = (correct / total) * 100.0 if total > 0 else 0.0
    return epoch_loss, epoch_acc


def validate_one_epoch(
    model: nn.Module,
    dataloader: torch.utils.data.DataLoader,
    criterion: nn.Module,
    device: torch.device,
    dry_run: bool = False
) -> Tuple[float, float]:
    """
    Executes validation evaluation across the validation partition.
    Returns average validation loss and accuracy.
    """
    model.eval()
    running_loss = 0.0
    correct = 0
    total = 0

    with torch.no_grad():
        for batch_idx, (inputs, targets) in enumerate(dataloader):
            inputs = inputs.to(device, non_blocking=True)
            targets = targets.to(device, non_blocking=True)

            outputs = model(inputs)
            loss = criterion(outputs, targets)

            running_loss += loss.item() * inputs.size(0)
            _, predicted = outputs.max(1)
            total += targets.size(0)
            correct += predicted.eq(targets).sum().item()

            if dry_run and batch_idx >= 1:
                logger.info("[Dry Run] Breaking val loop after 2 batches.")
                break

    epoch_loss = running_loss / total if total > 0 else 0.0
    epoch_acc = (correct / total) * 100.0 if total > 0 else 0.0
    return epoch_loss, epoch_acc


def save_checkpoint(
    model: nn.Module,
    optimizer: torch.optim.Optimizer,
    epoch: int,
    val_loss: float,
    val_acc: float,
    filepath: Path,
    config: TrainingConfig
) -> None:
    """Saves standardized PyTorch training checkpoint."""
    checkpoint = {
        "project_id": config.project_id,
        "model_name": config.model_name,
        "epoch": epoch,
        "val_loss": val_loss,
        "val_acc": val_acc,
        "model_state_dict": model.state_dict(),
        "optimizer_state_dict": optimizer.state_dict(),
        "num_classes": config.num_classes,
        "image_size": config.image_size,
        "seed": config.seed
    }
    torch.save(checkpoint, filepath)
    logger.info(f"Saved checkpoint to: {filepath} (Val Loss: {val_loss:.4f}, Val Acc: {val_acc:.2f}%)")


def plot_training_curves(history: Dict[str, List[Any]], save_path: Path) -> None:
    """Plots and exports publication-quality loss and accuracy curves."""
    epochs = history.get("epoch", [])
    if not epochs:
        return

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5))

    # Loss Curve
    ax1.plot(epochs, history["train_loss"], label="Training Loss", color="#2563eb", linewidth=2)
    ax1.plot(epochs, history["val_loss"], label="Validation Loss", color="#ef4444", linewidth=2)
    ax1.set_title("Cross-Entropy Loss vs. Epochs", fontsize=12, fontweight="bold")
    ax1.set_xlabel("Epoch", fontsize=10)
    ax1.set_ylabel("Loss", fontsize=10)
    ax1.grid(True, linestyle="--", alpha=0.6)
    ax1.legend(loc="upper right")

    # Accuracy Curve
    ax2.plot(epochs, history["train_acc"], label="Training Accuracy", color="#2563eb", linewidth=2)
    ax2.plot(epochs, history["val_acc"], label="Validation Accuracy", color="#10b981", linewidth=2)
    ax2.set_title("Top-1 Classification Accuracy (%) vs. Epochs", fontsize=12, fontweight="bold")
    ax2.set_xlabel("Epoch", fontsize=10)
    ax2.set_ylabel("Accuracy (%)", fontsize=10)
    ax2.grid(True, linestyle="--", alpha=0.6)
    ax2.legend(loc="lower right")

    plt.tight_layout()
    plt.savefig(save_path, dpi=300)
    plt.close()
    logger.info(f"Saved training curves plot to: {save_path}")


def run_training(config: TrainingConfig, dry_run: bool = False) -> Dict[str, Any]:
    """
    Main training pipeline execution routine.
    """
    set_seed(config.seed)
    device = torch.device(config.device)
    logger.info(f"Executing training pipeline on target device: {device}")

    # 1. Initialize DataLoaders & Class Weights (TEST split is strictly excluded)
    logger.info("Preparing Train and Validation DataLoaders...")
    train_loader, val_loader, class_weights = create_dataloaders(config)

    logger.info(f"Train batches: {len(train_loader)} (Batch size: {config.batch_size})")
    logger.info(f"Validation batches: {len(val_loader)}")

    # 2. Instantiate EfficientNet-B0 Architecture
    logger.info(f"Instantiating {config.model_name} (Pretrained: {config.pretrained}, Classes: {config.num_classes})...")
    model = create_efficientnet_b0(
        num_classes=config.num_classes,
        pretrained=config.pretrained,
        dropout_rate=config.dropout_rate,
        device=device
    )

    # 3. Criterion with Class Weighting
    criterion = nn.CrossEntropyLoss(
        weight=class_weights,
        label_smoothing=config.label_smoothing
    )

    # 4. AdamW Optimizer & Scheduler
    optimizer = AdamW(
        model.parameters(),
        lr=config.learning_rate,
        weight_decay=config.weight_decay
    )

    if config.scheduler_type == "cosine":
        scheduler = CosineAnnealingLR(optimizer, T_max=config.epochs, eta_min=config.min_lr)
    else:
        scheduler = ReduceLROnPlateau(optimizer, mode="min", factor=0.5, patience=2, min_lr=config.min_lr)

    early_stopping = EarlyStopping(
        patience=config.early_stopping_patience,
        min_delta=config.early_stopping_min_delta,
        mode="min"
    )

    # 5. History Logger
    history: Dict[str, List[Any]] = {
        "epoch": [],
        "train_loss": [],
        "train_acc": [],
        "val_loss": [],
        "val_acc": [],
        "lr": []
    }

    best_val_loss = float("inf")
    best_val_acc = 0.0
    total_epochs = 1 if dry_run else config.epochs

    logger.info("=" * 80)
    logger.info(f"STARTING TRAINING PIPELINE ({total_epochs} EPOCHS)")
    logger.info("=" * 80)
    start_time = time.time()

    for epoch in range(1, total_epochs + 1):
        epoch_start = time.time()
        current_lr = optimizer.param_groups[0]["lr"]

        train_loss, train_acc = train_one_epoch(
            model=model,
            dataloader=train_loader,
            criterion=criterion,
            optimizer=optimizer,
            device=device,
            dry_run=dry_run
        )

        val_loss, val_acc = validate_one_epoch(
            model=model,
            dataloader=val_loader,
            criterion=criterion,
            device=device,
            dry_run=dry_run
        )

        # Step Scheduler
        if isinstance(scheduler, ReduceLROnPlateau):
            scheduler.step(val_loss)
        else:
            scheduler.step()

        elapsed = time.time() - epoch_start
        logger.info(
            f"Epoch [{epoch:02d}/{total_epochs:02d}] "
            f"Train Loss: {train_loss:.4f} | Train Acc: {train_acc:.2f}% || "
            f"Val Loss: {val_loss:.4f} | Val Acc: {val_acc:.2f}% || "
            f"LR: {current_lr:.6f} | Time: {elapsed:.1f}s"
        )

        # Record History
        history["epoch"].append(epoch)
        history["train_loss"].append(round(train_loss, 4))
        history["train_acc"].append(round(train_acc, 2))
        history["val_loss"].append(round(val_loss, 4))
        history["val_acc"].append(round(val_acc, 2))
        history["lr"].append(current_lr)

        # Save Last Checkpoint
        save_checkpoint(
            model=model,
            optimizer=optimizer,
            epoch=epoch,
            val_loss=val_loss,
            val_acc=val_acc,
            filepath=config.weights_dir / config.last_weights_name,
            config=config
        )

        # Check for Best Checkpoint & Early Stopping
        is_best = val_loss < best_val_loss
        if is_best:
            best_val_loss = val_loss
            best_val_acc = val_acc
            save_checkpoint(
                model=model,
                optimizer=optimizer,
                epoch=epoch,
                val_loss=val_loss,
                val_acc=val_acc,
                filepath=config.weights_dir / config.best_weights_name,
                config=config
            )

        if early_stopping(val_loss):
            logger.info(f"Early stopping triggered at epoch {epoch}. Halting training loop.")
            break

    total_time = time.time() - start_time
    logger.info("=" * 80)
    logger.info(f"TRAINING COMPLETED IN {total_time/60:.2f} MINUTES")
    logger.info(f"Best Validation Loss: {best_val_loss:.4f} | Best Validation Acc: {best_val_acc:.2f}%")
    logger.info("=" * 80)

    # Save History JSON
    history_path = config.history_dir / config.history_file_name
    with open(history_path, "w", encoding="utf-8") as f:
        json.dump(history, f, indent=2)
    logger.info(f"Saved training history to: {history_path}")

    # Plot & Save Curves
    curves_path = config.history_dir / config.curves_plot_name
    plot_training_curves(history, curves_path)

    return {
        "status": "completed",
        "total_epochs": len(history["epoch"]),
        "best_val_loss": best_val_loss,
        "best_val_acc": best_val_acc,
        "total_time_seconds": total_time,
        "history": history
    }


def parse_args():
    parser = argparse.ArgumentParser(description="PRJ-17 EfficientNet-B0 Training Pipeline")
    parser.add_argument("--epochs", type=int, default=default_config.epochs, help="Number of training epochs")
    parser.add_argument("--batch-size", type=int, default=default_config.batch_size, help="Batch size")
    parser.add_argument("--lr", type=float, default=default_config.learning_rate, help="Learning rate")
    parser.add_argument("--device", type=str, default=default_config.device, help="Execution device (cuda/cpu)")
    parser.add_argument("--dry-run", action="store_true", help="Run 1 epoch with 2 batches to test pipeline integrity")
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    cfg = TrainingConfig(
        epochs=args.epochs,
        batch_size=args.batch_size,
        learning_rate=args.lr,
        device=args.device
    )
    run_training(cfg, dry_run=args.dry_run)

