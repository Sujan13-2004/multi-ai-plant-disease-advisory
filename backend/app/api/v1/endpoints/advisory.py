from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any

from backend.app.api.deps import get_current_farmer
from backend.app.schemas.advisory import (
    AdvisoryRequest,
    AdvisoryResponse,
    AdvisoryChatRequest,
    AdvisoryChatResponse,
)
from agents.advisory_agent import AdvisoryAgent
from agents.translation_layer import TranslationLayer
from backend.app.services.agronomic_relevance import validate_agricultural_relevance

router = APIRouter()
advisory_agent = AdvisoryAgent()
translation_layer = TranslationLayer()


@router.post("/generate", response_model=AdvisoryResponse, summary="Retrieve Curated Agronomic Advisory")
def generate_treatment_advisory(request: AdvisoryRequest):
    """
    Retrieves curated agricultural advisory from the verified knowledge base.
    Strictly outputs verified cultural practices, organic remedies, prevention measures,
    and expert KVK referral guidelines.
    STRICT POLICY: Zero unsupported chemical or pesticide dosages.
    """
    label = request.plantvillage_label or f"{request.crop}___{request.disease}".replace(" ", "_")
    advisory_data = advisory_agent.get_advisory(label)

    # Apply translation layer if Kannada requested
    if request.language == "kn":
        dummy_wrapper = {
            "advisory": advisory_data,
            "decision": {
                "disease_category": request.disease,
                "crop": request.crop,
                "plantvillage_label": label
            }
        }
        localized = translation_layer.localize(dummy_wrapper, language="kn")
        localized_advisory = localized["localized_result"]["advisory"]
        return AdvisoryResponse(**localized_advisory)

    return AdvisoryResponse(**advisory_data)


@router.post(
    "/chat",
    response_model=AdvisoryChatResponse,
    summary="Post-Diagnosis Interactive Follow-Up Q&A (Protected: Farmer JWT Required)"
)
@router.post(
    "/ask",
    response_model=AdvisoryChatResponse,
    include_in_schema=False
)
def chat_advisory(
    request: AdvisoryChatRequest,
    current_farmer: Dict[str, Any] = Depends(get_current_farmer)
):
    """
    Answers post-diagnosis interactive agricultural follow-up questions from farmers.
    PROTECTED: Requires a valid Farmer JWT bearer token in Authorization header.
    - Context-aware: leverages diagnosed crop, disease, and confidence.
    - Uses existing curated knowledge base and Advisory Agent.
    - Strictly enforces the zero unsupported pesticide dosage policy.
    - Bilingual: English ('en') or authentic Kannada ('kn').
    """
    clean_question = (request.question or "").strip()
    if not clean_question:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question cannot be empty or blank."
        )

    try:
        # 1. Pre-Agent Topic Relevance Validation Layer (EN & KN)
        relevance = validate_agricultural_relevance(
            question=clean_question,
            crop=request.crop,
            disease=request.disease,
            plantvillage_label=request.plantvillage_label,
            language=request.language or "en",
        )

        if not relevance.is_relevant:
            return AdvisoryChatResponse(
                question=clean_question,
                answer=relevance.response_message or "",
                crop=request.crop,
                disease=request.disease,
                topic=relevance.status,
                language=relevance.language,
                safety_notice="",
                in_scope=(relevance.status == "clarification_needed"),
                relevance_status=relevance.status,
            )

        # 2. Route verified agricultural (or extracted agricultural slice of mixed) question
        result = advisory_agent.answer_farmer_question(
            crop=request.crop,
            disease=request.disease,
            question=relevance.effective_question,
            plantvillage_label=request.plantvillage_label,
            language=relevance.language,
            confidence=request.confidence
        )
        answer_text = result["answer"]
        if relevance.mixed_prefix and answer_text:
            answer_text = f"**{relevance.mixed_prefix}**\n\n{answer_text}"

        return AdvisoryChatResponse(
            question=clean_question,
            answer=answer_text,
            crop=result["crop"],
            disease=result["disease"],
            topic=result["topic"],
            language=result["language"],
            safety_notice=result["safety_notice"],
            in_scope=True,
            relevance_status=relevance.status,
        )
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while generating advisory response: {str(e)}"
        )
