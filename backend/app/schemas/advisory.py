from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any, Union


class AdvisoryRequest(BaseModel):
    crop: Optional[str] = "Tomato"
    disease: Optional[str] = "Early Blight"
    plantvillage_label: Optional[str] = "Tomato___Early_blight"
    language: Optional[str] = "en"


class AdvisoryResponse(BaseModel):
    status: str
    crop: str
    disease: str
    pathogen: Optional[str] = None
    symptoms: List[str]
    causes_and_conditions: Optional[Union[List[str], str]] = None
    spread_and_transmission: Optional[Union[List[str], str]] = None
    cultural_management: List[str]
    organic_biological_methods: List[str]
    preventative_measures: List[str]
    expert_consultation_guidance: str
    safety_notice: str
    source_institution: Optional[str] = None
    source_title: Optional[str] = None
    source_url: Optional[str] = None
    date_accessed: Optional[str] = None
    verified_status: Optional[str] = None
    crop_localized: Optional[str] = None
    disease_localized: Optional[str] = None
    safety_notice_localized: Optional[str] = None
    section_titles: Optional[Dict[str, str]] = None


class AdvisoryChatRequest(BaseModel):
    crop: str = Field(..., min_length=1, max_length=100, description="Detected crop name")
    disease: str = Field(..., min_length=1, max_length=150, description="Detected disease name")
    plantvillage_label: Optional[str] = Field(None, max_length=200, description="Canonical PlantVillage label")
    confidence: Optional[float] = Field(None, ge=0.0, le=100.0, description="Diagnosis confidence percentage")
    question: str = Field(..., min_length=1, max_length=1000, description="Farmer question text")
    language: Optional[str] = Field("en", description="Target language ('en' or 'kn')")


class AdvisoryChatResponse(BaseModel):
    question: str
    answer: str
    crop: str
    disease: str
    topic: str
    language: str
    safety_notice: str
    in_scope: bool = True
    relevance_status: str = "in_scope"
