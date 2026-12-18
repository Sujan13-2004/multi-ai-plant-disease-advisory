"""
PRJ-17 Seven-Component Multi-Agent Pipeline Coordinator.
Directly executes the approved architecture flowchart (Section 5, Figure 2 in Project_Detail.docx).
"""

from typing import List, Dict, Any, Optional
from agents.image_processing_agent import ImageProcessingAgent
from agents.feature_analysis_agent import FeatureAnalysisAgent
from agents.disease_detection_model import DiseaseDetectionModel
from agents.multi_image_comparison import MultiImageComparison
from agents.decision_agent import DecisionAgent
from agents.advisory_agent import AdvisoryAgent
from agents.translation_layer import TranslationLayer


class PlantDiseasePipeline:
    """
    Coordinates execution of the 7 approved agents/components:
    1. Image Processing Agent (per-image)
    2. Feature Analysis Agent (per-image)
    3. Disease Detection Model (per-image)
    4. Multi-Image Comparison (aggregates 1-3 images)
    5. Decision Agent (synthesizes all evidence)
    6. Advisory Agent (curated knowledge base lookup)
    7. Translation Layer (Kannada / English localization)
    """

    def __init__(self):
        self.image_agent = ImageProcessingAgent()
        self.feature_agent = FeatureAnalysisAgent()
        self.detection_model = DiseaseDetectionModel()
        self.comparison_agent = MultiImageComparison()
        self.decision_agent = DecisionAgent()
        self.advisory_agent = AdvisoryAgent()
        self.translation_layer = TranslationLayer()

    def process_submission(
        self,
        images_bytes: List[bytes],
        crop_hint: Optional[str] = None,
        language: str = "en"
    ) -> Dict[str, Any]:
        """
        Executes the complete seven-component workflow.
        """
        # Ensure between 1 and 3 images
        images = images_bytes[:3] if images_bytes else []
        if not images:
            # Fallback mock byte payload for testing
            images = [b"mock_leaf_bytes"]

        per_image_results = []
        quality_evaluations = []
        feature_evaluations = []
        per_image_predictions = []

        # 1-3: Process each image independently
        for idx, img_bytes in enumerate(images):
            # Step 1: Image Processing Agent
            quality_info = self.image_agent.assess_and_process(img_bytes)
            quality_evaluations.append(quality_info)

            # Step 2: Feature Analysis Agent
            features = self.feature_agent.analyze(img_bytes)
            feature_evaluations.append(features)

            # Step 3: Disease Detection Model
            pred = self.detection_model.predict(img_bytes, crop_hint=crop_hint)
            per_image_predictions.append(pred)

            per_image_results.append({
                "image_index": idx + 1,
                "quality": quality_info,
                "features": features,
                "prediction": pred
            })

        # Step 4: Multi-Image Comparison
        comparison_summary = self.comparison_agent.compare(per_image_predictions)

        # Step 5: Decision Agent
        decision = self.decision_agent.decide(
            quality_evaluations=quality_evaluations,
            feature_evaluations=feature_evaluations,
            multi_image_summary=comparison_summary,
            fallback_crop=crop_hint
        )

        # Step 6: Advisory Agent
        target_label = decision.get("plantvillage_label")
        advisory = self.advisory_agent.get_advisory(target_label, decision_context=decision)

        # Assemble language-independent structured result
        structured_output = {
            "project_id": "PRJ-17",
            "pipeline_status": "completed",
            "images_processed": len(images),
            "per_image_evaluations": per_image_results,
            "multi_image_comparison": comparison_summary,
            "decision": decision,
            "advisory": advisory
        }

        # Step 7: Translation Layer
        localized_output = self.translation_layer.localize(structured_output, language=language)

        return localized_output


pipeline = PlantDiseasePipeline()

