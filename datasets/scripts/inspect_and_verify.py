"""
PlantVillage Dataset Inspection and Verification Script (PRJ-17 - Phase 2).
Inspects all 38 disease classes:
- Counts images per class.
- Verifies format, dimensions, color channels.
- Detects corrupted, unreadable, or truncated images using Pillow and OpenCV.
- Computes SHA-256 hashes to identify duplicate images and prevent data leakage.
- Generates JSON and CSV summary reports.
"""

import os
import sys
import json
import hashlib
from pathlib import Path
from collections import defaultdict
from typing import Dict, Any, List

import cv2
import numpy as np
from PIL import Image

DATASET_ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = DATASET_ROOT / "raw"
METADATA_DIR = DATASET_ROOT / "metadata"


def get_image_hash(filepath: Path) -> str:
    """Compute SHA-256 hash of image file for duplicate detection."""
    hasher = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            hasher.update(chunk)
    return hasher.hexdigest()


def inspect_dataset(raw_dir: Path = RAW_DIR) -> Dict[str, Any]:
    """
    Comprehensive inspection of the raw PlantVillage dataset.
    """
    if not raw_dir.exists():
        raise FileNotFoundError(f"Raw dataset directory not found: {raw_dir}")

    METADATA_DIR.mkdir(parents=True, exist_ok=True)
    
    class_folders = sorted([
        d for d in raw_dir.iterdir() 
        if d.is_dir() and not d.name.startswith(".") and d.name != "Background_without_leaves"
    ])
    
    print(f"\n================================================================================")
    print(f"PRJ-17: PLANTVILLAGE DATASET INSPECTION & INTEGRITY AUDIT")
    print(f"Inspecting 38 disease classes in: {raw_dir}")
    print(f"================================================================================\n")

    results = {
        "dataset_name": "PlantVillage",
        "total_classes": len(class_folders),
        "total_images": 0,
        "valid_images": 0,
        "corrupted_images": 0,
        "duplicate_images": 0,
        "classes": {},
        "dimension_distribution": defaultdict(int),
        "format_distribution": defaultdict(int),
        "channel_distribution": defaultdict(int),
        "crop_summary": defaultdict(lambda: {"total": 0, "healthy": 0, "diseased": 0, "classes": []}),
        "corrupted_files": [],
        "duplicate_groups": []
    }

    seen_hashes = {}  # hash -> first seen path
    duplicate_count = 0

    for idx, folder in enumerate(class_folders):
        class_name = folder.name
        crop = class_name.split("___")[0].replace("_", " ") if "___" in class_name else "Unknown"
        disease = class_name.split("___")[1].replace("_", " ") if "___" in class_name else class_name
        is_healthy = "healthy" in disease.lower()

        files = [
            f for f in folder.iterdir() 
            if f.is_file() and f.suffix.lower() in [".jpg", ".jpeg", ".png", ".webp"]
        ]

        class_stat = {
            "class_id": idx,
            "crop": crop,
            "disease": disease,
            "is_healthy": is_healthy,
            "image_count": len(files),
            "formats": defaultdict(int),
            "dimensions": defaultdict(int),
            "corrupted": 0
        }

        results["total_images"] += len(files)
        results["crop_summary"][crop]["total"] += len(files)
        results["crop_summary"][crop]["classes"].append(class_name)
        if is_healthy:
            results["crop_summary"][crop]["healthy"] += len(files)
        else:
            results["crop_summary"][crop]["diseased"] += len(files)

        for img_file in files:
            # 1. Format check
            ext = img_file.suffix.lower()
            results["format_distribution"][ext] += 1
            class_stat["formats"][ext] += 1

            # 2. Duplicate detection via SHA-256
            img_hash = get_image_hash(img_file)
            if img_hash in seen_hashes:
                duplicate_count += 1
                results["duplicate_groups"].append({
                    "original": str(seen_hashes[img_hash]),
                    "duplicate": str(img_file),
                    "hash": img_hash
                })
            else:
                seen_hashes[img_hash] = img_file

            # 3. Readability & corruption check using PIL and OpenCV
            try:
                with Image.open(img_file) as pil_img:
                    pil_img.verify()  # Check for corruption without decoding full raster
                
                # Reopen to check dimensions and mode (verify closes file)
                with Image.open(img_file) as pil_img:
                    w, h = pil_img.size
                    dim_str = f"{w}x{h}"
                    results["dimension_distribution"][dim_str] += 1
                    class_stat["dimensions"][dim_str] += 1
                    
                    channels = len(pil_img.getbands())
                    results["channel_distribution"][f"{channels}_channel"] += 1
                
                # Check OpenCV decoding
                cv_img = cv2.imread(str(img_file))
                if cv_img is None:
                    raise ValueError("OpenCV failed to decode image raster.")

                results["valid_images"] += 1

            except Exception as e:
                results["corrupted_images"] += 1
                class_stat["corrupted"] += 1
                results["corrupted_files"].append({
                    "file": str(img_file),
                    "error": str(e)
                })

        # Convert defaultdicts to regular dicts for JSON
        class_stat["formats"] = dict(class_stat["formats"])
        class_stat["dimensions"] = dict(class_stat["dimensions"])
        results["classes"][class_name] = class_stat

        status_str = f"[CLASS {idx+1:02d}/38] {class_name:50s} -> {len(files):5d} images"
        if class_stat["corrupted"] > 0:
            status_str += f" | {class_stat['corrupted']} CORRUPTED"
        print(status_str)

    results["duplicate_images"] = duplicate_count
    results["dimension_distribution"] = dict(results["dimension_distribution"])
    results["format_distribution"] = dict(results["format_distribution"])
    results["channel_distribution"] = dict(results["channel_distribution"])
    results["crop_summary"] = {k: dict(v) for k, v in results["crop_summary"].items()}

    # Save to JSON
    json_path = METADATA_DIR / "dataset_statistics.json"
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)

    # Save CSV summary
    import pandas as pd
    rows = []
    for c_name, c_data in results["classes"].items():
        rows.append({
            "class_id": c_data["class_id"],
            "class_name": c_name,
            "crop": c_data["crop"],
            "disease": c_data["disease"],
            "is_healthy": c_data["is_healthy"],
            "image_count": c_data["image_count"],
            "corrupted_count": c_data["corrupted"],
            "primary_dimension": list(c_data["dimensions"].keys())[0] if c_data["dimensions"] else "N/A"
        })
    df = pd.DataFrame(rows)
    csv_path = METADATA_DIR / "class_distribution.csv"
    df.to_csv(csv_path, index=False)

    print("\n" + "=" * 80)
    print("INSPECTION AUDIT SUMMARY:")
    print(f"Total Classes Inspected: {results['total_classes']}")
    print(f"Total Images Found:     {results['total_images']}")
    print(f"Valid / Readable:       {results['valid_images']}")
    print(f"Corrupted Images:       {results['corrupted_images']}")
    print(f"Duplicate Images Found: {results['duplicate_images']}")
    print(f"Image Dimensions:       {results['dimension_distribution']}")
    print(f"Image Formats:          {results['format_distribution']}")
    print(f"Saved Metadata JSON:    {json_path}")
    print(f"Saved Distribution CSV: {csv_path}")
    print("=" * 80 + "\n")

    return results


if __name__ == "__main__":
    inspect_dataset()

