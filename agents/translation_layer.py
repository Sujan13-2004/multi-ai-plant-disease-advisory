"""
Component 7: Translation Layer (PRJ-17)
Technology: Rule-based localization with Curated Multilingual Knowledge Base.

Responsibility:
- Converts the structured, language-independent diagnostic result and advisory into the farmer's selected language.
- Initial target languages: English ('en') and Kannada ('kn').
- Strictly preserves all numeric confidence scores, top-5 probabilities, and model predictions.
- Eliminates cross-language contamination (pure English in 'en', pure Kannada in 'kn').
- Includes dual-language bundle ('translations': {'en': ..., 'kn': ...}) for instant UI toggling without refetching.
"""

from typing import Dict, Any, List
from agents.knowledge_base.kannada_advisory_kb import (
    KANNADA_CROPS,
    KANNADA_DISEASES,
    KANNADA_DISEASE_NAMES,
    KANNADA_SAFETY_NOTICE,
    get_kannada_advisory
)
from agents.knowledge_base.curated_advisory_kb import get_curated_advisory

KANNADA_TERMS = {
    "low": "ಕಡಿಮೆ",
    "moderate": "ಮಧ್ಯಮ",
    "high": "ಹೆಚ್ಚು",
    "conclusive_diagnosis": "ಖಚಿತ ರೋಗ ನಿರ್ಣಯ",
    "request_another_image": "ಮತ್ತೊಂದು ಸ್ಪಷ್ಟ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    "uncertain_result": "ಅನಿಶ್ಚಿತ ಫಲಿತಾಂಶ",
    "labels": {
        "symptoms": "ರೋಗದ ಲಕ್ಷಣಗಳು",
        "cultural_management": "ಕೃಷಿ ನಿರ್ವಹಣಾ ಕ್ರಮಗಳು",
        "organic_methods": "ಸಾವಯವ ಮತ್ತು ಜೈವಿಕ ನಿಯಂತ್ರಣ",
        "prevention": "ರೋಗ ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳು",
        "expert_guidance": "ತಜ್ಞರ ಸಲಹೆ",
        "safety_notice": "ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ"
    }
}


class TranslationLayer:
    """
    Translates language-independent structured predictions into English or Kannada.
    """

    def __init__(self):
        self.name = "Translation Layer"
        self.supported_languages = ["en", "kn"]

    def _build_english_bundle(self, structured_result: Dict[str, Any]) -> Dict[str, Any]:
        """Constructs 100% pure English localized decision and advisory."""
        decision = dict(structured_result.get("decision", {}))
        advisory = dict(structured_result.get("advisory", {}))

        crop_en = decision.get("crop", "") or advisory.get("crop", "Tomato")
        disease_en = decision.get("disease_category", "") or advisory.get("disease", "Early Blight")
        label = decision.get("plantvillage_label") or advisory.get("plantvillage_label", f"{crop_en}___{disease_en}".replace(" ", "_"))

        # If advisory was missing or partial, look up curated
        if not advisory.get("symptoms"):
            advisory = get_curated_advisory(label)

        decision_en = dict(decision)
        decision_en["crop"] = crop_en
        decision_en["crop_localized"] = crop_en
        decision_en["disease_category"] = disease_en
        decision_en["disease_category_localized"] = disease_en
        decision_en["uncertainty_level_localized"] = decision.get("uncertainty_level", "low").capitalize()
        decision_en["final_conclusion_localized"] = decision.get("final_conclusion", f"Diagnosed {crop_en} as {disease_en}.")
        decision_en["recommendation_localized"] = decision.get("recommendation", "Review curated management and preventative practices.")
        decision_en["reasoning_localized"] = decision.get("reasoning", "Synthesized across multi-image evidence and neural visual feature indicators.")

        advisory_en = dict(advisory)
        advisory_en["status"] = advisory.get("status", "curated_knowledge_base_match")
        advisory_en["crop"] = crop_en
        advisory_en["crop_localized"] = crop_en
        advisory_en["disease"] = disease_en
        advisory_en["disease_localized"] = disease_en
        advisory_en["safety_notice_localized"] = advisory.get("safety_notice", (
            "Strict agronomic policy: This system does not generate unsupported chemical or pesticide dosages. "
            "Always consult your local Krishi Vigyan Kendra (KVK) or Agricultural Officer for approved treatment schedules."
        ))

        return {
            "crop": crop_en,
            "disease": disease_en,
            "uncertainty": decision.get("uncertainty_level", "low").capitalize(),
            "final_conclusion": decision_en["final_conclusion_localized"],
            "reasoning": decision_en["reasoning_localized"],
            "recommendation": decision_en["recommendation_localized"],
            "decision": decision_en,
            "advisory": advisory_en
        }

    def _build_kannada_bundle(self, structured_result: Dict[str, Any]) -> Dict[str, Any]:
        """Constructs 100% pure Kannada localized decision and advisory."""
        decision = dict(structured_result.get("decision", {}))
        advisory = dict(structured_result.get("advisory", {}))

        crop_en = decision.get("crop", "") or advisory.get("crop", "Tomato")
        disease_en = decision.get("disease_category", "") or advisory.get("disease", "Early Blight")
        label = decision.get("plantvillage_label") or advisory.get("plantvillage_label", f"{crop_en}___{disease_en}".replace(" ", "_"))

        crop_kn = KANNADA_CROPS.get(crop_en, crop_en)
        disease_kn = KANNADA_DISEASES.get(label, KANNADA_DISEASE_NAMES.get(disease_en, disease_en))

        # Retrieve comprehensive Kannada advisory content
        kn_adv = get_kannada_advisory(label, crop_en=crop_en, disease_en=disease_en)

        is_healthy = decision.get("is_healthy", "healthy" in label.lower())
        uncertainty_raw = decision.get("uncertainty_level", "low").lower()
        uncertainty_kn = KANNADA_TERMS.get(uncertainty_raw, "ಕಡಿಮೆ")

        decision_kn = dict(decision)
        decision_kn["crop"] = crop_kn
        decision_kn["crop_localized"] = crop_kn
        decision_kn["disease_category"] = disease_kn
        decision_kn["disease_category_localized"] = disease_kn
        decision_kn["uncertainty_level_localized"] = uncertainty_kn
        decision_kn["final_conclusion_localized"] = (
            f"{crop_kn} ಬೆಳೆಯನ್ನು ಆರೋಗ್ಯಕರ ಎಂದು ನಿರ್ಣಯಿಸಲಾಗಿದೆ." if is_healthy
            else f"{crop_kn} ಬೆಳೆಗೆ {disease_kn} ಇರುವುದಾಗಿ ನಿರ್ಣಯಿಸಲಾಗಿದೆ."
        )
        decision_kn["recommendation_localized"] = (
            "ಉತ್ತಮ ಕೃಷಿ ಪದ್ಧತಿಗಳನ್ನು ಮುಂದುವರಿಸಿ." if is_healthy
            else "ಶಿಫಾರಸು ಮಾಡಲಾದ ನಿರ್ವಹಣೆ ಮತ್ತು ರೋಗ ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ."
        )
        decision_kn["reasoning_localized"] = (
            "ಬಹು-ಚಿತ್ರ ಸಾಕ್ಷ್ಯಗಳು ಮತ್ತು ಲಕ್ಷಣಗಳ ಆಧಾರದ ಮೇಲೆ ಸಂಶ್ಲೇಷಿಸಲಾಗಿದೆ."
        )

        advisory_kn = dict(kn_adv)
        advisory_kn["status"] = advisory.get("status", "curated_knowledge_base_match")
        advisory_kn["crop"] = crop_kn
        advisory_kn["crop_localized"] = crop_kn
        advisory_kn["disease"] = disease_kn
        advisory_kn["disease_localized"] = disease_kn
        advisory_kn["safety_notice_localized"] = KANNADA_SAFETY_NOTICE
        advisory_kn["section_titles"] = KANNADA_TERMS["labels"]

        return {
            "crop": crop_kn,
            "disease": disease_kn,
            "uncertainty": uncertainty_kn,
            "final_conclusion": decision_kn["final_conclusion_localized"],
            "reasoning": decision_kn["reasoning_localized"],
            "recommendation": decision_kn["recommendation_localized"],
            "decision": decision_kn,
            "advisory": advisory_kn
        }

    def localize(self, structured_result: Dict[str, Any], language: str = "en") -> Dict[str, Any]:
        """
        Produce a localized version of the structured diagnostic payload.
        - language='en': Preserves original English descriptions.
        - language='kn': Completely translates crops, diseases, symptoms, cultural management,
          organic methods, prevention, and expert guidance into authentic Kannada without English text.
        - Strictly preserves all numeric confidence scores and model predictions.
        - Attaches 'translations' map containing both 'en' and 'kn' for instant UI switching.
        """
        language = language.lower() if language else "en"
        if language not in self.supported_languages:
            language = "en"

        en_bundle = self._build_english_bundle(structured_result)
        kn_bundle = self._build_kannada_bundle(structured_result)

        primary_bundle = en_bundle if language == "en" else kn_bundle
        lang_name = "English" if language == "en" else "ಕನ್ನಡ"

        localized_output = {
            **structured_result,
            "language": language,
            "language_name": lang_name,
            "decision": primary_bundle["decision"],
            "advisory": primary_bundle["advisory"],
            "translations": {
                "en": en_bundle,
                "kn": kn_bundle
            }
        }

        return {
            "language": language,
            "language_name": lang_name,
            "localized_result": localized_output
        }
