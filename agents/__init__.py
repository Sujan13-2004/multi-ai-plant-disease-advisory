"""
PRJ-17 Multi-AI Agent Architecture Package.
Implements the 7 approved cooperating agents/components:
1. Image Processing Agent
2. Feature Analysis Agent
3. Disease Detection Model
4. Multi-Image Comparison
5. Decision Agent
6. Advisory Agent
7. Translation Layer
"""

from agents.image_processing_agent import ImageProcessingAgent
from agents.feature_analysis_agent import FeatureAnalysisAgent
from agents.disease_detection_model import DiseaseDetectionModel
from agents.multi_image_comparison import MultiImageComparison
from agents.decision_agent import DecisionAgent
from agents.advisory_agent import AdvisoryAgent
from agents.translation_layer import TranslationLayer
from agents.pipeline import PlantDiseasePipeline, pipeline

__all__ = [
    "ImageProcessingAgent",
    "FeatureAnalysisAgent",
    "DiseaseDetectionModel",
    "MultiImageComparison",
    "DecisionAgent",
    "AdvisoryAgent",
    "TranslationLayer",
    "PlantDiseasePipeline",
    "pipeline",
]
