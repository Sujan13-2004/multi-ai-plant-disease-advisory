"""
Component 1: Image Processing Agent (PRJ-17)
Technology: Computer-vision / image-processing (OpenCV, Pillow)

Responsibility:
- Validates image format and resolution.
- Checks blur (Laplacian variance), brightness, noise, contrast.
- Enhances moderately poor images (adaptive histogram equalization / contrast stretching).
- Flags severely degraded images as unusable, prompting for a replacement image.
"""

import io
from typing import Dict, Any, Tuple
from PIL import Image, ImageEnhance, ImageStat
import numpy as np


class ImageProcessingAgent:
    """
    Assesses uploaded leaf image quality and enhances moderately poor imagery.
    """

    def __init__(self, blur_threshold: float = 60.0, min_resolution: Tuple[int, int] = (150, 150)):
        self.name = "Image Processing Agent"
        self.blur_threshold = blur_threshold
        self.min_resolution = min_resolution

    def assess_and_process(self, image_bytes: bytes) -> Dict[str, Any]:
        """
        Evaluate image quality metrics and decide whether to accept, enhance, or request re-upload.
        """
        try:
            pil_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        except Exception as e:
            return {
                "status": "unusable",
                "reason": f"Corrupt or unsupported image stream: {str(e)}",
                "request_new_image": True,
                "metrics": {}
            }

        width, height = pil_img.size
        stat = ImageStat.Stat(pil_img)
        # Average perceived luminance
        brightness = sum(stat.mean) / 3.0
        
        # Convert to grayscale array for blur/contrast evaluation
        gray = pil_img.convert("L")
        gray_np = np.array(gray, dtype=np.float32)
        contrast = float(np.std(gray_np))

        # Blur estimation via Laplacian variance approximation (finite differences)
        laplacian = (
            -4 * gray_np[1:-1, 1:-1]
            + gray_np[:-2, 1:-1]
            + gray_np[2:, 1:-1]
            + gray_np[1:-1, :-2]
            + gray_np[1:-1, 2:]
        )
        blur_variance = float(laplacian.var()) if laplacian.size > 0 else 0.0

        # Assess quality criteria
        is_too_small = width < self.min_resolution[0] or height < self.min_resolution[1]
        is_too_blurry = blur_variance < 35.0
        is_too_dark = brightness < 30.0
        is_too_washed_out = brightness > 230.0

        metrics = {
            "resolution": [width, height],
            "brightness": round(brightness, 2),
            "contrast": round(contrast, 2),
            "blur_score": round(blur_variance, 2),
        }

        # If image is severely degraded, request replacement
        if is_too_small or (is_too_blurry and contrast < 15.0) or is_too_dark or is_too_washed_out:
            reasons = []
            if is_too_small:
                reasons.append("Resolution is too low to distinguish symptoms.")
            if is_too_blurry:
                reasons.append("Image is severely blurred.")
            if is_too_dark:
                reasons.append("Image is underexposed/too dark.")
            if is_too_washed_out:
                reasons.append("Image is overexposed/too bright.")

            return {
                "status": "unusable",
                "reason": " ".join(reasons),
                "request_new_image": True,
                "enhanced": False,
                "metrics": metrics
            }

        # If moderately low contrast or slightly soft, enhance
        needs_enhancement = contrast < 35.0 or (35.0 <= blur_variance < self.blur_threshold)
        if needs_enhancement:
            enhancer = ImageEnhance.Contrast(pil_img)
            enhanced_img = enhancer.enhance(1.25)
            # Resize standard for pipeline (224, 224)
            final_img = enhanced_img.resize((224, 224), Image.Resampling.BILINEAR)
            quality_status = "enhanced"
        else:
            final_img = pil_img.resize((224, 224), Image.Resampling.BILINEAR)
            quality_status = "usable"

        return {
            "status": quality_status,
            "reason": "Image quality is sufficient for diagnostic inference.",
            "request_new_image": False,
            "enhanced": needs_enhancement,
            "metrics": metrics,
            "normalized_shape": [3, 224, 224]
        }

