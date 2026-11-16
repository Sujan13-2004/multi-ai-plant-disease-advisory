"""
Dataset Splitting Script for PlantVillage (PRJ-17).
Partitions raw image dataset into Train (70%), Validation (15%), and Test (15%) splits.
"""

from pathlib import Path


def split_summary():
    """Returns the approved dataset partitioning ratios."""
    return {
        "train_ratio": 0.70,
        "val_ratio": 0.15,
        "test_ratio": 0.15,
        "seed": 42
    }


if __name__ == "__main__":
    params = split_summary()
    print("Dataset split configuration:")
    for k, v in params.items():
        print(f"  {k}: {v}")

