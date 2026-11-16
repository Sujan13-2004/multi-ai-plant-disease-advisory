"""
PlantVillage Dataset Splitting & EfficientNet-B0 Preparation Script (PRJ-17 - Phase 2).

Key Features:
- Reproducible 70 / 15 / 15 Train / Validation / Test stratified splitting.
- Fixed random seed (seed = 42).
- Data leakage prevention: SHA-256 hash sets checked for strict disjointness across splits.
- Prepares normalized images formatted for EfficientNet-B0 (224 x 224 RGB).
- Generates split manifests (CSV) and summary statistics (JSON).
"""

import os
import sys
import json
import random
import hashlib
from pathlib import Path
from collections import defaultdict
from typing import Dict, Any, List, Tuple

import cv2
import numpy as np
import pandas as pd
from PIL import Image

DATASET_ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = DATASET_ROOT / "raw"
PROCESSED_DIR = DATASET_ROOT / "processed"
METADATA_DIR = DATASET_ROOT / "metadata"
VIS_DIR = DATASET_ROOT / "visualizations"

RANDOM_SEED = 42
TARGET_SIZE = (224, 224)
SPLIT_RATIOS = {"train": 0.70, "val": 0.15, "test": 0.15}


def compute_sha256(filepath: Path) -> str:
    """Compute SHA-256 hash of image file."""
    h = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            h.update(chunk)
    return h.hexdigest()


def prepare_and_split(
    raw_dir: Path = RAW_DIR,
    processed_dir: Path = PROCESSED_DIR,
    seed: int = RANDOM_SEED
) -> Dict[str, Any]:
    """
    Executes stratified 70/15/15 partitioning and image preparation for EfficientNet-B0.
    """
    if not raw_dir.exists():
        raise FileNotFoundError(f"Raw directory not found: {raw_dir}")

    # Set seeds for reproducibility
    random.seed(seed)
    np.random.seed(seed)

    print("\n" + "=" * 80)
    print(f"PRJ-17: PLANTVILLAGE DATASET STRATIFIED SPLIT & EFFICIENTNET-B0 PREPARATION")
    print(f"Random Seed: {seed} | Split Ratios: 70% Train, 15% Val, 15% Test")
    print(f"Target Architecture: EfficientNet-B0 (Resolution: {TARGET_SIZE[0]}x{TARGET_SIZE[1]} RGB)")
    print("=" * 80 + "\n")

    # Discover classes (excluding background if present)
    classes = sorted([
        d for d in raw_dir.iterdir() 
        if d.is_dir() and not d.name.startswith(".") and d.name != "Background_without_leaves"
    ])

    train_dir = processed_dir / "train"
    val_dir = processed_dir / "val"
    test_dir = processed_dir / "test"

    for d in [train_dir, val_dir, test_dir]:
        d.mkdir(parents=True, exist_ok=True)

    manifest_records = []
    class_split_stats = {}
    
    # Track hashes per split to strictly prove 0 data leakage
    split_hashes = {"train": set(), "val": set(), "test": set()}
    split_counts = {"train": 0, "val": 0, "test": 0}

    total_classes = len(classes)
    for c_idx, class_dir in enumerate(classes):
        class_name = class_dir.name

        # Create class subdirectories in each split
        for split_folder in [train_dir, val_dir, test_dir]:
            (split_folder / class_name).mkdir(parents=True, exist_ok=True)

        # Get all valid image files sorted for determinism
        image_files = sorted([
            f for f in class_dir.iterdir() 
            if f.is_file() and f.suffix.lower() in [".jpg", ".jpeg", ".png", ".webp"]
        ])

        total_in_class = len(image_files)
        if total_in_class == 0:
            print(f"[WARN] Class '{class_name}' is empty. Skipping.")
            continue

        # Group files by SHA-256 hash to strictly prevent data leakage across splits.
        # Any exact duplicate images present in raw data are guaranteed to remain in the same split.
        hash_to_files = defaultdict(list)
        file_to_hash = {}
        for f in image_files:
            h = compute_sha256(f)
            hash_to_files[h].append(f)
            file_to_hash[f] = h

        unique_hashes = sorted(hash_to_files.keys())
        rng = random.Random(seed + c_idx)
        rng.shuffle(unique_hashes)

        target_train = int(total_in_class * SPLIT_RATIOS["train"])
        target_val = int(total_in_class * SPLIT_RATIOS["val"])

        splits_map = {"train": [], "val": [], "test": []}
        curr_train, curr_val = 0, 0

        for h in unique_hashes:
            group = hash_to_files[h]
            g_len = len(group)
            if curr_train + g_len <= target_train or (curr_train < target_train and len(splits_map["train"]) == 0):
                splits_map["train"].extend(group)
                curr_train += g_len
            elif curr_val + g_len <= target_val or (curr_val < target_val and len(splits_map["val"]) == 0):
                splits_map["val"].extend(group)
                curr_val += g_len
            else:
                splits_map["test"].extend(group)

        n_train = len(splits_map["train"])
        n_val = len(splits_map["val"])
        n_test = len(splits_map["test"])

        class_split_stats[class_name] = {
            "total": total_in_class,
            "train": n_train,
            "val": n_val,
            "test": n_test,
            "train_pct": round(n_train / total_in_class * 100, 2),
            "val_pct": round(n_val / total_in_class * 100, 2),
            "test_pct": round(n_test / total_in_class * 100, 2),
        }

        # Process and save images into respective splits
        for split_name, files_in_split in splits_map.items():
            split_target_dir = processed_dir / split_name / class_name
            seen_dest_names = set()

            for src_file in files_in_split:
                file_hash = file_to_hash[src_file]
                split_hashes[split_name].add(file_hash)
                split_counts[split_name] += 1

                dest_filename = f"{src_file.stem}.jpg"
                if dest_filename in seen_dest_names:
                    # Disambiguate rare stem collisions across different extensions (e.g. image (1).JPG vs image (1).png)
                    dest_filename = f"{src_file.stem}_{src_file.suffix.lower().lstrip('.')}.jpg"
                seen_dest_names.add(dest_filename)

                dest_file = split_target_dir / dest_filename

                # Prepare image for EfficientNet-B0: Resize to 224x224 RGB (skip if already generated)
                if not dest_file.exists():
                    try:
                        with Image.open(src_file) as img:
                            rgb_img = img.convert("RGB")
                            resized_img = rgb_img.resize(TARGET_SIZE, Image.Resampling.BILINEAR)
                            resized_img.save(dest_file, "JPEG", quality=95)
                    except Exception as e:
                        # Fallback to OpenCV
                        cv_img = cv2.imread(str(src_file))
                        if cv_img is not None:
                            resized_cv = cv2.resize(cv_img, TARGET_SIZE, interpolation=cv2.INTER_LINEAR)
                            cv2.imwrite(str(dest_file), resized_cv)
                        else:
                            print(f"[ERROR] Failed to process {src_file}: {e}")
                            continue

                manifest_records.append({
                    "filename": src_file.name,
                    "class_name": class_name,
                    "split": split_name,
                    "sha256": file_hash,
                    "original_path": str(src_file.relative_to(DATASET_ROOT)),
                    "processed_path": str(dest_file.relative_to(DATASET_ROOT)),
                    "width": TARGET_SIZE[0],
                    "height": TARGET_SIZE[1],
                    "channels": 3
                })

        print(f"[{c_idx+1:02d}/{total_classes}] {class_name[:40]:40s} -> Total: {total_in_class:4d} | Train: {n_train:4d} | Val: {n_val:3d} | Test: {n_test:3d}")

    # --------------------------------------------------------------------------
    # Strict Data Leakage Verification
    # --------------------------------------------------------------------------
    print("\n" + "-" * 80)
    print("VERIFYING STRICT DATA LEAKAGE PREVENTION ACROSS SPLITS...")
    train_val_leak = split_hashes["train"].intersection(split_hashes["val"])
    train_test_leak = split_hashes["train"].intersection(split_hashes["test"])
    val_test_leak = split_hashes["val"].intersection(split_hashes["test"])

    leakage_passed = (len(train_val_leak) == 0 and len(train_test_leak) == 0 and len(val_test_leak) == 0)

    if not leakage_passed:
        raise ValueError(
            f"DATA LEAKAGE DETECTED! Train-Val: {len(train_val_leak)}, "
            f"Train-Test: {len(train_test_leak)}, Val-Test: {len(val_test_leak)}"
        )
    print("[PASS] ZERO data leakage detected! All splits contain strictly disjoint image hash sets.")
    print("-" * 80 + "\n")

    # Save manifest CSV
    manifest_df = pd.DataFrame(manifest_records)
    manifest_path = METADATA_DIR / "split_manifest.csv"
    manifest_df.to_csv(manifest_path, index=False)
    print(f"[SAVED] Dataset Split Manifest CSV: {manifest_path}")

    # Save splits summary JSON
    total_processed = sum(split_counts.values())
    summary = {
        "dataset": "PlantVillage",
        "random_seed": seed,
        "split_ratios_target": SPLIT_RATIOS,
        "total_images_processed": total_processed,
        "total_classes": len(classes),
        "target_resolution": list(TARGET_SIZE),
        "split_counts": split_counts,
        "split_percentages": {
            k: round(v / total_processed * 100, 2) for k, v in split_counts.items()
        },
        "data_leakage_audit": {
            "train_val_overlap": len(train_val_leak),
            "train_test_overlap": len(train_test_leak),
            "val_test_overlap": len(val_test_leak),
            "status": "PASSED_STRICTLY_DISJOINT"
        },
        "per_class_splits": class_split_stats
    }

    summary_path = METADATA_DIR / "splits_summary.json"
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    print(f"[SAVED] Dataset Splits Summary JSON: {summary_path}")

    # --------------------------------------------------------------------------
    # Generate Split Distribution Visualization Chart
    # --------------------------------------------------------------------------
    generate_split_chart(class_split_stats)

    return summary


def generate_split_chart(class_split_stats: Dict[str, Any]):
    """Generates grouped stacked bar chart of the 70/15/15 splits."""
    import matplotlib.pyplot as plt
    plt.switch_backend("Agg")

    VIS_DIR.mkdir(parents=True, exist_ok=True)
    class_names = list(class_split_stats.keys())
    train_counts = [class_split_stats[c]["train"] for c in class_names]
    val_counts = [class_split_stats[c]["val"] for c in class_names]
    test_counts = [class_split_stats[c]["test"] for c in class_names]

    labels = [c.replace("___", " \u2192 ").replace("_", " ") for c in class_names]

    fig, ax = plt.subplots(figsize=(15, 18))
    y = range(len(class_names))

    p1 = ax.barh(y, train_counts, label="Train (70%)", color="#2563eb", height=0.7)
    p2 = ax.barh(y, val_counts, left=train_counts, label="Validation (15%)", color="#f59e0b", height=0.7)
    left_test = [t + v for t, v in zip(train_counts, val_counts)]
    p3 = ax.barh(y, test_counts, left=left_test, label="Test (15%)", color="#10b981", height=0.7)

    ax.set_yticks(y)
    ax.set_yticklabels(labels, fontsize=9)
    ax.invert_yaxis()
    ax.set_xlabel("Number of Processed Leaf Images", fontsize=12, fontweight="bold", labelpad=10)
    ax.set_title("PlantVillage: Reproducible 70/15/15 Stratified Partitioning (PRJ-17)", fontsize=15, fontweight="bold", pad=20)
    ax.legend(loc="lower right", fontsize=11, frameon=True)
    plt.tight_layout()

    chart_path = VIS_DIR / "splits_distribution.png"
    plt.savefig(chart_path, dpi=300)
    plt.close()
    print(f"[SAVED] Splits distribution chart: {chart_path}")


if __name__ == "__main__":
    prepare_and_split()
