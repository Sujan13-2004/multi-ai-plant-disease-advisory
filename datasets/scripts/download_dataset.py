"""
PlantVillage Dataset Acquisition and Extraction Script (PRJ-17).
Source: Mendeley Data (DOI: 10.17632/tywbtsjrjv.1)
Author: Arun Pandian & Geetharamani (PlantVillage Unaugmented Benchmark)
Preserves original dataset archive and extracts unaugmented classes into datasets/raw/.
"""

import os
import sys
import time
import zipfile
import urllib.request
from pathlib import Path

DATASET_ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = DATASET_ROOT / "raw"
PROCESSED_DIR = DATASET_ROOT / "processed"
ZIP_PATH = DATASET_ROOT / "PlantVillage_original.zip"

MENDELEY_URL = "https://data.mendeley.com/public-files/datasets/tywbtsjrjv/files/d5652a28-c1d8-4b76-97f3-72fb80f94efc/file_downloaded"
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"


def download_dataset(url: str = MENDELEY_URL, dest: Path = ZIP_PATH):
    """Downloads the PlantVillage archive with progress reporting."""
    if dest.exists() and dest.stat().st_size > 800_000_000:
        print(f"[INFO] Archive already exists at {dest} ({dest.stat().st_size / (1024*1024):.1f} MB). Skipping download.")
        return

    print(f"[INFO] Connecting to dataset source: {url}")
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    
    start_time = time.time()
    with urllib.request.urlopen(req) as response, open(dest, "wb") as out_file:
        total_size = int(response.headers.get("Content-Length", 0))
        downloaded = 0
        chunk_size = 1024 * 1024  # 1 MB chunk
        last_logged = 0

        print(f"[INFO] Downloading PlantVillage dataset ({total_size / (1024 * 1024):.1f} MB)...")
        while True:
            chunk = response.read(chunk_size)
            if not chunk:
                break
            out_file.write(chunk)
            downloaded += len(chunk)
            
            # Log progress every 50 MB
            if downloaded - last_logged >= 50 * 1024 * 1024 or downloaded == total_size:
                last_logged = downloaded
                pct = (downloaded / total_size) * 100 if total_size > 0 else 0
                elapsed = time.time() - start_time
                speed = (downloaded / (1024 * 1024)) / (elapsed + 0.001)
                print(f"[DOWNLOAD] {downloaded / (1024*1024):.1f} / {total_size / (1024*1024):.1f} MB ({pct:.1f}%) - Speed: {speed:.1f} MB/s")

    elapsed = time.time() - start_time
    print(f"[SUCCESS] Download completed in {elapsed:.1f}s. Saved to {dest}")


def extract_raw_dataset(zip_path: Path = ZIP_PATH, extract_to: Path = RAW_DIR):
    """
    Extracts the unaugmented 38 disease classes from the archive into datasets/raw/.
    Preserves original images.
    """
    if not zip_path.exists():
        raise FileNotFoundError(f"Archive not found: {zip_path}")

    extract_to.mkdir(parents=True, exist_ok=True)
    target_prefix = "Plant_leave_diseases_dataset_without_augmentation/"
    
    print(f"[INFO] Inspecting archive: {zip_path}")
    with zipfile.ZipFile(zip_path, "r") as z:
        all_members = z.namelist()
        members_to_extract = [
            m for m in all_members 
            if m.startswith(target_prefix) and not m.endswith("/")
        ]
        
        print(f"[INFO] Found {len(members_to_extract)} files in unaugmented set. Extracting to {extract_to}...")
        start_time = time.time()
        extracted_count = 0
        
        for idx, member in enumerate(members_to_extract):
            # Extract relative path after prefix: <class_name>/<filename>
            rel_path = member[len(target_prefix):]
            if not rel_path:
                continue
            
            # Destination path in datasets/raw/
            out_path = extract_to / rel_path
            out_path.parent.mkdir(parents=True, exist_ok=True)
            
            with z.open(member) as src, open(out_path, "wb") as dst:
                dst.write(src.read())
            
            extracted_count += 1
            if extracted_count % 5000 == 0:
                print(f"[EXTRACT] Extracted {extracted_count}/{len(members_to_extract)} files...")

    elapsed = time.time() - start_time
    print(f"[SUCCESS] Extracted {extracted_count} images to {extract_to} in {elapsed:.1f}s.")


if __name__ == "__main__":
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    download_dataset()
    extract_raw_dataset()
    print("[INFO] PlantVillage dataset acquisition completed successfully.")
