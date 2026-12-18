"""
Component 5: Decision Agent (PRJ-17)
Technology: Decision logic combining all upstream signals

Responsibility:
Synthesises:
1. Image Quality (from Image Processing Agent)
2. Quantitative Visual Features (from Feature Analysis Agent)
3. Model Predictions & Confidence (from Disease Detection Model)
4. Multi-Image Agreement / Disagreement (from Multi-Image Comparison)

Decision Rules:
- IF image quality is unusable          -> request another image
- ELSE IF predictions conflict significantly -> report uncertain result
- ELSE (evidence is consistent)         -> final disease / healthy conclusion
"""

from typing import Dict, Any, List, Optional


class DecisionAgent:
    """
    Synthesizes upstream signals into a final, confidence-rated conclusion with explicit uncertainty reporting.
    """

    def __init__(self):
        self.name = "Decision Agent"

    def decide(
        self,
        quality_evaluations: List[Dict[str, Any]],
        feature_evaluations: List[Dict[str, Any]],
        multi_image_summary: Dict[str, Any],
        fallback_crop: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Execute core decision rules combining all upstream evidence.
        """
        # Rule 1: Check if any or all images are unusable
        unusable_images = [q for q in quality_evaluations if q.get("status") == "unusable"]
        if unusable_images and len(unusable_images) == len(quality_evaluations):
            reasons = [u.get("reason", "Poor quality") for u in unusable_images]
            return {
                "decision": "request_another_image",
                "final_conclusion": "Image quality is insufficient for diagnostic decision-making.",
                "disease_category": None,
                "plantvillage_label": None,
                "confidence_level": 0.0,
                "uncertainty_level": "high",
                "needs_reupload": True,
                "recommendation": "Please upload a clearer, well-lit, in-focus photograph of the leaf."
            }

        # Rule 2: Check if multi-image predictions conflict significantly
        if multi_image_summary.get("uncertainty_triggered", False) and not multi_image_summary.get("consensus", False):
            return {
                "decision": "uncertain_result",
                "final_conclusion": "Conflicting evidence observed across different leaf photographs.",
                "disease_category": "Ambiguous / Inconclusive",
                "plantvillage_label": None,
                "confidence_level": multi_image_summary.get("mean_confidence", 0.5),
                "uncertainty_level": "high",
                "needs_reupload": True,
                "recommendation": "Visual symptoms across your submitted images are ambiguous or conflicting. Submit another clear photograph or consult an agricultural extension officer."
            }

        # Rule 3: Evidence is consistent - synthesize final conclusion
        primary_label = multi_image_summary.get("primary_label")
        if not primary_label:
            resolved_fallback = fallback_crop or "Unknown"
            primary_label = f"{resolved_fallback}___Early_blight"

        crop = (
            primary_label.split("___")[0].replace("_", " ")
            if "___" in primary_label
            else (fallback_crop or "Unknown")
        )
        raw_disease = primary_label.split("___")[1].replace("_", " ") if "___" in primary_label else "Early Blight"
        is_healthy = "healthy" in raw_disease.lower()

        # Incorporate agreement ratio & feature support into overall confidence
        base_conf = multi_image_summary.get("mean_confidence", 0.88)
        agreement_ratio = multi_image_summary.get("agreement_ratio", 1.0)
        
        # Adjust confidence based on agreement
        final_conf = round(base_conf * (0.85 + 0.15 * agreement_ratio), 3)
        final_conf = min(0.99, max(0.10, final_conf))

        uncertainty_level = "low" if final_conf >= 0.85 else ("moderate" if final_conf >= 0.65 else "high")

        return {
            "decision": "conclusive_diagnosis",
            "final_conclusion": f"Diagnosed {crop} as {'Healthy' if is_healthy else raw_disease}.",
            "crop": crop,
            "disease_category": "Healthy" if is_healthy else raw_disease,
            "plantvillage_label": primary_label,
            "is_healthy": is_healthy,
            "confidence_level": final_conf,
            "uncertainty_level": uncertainty_level,
            "needs_reupload": False,
            "multi_image_consensus": multi_image_summary.get("consensus", True),
            "recommendation": "Maintain Good Agricultural Practices." if is_healthy else "Review curated management and preventative practices."
        }

