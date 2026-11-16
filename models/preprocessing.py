"""
Image Preprocessing Pipeline for Plant Leaf Images.
Uses Pillow and NumPy for image decoding, resizing (224x224), and tensor normalization.
"""

import io
from typing import Tuple
from PIL import Image
import numpy as np

# ImageNet normalization parameters standard for EfficientNet-B0
IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)
TARGET_SIZE: Tuple[int, int] = (224, 224)


def preprocess_leaf_image(image_bytes: bytes) -> np.ndarray:
    """
    Decodes raw image bytes, converts to RGB, resizes to 224x224,
    scales to [0, 1], and normalizes using ImageNet mean and std.

    Args:
        image_bytes: Raw bytes from the uploaded leaf photograph.

    Returns:
        np.ndarray: Normalized image array shaped (1, 3, 224, 224).
    """
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image = image.resize(TARGET_SIZE, Image.Resampling.BILINEAR)
    
    # Convert to NumPy float array [0, 1]
    img_array = np.array(image, dtype=np.float32) / 255.0
    
    # Normalize with standard mean and std
    normalized = (img_array - IMAGENET_MEAN) / IMAGENET_STD
    
    # Transpose from (H, W, C) to (C, H, W) and add batch dimension -> (1, C, H, W)
    transposed = np.transpose(normalized, (2, 0, 1))
    batched = np.expand_dims(transposed, axis=0)
    
    return batched

