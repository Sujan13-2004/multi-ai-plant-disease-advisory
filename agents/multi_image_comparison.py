"""
Component 4: Multi-Image Comparison (PRJ-17)
Technology: Rule-based comparison logic

Responsibility:
- Receives independent predictions for 1 to 3 images submitted by the farmer.
- Flags consensus/agreement across images as strong supporting evidence.
- Flags significant disagreement/conflict as a trigger for uncertainty rather than arbitrarily choosing one disease.
"""

from typing import List, Dict, Any


class MultiImageComparison:
    """
    Compares per-image predictions to detect consensus or symptom ambiguity.
    """

    def __init__(self):
        self.name = "Multi-Image Comparison"

    def compare(self, per_image_predictions: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Compare predictions across 1 to 3 submitted leaf images.
        """
        if not per_image_predictions:
            return {
                "total_images": 0,
                "status": "no_images",
                "consensus": False,
                "uncertainty_triggered": True,
                "agreement_ratio": 0.0,
                "summary": "No image predictions provided."
            }

        total = len(per_image_predictions)

        # Single image submission: no comparison possible, note baseline evidence
        if total == 1:
            pred = per_image_predictions[0]
            return {
                "total_images": 1,
                "status": "single_image_baseline",
                "consensus": True,
                "uncertainty_triggered": False,
                "primary_disease": pred.get("disease_name"),
                "primary_label": pred.get("plantvillage_label"),
                "mean_confidence": pred.get("confidence", 0.0),
                "agreement_ratio": 1.0,
                "summary": "Single image analyzed. Predictions cannot be cross-validated across multiple angles."
            }

        # Multi-image submission (2-3 images)
        labels = [p.get("plantvillage_label") for p in per_image_predictions]
        confidences = [p.get("confidence", 0.0) for p in per_image_predictions]
        
        # Check if all images predict the exact same disease class
        all_match = len(set(labels)) == 1
        
        if all_match:
            mean_conf = round(sum(confidences) / float(total), 4)
            return {
                "total_images": total,
                "status": "strong_agreement",
                "consensus": True,
                "uncertainty_triggered": False,
                "primary_disease": per_image_predictions[0].get("disease_name"),
                "primary_label": labels[0],
                "mean_confidence": mean_conf,
                "agreement_ratio": 1.0,
                "summary": f"All {total} images consistently agree on {per_image_predictions[0].get('disease_name')}. Treated as strong supporting evidence."
            }

        # Check partial agreement (e.g., 2 out of 3 agree)
        from collections import Counter
        counts = Counter(labels)
        most_common_label, count = counts.most_common(1)[0]
        
        if count >= 2:
            matching_confs = [p.get("confidence", 0.0) for p in per_image_predictions if p.get("plantvillage_label") == most_common_label]
            mean_conf = round(sum(matching_confs) / float(len(matching_confs)), 4)
            return {
                "total_images": total,
                "status": "partial_agreement",
                "consensus": True,
                "uncertainty_triggered": False,
                "primary_label": most_common_label,
                "mean_confidence": mean_conf,
                "agreement_ratio": round(count / total, 2),
                "summary": f"{count} of {total} images agree. Mild variance detected but majority consensus holds."
            }

        # Conflict detected across images: Image 1 predicts X, Image 2 predicts Y
        return {
            "total_images": total,
            "status": "conflict_detected",
            "consensus": False,
            "uncertainty_triggered": True,
            "primary_label": None,
            "mean_confidence": round(sum(confidences) / float(total), 4),
            "agreement_ratio": round(1.0 / total, 2),
            "summary": "Conflicting predictions detected across submitted images. Uncertainty reported rather than picking one disease arbitrarily."
        }

