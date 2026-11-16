"""
Test Set Evaluation & Metrics Generation for EfficientNet-B0 (PRJ-17).

Evaluates the trained model strictly on the independent TEST split (8,179 images):
- Computes Top-1 and Top-5 Test Accuracy.
- Computes Macro and Weighted Precision, Recall, and F1-scores.
- Generates detailed per-class classification metrics.
- Exports confusion matrix visualization and JSON evaluation report.
"""

import os
import sys
import json
import logging
import argparse
from pathlib import Path
from typing import Dict, Any, List, Tuple, Optional

import torch
import numpy as np

# Configure matplotlib for headless environment
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

from models.config import TrainingConfig, default_config
from models.architecture.efficientnet_b0 import (
    PlantDiseaseEfficientNetB0,
    load_model,
    load_class_mapping,
    get_device,
    NUM_PLANTVILLAGE_CLASSES
)
from models.dataset import create_test_dataloader

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)


def compute_metrics(
    all_targets: np.ndarray,
    all_predictions: np.ndarray,
    num_classes: int = 38
) -> Dict[str, Any]:
    """
    Computes classification evaluation metrics from ground-truth and predictions.
    Supports standalone execution with NumPy without strict dependency on scikit-learn.
    """
    total = len(all_targets)
    top1_correct = np.sum(all_targets == all_predictions)
    top1_acc = float((top1_correct / total) * 100.0) if total > 0 else 0.0

    # Build confusion matrix: rows = true, cols = pred
    cm = np.zeros((num_classes, num_classes), dtype=np.int64)
    for t, p in zip(all_targets, all_predictions):
        cm[t, p] += 1

    # Per-class metrics: TP, FP, FN
    per_class_metrics = {}
    precisions = []
    recalls = []
    f1s = []
    support_counts = []

    for c in range(num_classes):
        tp = cm[c, c]
        fp = np.sum(cm[:, c]) - tp
        fn = np.sum(cm[c, :]) - tp
        support = int(np.sum(cm[c, :]))

        precision = float(tp / (tp + fp)) if (tp + fp) > 0 else 0.0
        recall = float(tp / (tp + fn)) if (tp + fn) > 0 else 0.0
        f1 = float(2 * (precision * recall) / (precision + recall)) if (precision + recall) > 0 else 0.0

        precisions.append(precision)
        recalls.append(recall)
        f1s.append(f1)
        support_counts.append(support)

        per_class_metrics[c] = {
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1_score": round(f1, 4),
            "support": support
        }

    # Macro averages (unweighted average across all classes)
    macro_precision = float(np.mean(precisions))
    macro_recall = float(np.mean(recalls))
    macro_f1 = float(np.mean(f1s))

    # Weighted averages (weighted by class support)
    total_support = sum(support_counts)
    weighted_precision = float(np.sum([p * s for p, s in zip(precisions, support_counts)]) / total_support) if total_support > 0 else 0.0
    weighted_recall = float(np.sum([r * s for r, s in zip(recalls, support_counts)]) / total_support) if total_support > 0 else 0.0
    weighted_f1 = float(np.sum([f * s for f, s in zip(f1s, support_counts)]) / total_support) if total_support > 0 else 0.0

    return {
        "total_test_samples": total,
        "top1_accuracy": round(top1_acc, 2),
        "macro_avg": {
            "precision": round(macro_precision, 4),
            "recall": round(macro_recall, 4),
            "f1_score": round(macro_f1, 4)
        },
        "weighted_avg": {
            "precision": round(weighted_precision, 4),
            "recall": round(weighted_recall, 4),
            "f1_score": round(weighted_f1, 4)
        },
        "per_class": per_class_metrics,
        "confusion_matrix": cm.tolist()
    }


def plot_confusion_matrix(cm: np.ndarray, class_names: List[str], save_path: Path) -> None:
    """Exports confusion matrix heatmap."""
    fig, ax = plt.subplots(figsize=(18, 16))
    im = ax.imshow(cm, interpolation="nearest", cmap="Blues")
    ax.figure.colorbar(im, ax=ax, fraction=0.046, pad=0.04)

    ax.set(
        xticks=np.arange(cm.shape[1]),
        yticks=np.arange(cm.shape[0]),
        xticklabels=class_names,
        yticklabels=class_names,
        title="PlantVillage 38-Class EfficientNet-B0 Confusion Matrix",
        ylabel="True Label",
        xlabel="Predicted Label"
    )

    plt.setp(ax.get_xticklabels(), rotation=90, ha="right", rotation_mode="anchor", fontsize=7)
    plt.setp(ax.get_yticklabels(), fontsize=7)
    plt.tight_layout()
    plt.savefig(save_path, dpi=300)
    plt.close()
    logger.info(f"Exported confusion matrix plot to: {save_path}")


def evaluate_model(
    weights_path: Path,
    config: Optional[TrainingConfig] = None,
    device: Optional[torch.device] = None
) -> Dict[str, Any]:
    """
    Executes complete test set evaluation using the specified checkpoint.
    """
    if config is None:
        config = default_config

    if device is None:
        device = get_device(config.device)

    logger.info(f"Loading checkpoint for evaluation: {weights_path}")
    model = load_model(weights_path=weights_path, num_classes=config.num_classes, device=device)
    model.eval()

    # Load class mapping
    class_to_idx, idx_to_class = load_class_mapping(config.class_to_idx_path)
    ordered_class_names = [idx_to_class[i] for i in range(len(idx_to_class))]

    # Create TEST DataLoader strictly for evaluation
    logger.info("Loading test dataset (8,179 images)...")
    test_loader, test_dataset = create_test_dataloader(config)

    all_targets = []
    all_predictions = []
    top5_correct = 0
    total_samples = 0

    logger.info("Evaluating test dataset across batches...")
    with torch.no_grad():
        for inputs, targets in test_loader:
            inputs = inputs.to(device, non_blocking=True)
            targets = targets.to(device, non_blocking=True)

            outputs = model(inputs)
            probs = torch.softmax(outputs, dim=1)

            # Top-1
            _, top1_preds = torch.max(probs, dim=1)

            # Top-5
            _, top5_preds = torch.topk(probs, k=min(5, config.num_classes), dim=1)
            for i in range(targets.size(0)):
                if targets[i] in top5_preds[i]:
                    top5_correct += 1

            all_targets.extend(targets.cpu().numpy())
            all_predictions.extend(top1_preds.cpu().numpy())
            total_samples += targets.size(0)

    all_targets = np.array(all_targets)
    all_predictions = np.array(all_predictions)

    # Compute comprehensive metrics
    metrics = compute_metrics(all_targets, all_predictions, num_classes=config.num_classes)
    top5_acc = float((top5_correct / total_samples) * 100.0) if total_samples > 0 else 0.0
    metrics["top5_accuracy"] = round(top5_acc, 2)
    metrics["checkpoint_evaluated"] = str(weights_path)

    # Attach class names to per-class metrics
    named_per_class = {}
    for idx_str, c_metrics in metrics["per_class"].items():
        c_name = idx_to_class.get(int(idx_str), f"Class_{idx_str}")
        named_per_class[c_name] = c_metrics
    metrics["per_class_named"] = named_per_class

    logger.info("=" * 80)
    logger.info("TEST EVALUATION RESULTS:")
    logger.info(f"Top-1 Accuracy:    {metrics['top1_accuracy']}%")
    logger.info(f"Top-5 Accuracy:    {metrics['top5_accuracy']}%")
    logger.info(f"Macro F1-Score:    {metrics['macro_avg']['f1_score']}")
    logger.info(f"Weighted F1-Score: {metrics['weighted_avg']['f1_score']}")
    logger.info("=" * 80)

    # Save JSON report
    report_path = config.history_dir / "test_evaluation_report.json"
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)
    logger.info(f"Saved evaluation report to: {report_path}")

    # Plot Confusion Matrix
    cm_array = np.array(metrics["confusion_matrix"])
    cm_plot_path = config.history_dir / "confusion_matrix.png"
    plot_confusion_matrix(cm_array, ordered_class_names, cm_plot_path)

    return metrics


def parse_args():
    parser = argparse.ArgumentParser(description="PRJ-17 EfficientNet-B0 Test Evaluation")
    parser.add_argument("--weights", type=str, default=str(default_config.weights_dir / default_config.best_weights_name), help="Path to .pth checkpoint")
    parser.add_argument("--batch-size", type=int, default=default_config.batch_size, help="Batch size")
    parser.add_argument("--device", type=str, default=default_config.device, help="Execution device (cuda/cpu)")
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    cfg = TrainingConfig(batch_size=args.batch_size, device=args.device)
    w_path = Path(args.weights)
    if not w_path.exists():
        logger.error(f"Weights file not found at: {w_path}. Train the model before running evaluation.")
        sys.exit(1)
    evaluate_model(weights_path=w_path, config=cfg)

