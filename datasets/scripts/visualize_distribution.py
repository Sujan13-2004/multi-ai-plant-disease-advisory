"""
PlantVillage Dataset Visualization Script (PRJ-17 - Phase 2).
Generates high-resolution publication-quality distribution visualizations:
1. Class Distribution Bar Chart (38 classes).
2. Per-Crop Breakdown Chart.
3. Healthy vs Diseased Foliar Distribution.
4. Reproducible 70/15/15 Split Distribution.
"""

import os
import json
from pathlib import Path
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.ticker as ticker

# Ensure matplotlib uses a clean non-interactive backend
plt.switch_backend("Agg")

DATASET_ROOT = Path(__file__).resolve().parent.parent
METADATA_DIR = DATASET_ROOT / "metadata"
VIS_DIR = DATASET_ROOT / "visualizations"


def generate_visualizations():
    """Reads dataset statistics and generates visualization figures."""
    VIS_DIR.mkdir(parents=True, exist_ok=True)
    json_path = METADATA_DIR / "dataset_statistics.json"

    if not json_path.exists():
        raise FileNotFoundError(f"Statistics file not found: {json_path}. Run inspect_and_verify.py first.")

    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    # Set overall plot styling
    plt.style.use("seaborn-v0_8-whitegrid" if "seaborn-v0_8-whitegrid" in plt.style.available else "default")
    plt.rcParams["font.sans-serif"] = "DejaVu Sans"
    plt.rcParams["axes.edgecolor"] = "#cccccc"
    plt.rcParams["axes.linewidth"] = 0.8

    # --------------------------------------------------------------------------
    # Figure 1: All 38 Classes Distribution (Horizontal Bar Chart)
    # --------------------------------------------------------------------------
    print("[VISUALIZATION] Generating 38-class distribution chart...")
    classes_dict = data["classes"]
    sorted_classes = sorted(classes_dict.items(), key=lambda x: x[1]["image_count"], reverse=True)
    
    labels = [k.replace("___", " \u2192 ").replace("_", " ") for k, _ in sorted_classes]
    counts = [v["image_count"] for _, v in sorted_classes]
    is_healthy = [v["is_healthy"] for _, v in sorted_classes]
    colors = ["#10b981" if h else "#ef4444" for h in is_healthy]  # green for healthy, red for disease

    fig, ax = plt.subplots(figsize=(14, 16))
    bars = ax.barh(labels, counts, color=colors, height=0.75, edgecolor="none")
    ax.invert_yaxis()
    ax.set_title("PlantVillage Dataset: Image Distribution Across 38 Classes (PRJ-17)", fontsize=16, fontweight="bold", pad=20)
    ax.set_xlabel("Number of Leaf Photographs", fontsize=12, fontweight="bold", labelpad=10)
    ax.xaxis.set_major_formatter(ticker.StrMethodFormatter("{x:,.0f}"))

    # Add count labels on bars
    for bar in bars:
        w = bar.get_width()
        ax.text(w + 35, bar.get_y() + bar.get_height() / 2, f"{int(w):,}", ha="left", va="center", fontsize=9, fontweight="bold", color="#333333")

    # Legend
    from matplotlib.patches import Patch
    legend_elements = [
        Patch(facecolor="#ef4444", label="Diseased Foliage Class"),
        Patch(facecolor="#10b981", label="Healthy Foliage Class")
    ]
    ax.legend(handles=legend_elements, loc="lower right", frameon=True, fontsize=11)
    plt.tight_layout()
    fig1_path = VIS_DIR / "class_distribution.png"
    plt.savefig(fig1_path, dpi=300)
    plt.close()
    print(f"[SAVED] {fig1_path}")

    # --------------------------------------------------------------------------
    # Figure 2: Crop-Wise Distribution (Aggregated by Crop Species)
    # --------------------------------------------------------------------------
    print("[VISUALIZATION] Generating crop-wise distribution chart...")
    crop_data = data["crop_summary"]
    sorted_crops = sorted(crop_data.items(), key=lambda x: x[1]["total"], reverse=True)
    
    crop_names = [k for k, _ in sorted_crops]
    crop_totals = [v["total"] for _, v in sorted_crops]
    crop_healthy = [v["healthy"] for _, v in sorted_crops]
    crop_diseased = [v["diseased"] for _, v in sorted_crops]

    fig, ax = plt.subplots(figsize=(12, 7))
    x = range(len(crop_names))
    width = 0.55

    p1 = ax.bar(x, crop_diseased, width, label="Diseased Images", color="#e11d48")
    p2 = ax.bar(x, crop_healthy, width, bottom=crop_diseased, label="Healthy Images", color="#059669")

    ax.set_title("PlantVillage Dataset: Image Breakdown by Crop Species", fontsize=14, fontweight="bold", pad=15)
    ax.set_ylabel("Total Number of Images", fontsize=11, fontweight="bold")
    ax.set_xticks(x)
    ax.set_xticklabels(crop_names, rotation=35, ha="right", fontsize=10, fontweight="bold")
    ax.yaxis.set_major_formatter(ticker.StrMethodFormatter("{x:,.0f}"))
    ax.legend(loc="upper right", frameon=True, fontsize=11)

    for i, total in enumerate(crop_totals):
        ax.text(i, total + 120, f"{total:,}", ha="center", va="bottom", fontsize=9, fontweight="bold")

    plt.tight_layout()
    fig2_path = VIS_DIR / "crop_distribution.png"
    plt.savefig(fig2_path, dpi=300)
    plt.close()
    print(f"[SAVED] {fig2_path}")

    # --------------------------------------------------------------------------
    # Figure 3: Healthy vs Diseased Overall Ratio (Donut Chart)
    # --------------------------------------------------------------------------
    print("[VISUALIZATION] Generating healthy vs diseased proportion chart...")
    total_healthy = sum(v["healthy"] for v in crop_data.values())
    total_diseased = sum(v["diseased"] for v in crop_data.values())

    fig, ax = plt.subplots(figsize=(8, 8))
    wedges, texts, autotexts = ax.pie(
        [total_diseased, total_healthy],
        labels=[f"Diseased Leaf Images\n({total_diseased:,})", f"Healthy Leaf Images\n({total_healthy:,})"],
        autopct="%1.1f%%",
        startangle=140,
        colors=["#f43f5e", "#10b981"],
        wedgeprops=dict(width=0.45, edgecolor="white", linewidth=2),
        textprops=dict(fontsize=12, fontweight="bold")
    )
    for at in autotexts:
        at.set_fontsize(14)
        at.set_color("white")

    ax.set_title("Overall Foliar Health Proportion in PlantVillage", fontsize=14, fontweight="bold", pad=20)
    plt.tight_layout()
    fig3_path = VIS_DIR / "healthy_vs_diseased.png"
    plt.savefig(fig3_path, dpi=300)
    plt.close()
    print(f"[SAVED] {fig3_path}")

    print("[SUCCESS] All 3 distribution visualization figures generated.")


if __name__ == "__main__":
    generate_visualizations()

