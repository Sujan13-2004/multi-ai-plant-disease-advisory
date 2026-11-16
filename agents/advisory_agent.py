"""
Component 6: Advisory Agent (PRJ-17)
Technology: Curated agricultural knowledge-base lookup
Responsibility:
- Retrieves disease name, pathogen, symptoms, causes & conditions, spread & transmission,
  cultural management, organic practices, preventative measures, and expert KVK referral guidelines
  for all 38 PlantVillage target classes.
- Answers post-diagnosis interactive follow-up questions from farmers in English and Kannada.
- Robust label normalization for all 38 PlantVillage target classes.
- Specialized guidance for healthy crops without forcing disease assumptions.
- STRICT POLICY: No pesticide dosage or unsupported chemical guidance is generated.
"""

import re
from typing import Dict, Any, Optional, Tuple, List
from agents.knowledge_base.curated_advisory_kb import get_curated_advisory, CURATED_KNOWLEDGE_BASE
from agents.knowledge_base.kannada_advisory_kb import (
    get_kannada_advisory,
    KANNADA_ADVISORIES,
    KANNADA_CROPS,
    KANNADA_DISEASES,
    KANNADA_DISEASE_NAMES,
    KANNADA_SAFETY_NOTICE
)

# Reverse lookup tables for Kannada terms
REVERSE_KANNADA_CROPS: Dict[str, str] = {v: k for k, v in KANNADA_CROPS.items()}
REVERSE_KANNADA_DISEASES: Dict[str, str] = {v: k for k, v in KANNADA_DISEASES.items()}
REVERSE_KANNADA_DISEASE_NAMES: Dict[str, str] = {v: k for k, v in KANNADA_DISEASE_NAMES.items()}

# Curated alias dictionary for ambiguous or multi-word class keys
COMMON_ALIASES: Dict[Tuple[str, str], str] = {
    ("apple", "scab"): "Apple___Apple_scab",
    ("apple", "apple scab"): "Apple___Apple_scab",
    ("apple", "black rot"): "Apple___Black_rot",
    ("apple", "cedar apple rust"): "Apple___Cedar_apple_rust",
    ("apple", "rust"): "Apple___Cedar_apple_rust",
    ("apple", "healthy"): "Apple___healthy",
    ("blueberry", "healthy"): "Blueberry___healthy",
    ("cherry", "powdery mildew"): "Cherry___Powdery_mildew",
    ("cherry", "mildew"): "Cherry___Powdery_mildew",
    ("cherry", "healthy"): "Cherry___healthy",
    ("corn", "gray leaf spot"): "Corn___Cercospora_leaf_spot Gray_leaf_spot",
    ("corn", "cercospora"): "Corn___Cercospora_leaf_spot Gray_leaf_spot",
    ("corn", "cercospora leaf spot"): "Corn___Cercospora_leaf_spot Gray_leaf_spot",
    ("corn", "cercospora leaf spot gray leaf spot"): "Corn___Cercospora_leaf_spot Gray_leaf_spot",
    ("corn", "common rust"): "Corn___Common_rust",
    ("corn", "rust"): "Corn___Common_rust",
    ("corn", "northern leaf blight"): "Corn___Northern_Leaf_Blight",
    ("corn", "northern blight"): "Corn___Northern_Leaf_Blight",
    ("corn", "healthy"): "Corn___healthy",
    ("corn (maize)", "gray leaf spot"): "Corn___Cercospora_leaf_spot Gray_leaf_spot",
    ("corn (maize)", "common rust"): "Corn___Common_rust",
    ("corn (maize)", "northern leaf blight"): "Corn___Northern_Leaf_Blight",
    ("corn (maize)", "healthy"): "Corn___healthy",
    ("grape", "black rot"): "Grape___Black_rot",
    ("grape", "esca"): "Grape___Esca_(Black_Measles)",
    ("grape", "black measles"): "Grape___Esca_(Black_Measles)",
    ("grape", "measles"): "Grape___Esca_(Black_Measles)",
    ("grape", "esca (black measles)"): "Grape___Esca_(Black_Measles)",
    ("grape", "leaf blight"): "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
    ("grape", "isariopsis"): "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
    ("grape", "isariopsis leaf spot"): "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
    ("grape", "healthy"): "Grape___healthy",
    ("orange", "citrus greening"): "Orange___Haunglongbing_(Citrus_greening)",
    ("orange", "huanglongbing"): "Orange___Haunglongbing_(Citrus_greening)",
    ("orange", "haunglongbing"): "Orange___Haunglongbing_(Citrus_greening)",
    ("orange", "greening"): "Orange___Haunglongbing_(Citrus_greening)",
    ("peach", "bacterial spot"): "Peach___Bacterial_spot",
    ("peach", "spot"): "Peach___Bacterial_spot",
    ("peach", "healthy"): "Peach___healthy",
    ("pepper, bell", "bacterial spot"): "Pepper,_bell___Bacterial_spot",
    ("pepper, bell", "spot"): "Pepper,_bell___Bacterial_spot",
    ("pepper, bell", "healthy"): "Pepper,_bell___healthy",
    ("pepper bell", "bacterial spot"): "Pepper,_bell___Bacterial_spot",
    ("pepper bell", "healthy"): "Pepper,_bell___healthy",
    ("potato", "early blight"): "Potato___Early_blight",
    ("potato", "late blight"): "Potato___Late_blight",
    ("potato", "healthy"): "Potato___healthy",
    ("raspberry", "healthy"): "Raspberry___healthy",
    ("soybean", "healthy"): "Soybean___healthy",
    ("squash", "powdery mildew"): "Squash___Powdery_mildew",
    ("squash", "mildew"): "Squash___Powdery_mildew",
    ("strawberry", "leaf scorch"): "Strawberry___Leaf_scorch",
    ("strawberry", "scorch"): "Strawberry___Leaf_scorch",
    ("strawberry", "healthy"): "Strawberry___healthy",
    ("tomato", "bacterial spot"): "Tomato___Bacterial_spot",
    ("tomato", "spot"): "Tomato___Bacterial_spot",
    ("tomato", "early blight"): "Tomato___Early_blight",
    ("tomato", "late blight"): "Tomato___Late_blight",
    ("tomato", "leaf mold"): "Tomato___Leaf_Mold",
    ("tomato", "mold"): "Tomato___Leaf_Mold",
    ("tomato", "septoria leaf spot"): "Tomato___Septoria_leaf_spot",
    ("tomato", "septoria"): "Tomato___Septoria_leaf_spot",
    ("tomato", "spider mites"): "Tomato___Spider_mites Two-spotted_spider_mite",
    ("tomato", "two-spotted spider mite"): "Tomato___Spider_mites Two-spotted_spider_mite",
    ("tomato", "two spotted spider mite"): "Tomato___Spider_mites Two-spotted_spider_mite",
    ("tomato", "spider mite"): "Tomato___Spider_mites Two-spotted_spider_mite",
    ("tomato", "mite"): "Tomato___Spider_mites Two-spotted_spider_mite",
    ("tomato", "mites"): "Tomato___Spider_mites Two-spotted_spider_mite",
    ("tomato", "target spot"): "Tomato___Target_Spot",
    ("tomato", "yellow leaf curl virus"): "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    ("tomato", "yellow leaf curl"): "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    ("tomato", "leaf curl"): "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    ("tomato", "tylcv"): "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    ("tomato", "mosaic"): "Tomato___Tomato_mosaic_virus",
    ("tomato", "mosaic virus"): "Tomato___Tomato_mosaic_virus",
    ("tomato", "tomato mosaic virus"): "Tomato___Tomato_mosaic_virus",
    ("tomato", "tomv"): "Tomato___Tomato_mosaic_virus",
    ("tomato", "healthy"): "Tomato___healthy",
}


def normalize_disease_label(
    crop: Optional[str] = None,
    disease: Optional[str] = None,
    plantvillage_label: Optional[str] = None
) -> Tuple[str, bool]:
    """
    Normalizes crop, disease, and raw plantvillage_label into a canonical PlantVillage key.
    Handles hyphens, dashes, spaces, title cases, and bilingual Kannada terms.
    Returns:
        (canonical_label, is_verified_known)
    """
    # 1. If explicit label is supplied, test it directly
    if plantvillage_label and plantvillage_label.strip() and plantvillage_label != "Unknown":
        raw_label = plantvillage_label.strip()
        # Direct exact or case-insensitive match
        for k in CURATED_KNOWLEDGE_BASE:
            if k.lower() == raw_label.lower():
                return k, True
        if "___" in raw_label:
            return raw_label, False

    clean_crop = (crop or "").strip()
    clean_disease = (disease or "").strip()

    # 2. Reverse-map Kannada crop if necessary
    raw_crop_input = clean_crop
    if clean_crop in REVERSE_KANNADA_CROPS:
        clean_crop = REVERSE_KANNADA_CROPS[clean_crop]
    elif clean_crop.lower() in ("ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ", "ಕ್ಯಾಪ್ಸಿಕಂ", "ಮೆಣಸಿನಕಾಯಿ"):
        clean_crop = "Pepper, bell"

    # 3. Clean disease string: remove duplicate crop prefixes (in raw or canonical form)
    for prefix in [raw_crop_input, clean_crop, "ಆಲೂಗಡ್ಡೆ", "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ", "ಕ್ಯಾಪ್ಸಿಕಂ", "ಟೊಮೇಟೊ", "ಸ್ಟ್ರಾಬೆರಿ"]:
        if prefix:
            clean_disease = re.sub(
                rf'^(?:{re.escape(prefix)}|\s*[-–:]+\s*)+',
                '',
                clean_disease,
                flags=re.IGNORECASE
            ).strip()

    # 4. Reverse-map Kannada disease if necessary
    if clean_disease in REVERSE_KANNADA_DISEASES:
        matched_label = REVERSE_KANNADA_DISEASES[clean_disease]
        return matched_label, True
    if clean_disease in REVERSE_KANNADA_DISEASE_NAMES:
        clean_disease = REVERSE_KANNADA_DISEASE_NAMES[clean_disease]

    # 4b. Kannada crop-specific disease synonym routing
    if clean_crop in ("Potato", "ಆಲೂಗಡ್ಡೆ"):
        if "ಆರಂಭಿಕ" in clean_disease or "ಮುಂಚಿನ" in clean_disease:
            return "Potato___Early_blight", True
        if "ತಡವಾದ" in clean_disease or "ಹಿಂಗಾರು" in clean_disease:
            return "Potato___Late_blight", True
    if clean_crop in ("Pepper, bell", "Pepper bell", "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ", "ಕ್ಯಾಪ್ಸಿಕಂ"):
        if "ಬ್ಯಾಕ್ಟೀರಿಯಾ" in clean_disease:
            return "Pepper,_bell___Bacterial_spot", True
    if clean_crop in ("Tomato", "ಟೊಮೇಟೊ"):
        if ("ಆರಂಭಿಕ" in clean_disease or "ಮುಂಚಿನ" in clean_disease) and ("ಅಂಗಮಾರಿ" in clean_disease or "ಕಳೆ" in clean_disease):
            return "Tomato___Early_blight", True
        if ("ತಡವಾದ" in clean_disease or "ಹಿಂಗಾರು" in clean_disease) and ("ಅಂಗಮಾರಿ" in clean_disease or "ಕಳೆ" in clean_disease):
            return "Tomato___Late_blight", True

    # 5. Check alias dictionary
    crop_lower = clean_crop.lower().replace("_", " ")
    dis_lower = clean_disease.lower().replace("_", " ").replace("-", " ")
    if (crop_lower, dis_lower) in COMMON_ALIASES:
        return COMMON_ALIASES[(crop_lower, dis_lower)], True

    # 6. Build standard candidate key
    c_crop = clean_crop.replace(" ", "_") if clean_crop else "Crop"
    c_disease = clean_disease.replace(" ", "_").replace("-", "_") if clean_disease else "Unknown"
    candidate = f"{c_crop}___{c_disease}"

    # 7. Check case-insensitive match against CURATED_KNOWLEDGE_BASE
    for k in CURATED_KNOWLEDGE_BASE:
        if k.lower() == candidate.lower():
            return k, True

    # 8. Check exact disease phrase match within matching crop
    for k, val in CURATED_KNOWLEDGE_BASE.items():
        kb_crop = val.get("crop", "").lower()
        kb_dis = val.get("disease", "").lower()
        if (kb_crop == crop_lower or crop_lower in kb_crop or kb_crop in crop_lower):
            if dis_lower == kb_dis or dis_lower in kb_dis or kb_dis in dis_lower:
                return k, True

    # 9. Token overlap matching for multi-word diseases
    best_match = None
    best_score = 0
    dis_tokens = set(w for w in dis_lower.split() if len(w) > 2)
    for k, val in CURATED_KNOWLEDGE_BASE.items():
        kb_crop = val.get("crop", "").lower()
        if not (kb_crop == crop_lower or crop_lower in kb_crop or kb_crop in crop_lower):
            continue
        kb_dis = val.get("disease", "").lower()
        kb_tokens = set(w for w in kb_dis.replace("(", " ").replace(")", " ").replace("/", " ").split() if len(w) > 2)
        overlap = len(dis_tokens & kb_tokens)
        if overlap > best_score:
            best_score = overlap
            best_match = k

    if best_match and best_score >= 1:
        return best_match, True

    # 10. Check KANNADA_ADVISORIES directly
    for k, val in KANNADA_ADVISORIES.items():
        if k.lower() == candidate.lower():
            return k, True
        kn_crop = val.get("crop", "")
        kn_dis = val.get("disease", "")
        if clean_crop in (kn_crop, REVERSE_KANNADA_CROPS.get(kn_crop, "")) or not clean_crop:
            if clean_disease and (clean_disease in kn_dis or kn_dis in clean_disease):
                return k, True

    # Candidate not found in verified primary knowledge base
    return candidate, False


def ensure_list(val: Any) -> List[str]:
    """Ensures input value is converted to a clean list of individual recommendation strings."""
    if not val:
        return []
    if isinstance(val, list):
        items = [str(x).strip() for x in val if str(x).strip()]
    elif isinstance(val, str):
        if "•" in val:
            items = [s.strip() for s in val.split("•") if s.strip()]
        else:
            items = [s.strip() for s in re.split(r'(?<=[.!?])\s+', val) if s.strip()]
    else:
        items = [str(val).strip()]
    cleaned = []
    for it in items:
        c = re.sub(r'^[•\-\d.]+\s*', '', it).strip()
        if c:
            cleaned.append(c)
    return cleaned


def deduplicate_recommendations(items: List[str], seen_corpus: Optional[List[str]] = None) -> List[str]:
    """
    Removes duplicate and semantically redundant recommendations.
    Uses token-overlap, substring checks, and domain synonym clusters to eliminate repeated advice.
    """
    if not items:
        return []
    accepted: List[str] = []
    seen_texts: List[str] = list(seen_corpus) if seen_corpus else []

    def _normalize(t: str) -> str:
        cleaned = re.sub(r"[^\w\s]", " ", t.lower())
        return " ".join(cleaned.split())

    def _get_tokens(norm_t: str) -> set:
        stop_words = {
            "the", "and", "or", "to", "in", "of", "a", "an", "is", "for", "with", "on", "by", "from",
            "at", "as", "be", "this", "that", "it", "are", "using", "your",
            "ಆದರೆ", "ಮತ್ತು", "ಅಥವಾ", "ಇಂದ", "ನಲ್ಲಿ", "ಗೆ", "ನ್ನು", "ಗಳು", "ಎಂಬ", "ಮಾಡಲು", "ಬಳಸಿ"
        }
        return set(w for w in norm_t.split() if len(w) > 2 and w not in stop_words)

    synonym_clusters = [
        {"overhead", "drip", "sprinkler", "watering", "irrigation", "ಹನಿ", "ನೀರಾವರಿ", "ಮೇಲಿಂದ"},
        {"prune", "leaves", "defoliation", "foliage", "ಕತ್ತರಿಸಿ", "ಎಲೆಗಳನ್ನು"},
        {"rotation", "non-host", "solanaceous", "ಪರಿವರ್ತನೆ", "ಬೆಳೆ"},
        {"spacing", "aeration", "airflow", "ಅಂತರ", "ಗಾಳಿಯಾಡುವಿಕೆ"},
        {"neem", "oil", "ಬೇವಿನ", "ಎಣ್ಣೆ"},
        {"trichoderma", "bacillus", "bio-antagonist", "ಟ್ರೈಕೋಡರ್ಮಾ", "ಬ್ಯಾಸಿಲಸ್"}
    ]

    for item in items:
        cleaned_item = item.strip()
        if not cleaned_item:
            continue

        norm_item = _normalize(cleaned_item)
        item_tokens = _get_tokens(norm_item)

        is_dup = False
        for seen in seen_texts:
            norm_seen = _normalize(seen)
            if norm_item == norm_seen or (len(norm_item) > 15 and norm_item in norm_seen) or (len(norm_seen) > 15 and norm_seen in norm_item):
                is_dup = True
                break

            seen_tokens = _get_tokens(norm_seen)
            if item_tokens and seen_tokens:
                overlap = len(item_tokens & seen_tokens)
                jaccard = overlap / float(len(item_tokens | seen_tokens))
                if jaccard >= 0.50:
                    is_dup = True
                    break

            for cluster in synonym_clusters:
                if len(item_tokens & cluster) >= 2 and len(seen_tokens & cluster) >= 2:
                    is_dup = True
                    break
            if is_dup:
                break

        if not is_dup:
            accepted.append(cleaned_item)
            seen_texts.append(cleaned_item)

    return accepted


def format_numbered_section(heading: str, items: List[str], start_index: int = 1) -> str:
    """Formats a list of recommendations under a bold heading with numbered steps."""
    if not items:
        return ""
    lines = [f"**{heading}**", ""]
    for i, it in enumerate(items, start_index):
        lines.append(f"{i}. {it}")
    return "\n".join(lines)


def format_paragraph_section(heading: str, paragraph: str) -> str:
    """Formats a single narrative section under a bold heading."""
    clean_p = paragraph.strip()
    if not clean_p:
        return ""
    return f"**{heading}**\n\n{clean_p}"


def get_clean_text_for_speech(raw_text: str) -> str:
    """
    Strips markdown formatting characters (bold, italics, headers, bullets, brackets)
    so text-to-speech engines read the guidance smoothly and naturally without voicing symbols.
    """
    if not raw_text:
        return ""
    text = re.sub(r"\*\*(.*?)\*\*", r"\1", raw_text)
    text = re.sub(r"\*(.*?)\*", r"\1", text)
    text = re.sub(r"^#+\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"^[•\-*]\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"\[(.*?)\]", r"\1", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


class AdvisoryAgent:
    """
    Curated agricultural knowledge lookup agent.
    Strictly provides verified cultural, organic, and preventative practices.
    Integrates all 38 PlantVillage classes with zero unsupported pesticide dosage policy.
    """

    def __init__(self):
        self.name = "Advisory Agent"

    def get_advisory(self, plantvillage_label: str, decision_context: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Lookup curated guidance for the diagnosed disease.
        """
        if not plantvillage_label or plantvillage_label == "Unknown":
            return {
                "status": "inconclusive",
                "disease": "Inconclusive / Unusable Image",
                "summary": "No verified disease identified. Please submit a clearer leaf photograph before seeking advisory.",
                "symptoms": [],
                "causes_and_conditions": [],
                "spread_and_transmission": [],
                "cultural_management": [],
                "organic_biological_methods": [],
                "preventative_measures": [],
                "expert_consultation_guidance": "Consult your local Krishi Vigyan Kendra (KVK) or agricultural extension officer with a physical leaf sample.",
                "safety_notice": "Strict agronomic policy: This system does not generate unsupported chemical or pesticide dosages."
            }

        canonical_label, _ = normalize_disease_label(plantvillage_label=plantvillage_label)
        curated_info = get_curated_advisory(canonical_label)
        
        return {
            "status": "available",
            "crop": curated_info["crop"],
            "disease": curated_info["disease"],
            "pathogen": curated_info.get("pathogen", ""),
            "symptoms": curated_info.get("symptoms", []),
            "causes_and_conditions": curated_info.get("causes_and_conditions", []),
            "spread_and_transmission": curated_info.get("spread_and_transmission", []),
            "cultural_management": curated_info.get("cultural_management", []),
            "organic_biological_methods": curated_info.get("organic_biological_methods", []),
            "preventative_measures": curated_info.get("preventative_measures", []),
            "expert_consultation_guidance": curated_info.get("expert_consultation_guidance", ""),
            "source_institution": curated_info.get("source_institution", ""),
            "source_title": curated_info.get("source_title", ""),
            "source_url": curated_info.get("source_url", ""),
            "date_accessed": curated_info.get("date_accessed", ""),
            "verified_status": curated_info.get("verified_status", "verified_extension_record"),
            "safety_notice": "Strict agronomic policy: This system does not generate unsupported chemical or pesticide dosages. Always follow manufacturer package labels and local agricultural university recommendations."
        }

    def answer_farmer_question(
        self,
        crop: str,
        disease: str,
        question: str,
        plantvillage_label: Optional[str] = None,
        language: str = "en",
        confidence: Optional[float] = None
    ) -> Dict[str, Any]:
        """
        Answers post-diagnosis interactive agricultural follow-up questions from farmers.
        Context-aware: uses the latest diagnosis (crop, disease, confidence, curated knowledge).
        Bilingual: pure English ('en') or authentic Kannada ('kn').
        Formats responses into clear, concise markdown headings and numbered steps.
        Strictly enforces deduplication and the zero unsupported chemical dosage policy.
        Supports 8 core question types:
        1. Cultural & Field Management
        2. Prevention & Crop Rotation
        3. Organic & Biological Controls
        4. Symptoms & Visual Identification
        5. Causes & Pathogen
        6. Spread & Transmission
        7. KVK & Expert Guidance
        8. Pesticide Safety / Chemical Policy
        """
        clean_q = (question or "").strip()
        if not clean_q:
            raise ValueError("Farmer question cannot be empty.")

        is_kn = (language or "en").lower().startswith("kn")
        target_lang = "kn" if is_kn else "en"

        # Determine canonical label and verification status
        canonical_label, is_verified_known = normalize_disease_label(
            crop=crop,
            disease=disease,
            plantvillage_label=plantvillage_label
        )

        # 1. Fallback for completely unverified or unknown abnormalities
        if not is_verified_known:
            crop_name = crop or ("ಬೆಳೆ" if is_kn else "Crop")
            dis_name = disease or ("ದೃಢೀಕರಿಸದ ರೋಗ" if is_kn else "Suspected Abnormality")
            if is_kn:
                sec_safety = format_paragraph_section(
                    "ಪ್ರಮುಖ ಸುರಕ್ಷತಾ ಮಾಹಿತಿ",
                    f"[ಸಾಮಾನ್ಯ ಕೃಷಿ ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶನ • ದೃಢೀಕರಿಸದ ರೋಗ] '{crop_name} - {dis_name}' ರೋಗಕ್ಕಾಗಿ ನಿರ್ದಿಷ್ಟ ಪರಿಶೀಲಿಸಿದ ಮಾಹಿತಿ ನಮ್ಮ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ. ಕೃಷಿ ತಜ್ಞರಿಂದ ದೃಢೀಕರಿಸುವವರೆಗೆ ಈ ಕೆಳಗಿನ ಸಾಮಾನ್ಯ ನೈರ್ಮಲ್ಯ ಮತ್ತು ರಕ್ಷಣಾತ್ಮಕ ಕ್ರಮಗಳನ್ನು ಅನುಸರಿಸಿ:"
                )
                sec_mgmt = format_numbered_section(
                    "ನಿರ್ವಹಣೆ (ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)",
                    [
                        "ಸಂಭಾವ್ಯ ಹರಡುವಿಕೆಯನ್ನು ತಡೆಯಲು ರೋಗದ ಲಕ್ಷಣಗಳಿರುವ ಗಿಡಗಳನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ.",
                        "ಎಲೆಗಳ ಮೇಲೆ ನೀರು ನಿಲ್ಲದಂತೆ ತಪ್ಪಿಸಿ ಮತ್ತು ಹನಿ ನೀರಾವರಿ ಮೂಲಕ ಗಿಡದ ಬುಡಕ್ಕೆ ನೀರುಣಿಸಿ.",
                        "ಸೋಂಕುರಹಿತ ಕತ್ತರಿಯಿಂದ ಬಾಧಿತ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ ನಾಶಮಾಡಿ.",
                        "ಕಳೆಗಳನ್ನು ನಿಯಂತ್ರಿಸಿ ಹೊಲದ ನೈರ್ಮಲ್ಯವನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ."
                    ]
                )
                sec_kvk = format_paragraph_section(
                    "ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ",
                    "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಚಿಕಿತ್ಸೆ ನೀಡುವ ಮುನ್ನ ನಿಖರ ಪರೀಕ್ಷೆಗಾಗಿ ರೋಗಪೀಡಿತ ಎಲೆಯ ನೈಜ ಮಾದರಿಯೊಂದಿಗೆ ನಿಮ್ಮ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ."
                )
                answer = f"{sec_safety}\n\n{sec_mgmt}\n\n{sec_kvk}"
                safety = KANNADA_SAFETY_NOTICE
            else:
                sec_safety = format_paragraph_section(
                    "Important Safety",
                    f"[General Agricultural Guidance • Unverified Abnormality] Specific verified extension data for '{crop_name} - {dis_name}' is not currently available in our curated knowledge base. Follow these general sanitation steps until verified by an expert:"
                )
                sec_mgmt = format_numbered_section(
                    "Management",
                    [
                        "Isolate symptomatic plants immediately to prevent potential spread.",
                        "Avoid overhead leaf wetting and water at the base of plants using drip irrigation.",
                        "Prune visibly damaged foliage using shears disinfected with 70% alcohol.",
                        "Maintain weed-free field boundaries to eliminate alternate pathogen reservoirs."
                    ]
                )
                sec_kvk = format_paragraph_section(
                    "Expert Guidance",
                    "Please bring a physical leaf sample sealed in a clean bag to your local Krishi Vigyan Kendra (KVK) or State Agricultural Extension Office for professional microscopic verification before applying any chemical treatment."
                )
                answer = f"{sec_safety}\n\n{sec_mgmt}\n\n{sec_kvk}"
                safety = "Strict agronomic policy: This system does not generate unsupported chemical or pesticide dosages."

            return {
                "question": clean_q,
                "answer": answer,
                "crop": crop_name,
                "disease": dis_name,
                "topic": "general_safety_guidance",
                "language": target_lang,
                "safety_notice": safety
            }

        # Fetch verified knowledge entries
        en_info = get_curated_advisory(canonical_label)
        kn_info = get_kannada_advisory(canonical_label, crop_en=crop, disease_en=disease)

        crop_display = kn_info["crop"] if is_kn else en_info["crop"]
        disease_display = kn_info["disease"] if is_kn else en_info["disease"]
        conf_str = f"{confidence:.1f}%" if confidence is not None else ("೯೫%" if is_kn else "95%")

        is_healthy = "healthy" in canonical_label.lower() or "healthy" in disease_display.lower() or "ಆರೋಗ್ಯಕರ" in disease_display

        q_lower = clean_q.lower()

        # Classification via keyword matching
        chem_keywords_en = ["chemical", "pesticide", "fungicide", "spray dosage", "how much to spray", "dosage", "medicine", "insecticide", "poison"]
        chem_keywords_kn = ["ರಾಸಾಯನಿಕ", "ಕೀಟನಾಶಕ", "ಶಿಲೀಂಧ್ರನಾಶಕ", "ಔಷಧ ಪ್ರಮಾಣ", "ಪ್ರಮಾಣ ಎಷ್ಟು", "ಔಷಧಿ", "ವಿಷ", "ಸ್ಪ್ರೇ ಪ್ರಮಾಣ"]
        is_chemical = any(k in q_lower for k in (chem_keywords_kn if is_kn else chem_keywords_en))

        kvk_keywords_en = ["kvk", "expert", "officer", "extension", "university", "contact", "severe", "when to call", "emergency", "scientist", "help"]
        kvk_keywords_kn = ["ಕೆವಿಕೆ", "ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ", "ತಜ್ಞ", "ಅಧಿಕಾರಿ", "ಸಂಪರ್ಕ", "ವಿಶ್ವವಿದ್ಯಾಲಯ", "ತೀವ್ರ", "ತುರ್ತು", "ವಿಜ್ಞಾನಿ", "ಸಹಾಯ"]
        is_kvk = any(k in q_lower for k in (kvk_keywords_kn if is_kn else kvk_keywords_en))

        spread_keywords_en = ["how does it spread", "spread", "transmission", "transmit", "vector", "wind", "rain splash", "airborne", "how is it transmitted", "dispersal"]
        spread_keywords_kn = ["ಹೇಗೆ ಹರಡುತ್ತದೆ", "ಹರಡುವಿಕೆ", "ಹರಡು", "ಪ್ರಸಾರ", "ವಾಹಕ", "ಗಾಳಿ", "ಮಳೆ ಹನಿ"]
        is_spread = any(k in q_lower for k in (spread_keywords_kn if is_kn else spread_keywords_en))

        organic_keywords_en = ["organic", "biological", "natural", "neem", "bio", "trichoderma", "bacillus", "home remedy", "botanical", "eco"]
        organic_keywords_kn = ["ಸಾವಯವ", "ಜೈವಿಕ", "ನೈಸರ್ಗಿಕ", "ಬೇವಿನ ಎಣ್ಣೆ", "ಟ್ರೈಕೋಡರ್ಮಾ", "ಬ್ಯಾಸಿಲಸ್", "ಮನೆಮದ್ದು", "ಪರಿಸರ ಸ್ನೇಹಿ"]
        is_organic = any(k in q_lower for k in (organic_keywords_kn if is_kn else organic_keywords_en))

        prevent_keywords_en = ["prevent", "avoid", "future", "next season", "rotation", "seed", "runner", "resistant", "stop spreading", "prophylactic"]
        prevent_keywords_kn = ["ತಡೆಗಟ್ಟು", "ಮುನ್ನೆಚ್ಚರಿಕೆ", "ಮುಂದಿನ ಬೆಳೆ", "ಬೆಳೆ ಪರಿವರ್ತನೆ", "ಬೀಜ", "ರೋಗ ನಿರೋಧಕ", "ಹರಡದಂತೆ"]
        is_prevention = any(k in q_lower for k in (prevent_keywords_kn if is_kn else prevent_keywords_en))

        causes_keywords_en = ["cause", "why", "pathogen", "fungus", "bacteria", "virus", "occur", "origin", "source", "how does it come", "conditions", "weather", "humidity"]
        causes_keywords_kn = ["ಕಾರಣ", "ಏಕೆ", "ರೋಗಾಣು", "ಶಿಲೀಂಧ್ರ", "ಬ್ಯಾಕ್ಟೀರಿಯಾ", "ವೈರಸ್", "ಮೂಲ", "ಹೇಗೆ ಬರುತ್ತದೆ", "ಯಾಕೆ ಬಂತು", "ಪರಿಸ್ಥಿತಿ"]
        is_cause = any(k in q_lower for k in (causes_keywords_kn if is_kn else causes_keywords_en))

        symptoms_keywords_en = ["symptom", "identify", "look like", "looks like", "sign", "appearance", "recognize", "detect", "how to tell", "visual feature", "visual signs"]
        symptoms_keywords_kn = ["ಲಕ್ಷಣ", "ಗುರುತಿಸು", "ಹೇಗಿರುತ್ತದೆ", "ಗುರುತು", "ಕಾಣಿಸುತ್ತದೆ"]
        is_symptom = any(k in q_lower for k in (symptoms_keywords_kn if is_kn else symptoms_keywords_en))

        control_keywords_en = ["control", "manage", "cure", "cultural", "prun", "irrigation", "water", "drain", "spacing", "air", "mulch", "soil", "field", "treatment", "how to"]
        control_keywords_kn = ["ನಿಯಂತ್ರಿಸು", "ನಿರ್ವಹಣೆ", "ಕೃಷಿ", "ಪರಿಹಾರ", "ನೀರಾವರಿ", "ನೀರು", "ಕತ್ತರಿಸು", "ಗಾಳಿ", "ಮಲ್ಚಿಂಗ್", "ನೆಲ", "ಏನು ಮಾಡಬೇಕು", "ಹೇಗೆ"]
        is_control = any(k in q_lower for k in (control_keywords_kn if is_kn else control_keywords_en))

        # Pre-extract data lists
        raw_cultural = ensure_list(kn_info.get("cultural_management", []) if is_kn else en_info.get("cultural_management", []))
        raw_prevent = ensure_list(kn_info.get("preventative_measures", []) if is_kn else en_info.get("preventative_measures", []))
        raw_organic = ensure_list(kn_info.get("organic_biological_methods", []) if is_kn else en_info.get("organic_biological_methods", []))
        raw_symptoms = ensure_list(kn_info.get("symptoms", []) if is_kn else en_info.get("symptoms", []))
        raw_spread = ensure_list(kn_info.get("spread_and_transmission", []) if is_kn else en_info.get("spread_and_transmission", []))
        raw_causes = ensure_list(kn_info.get("causes_and_conditions", []) if is_kn else en_info.get("causes_and_conditions", []))
        pathogen = (kn_info.get("pathogen", "") if is_kn else en_info.get("pathogen", "")) or ("ರೋಗಾಣು" if is_kn else "Pathogen")
        kvk_guidance = (kn_info.get("expert_consultation_guidance", "") if is_kn else en_info.get("expert_consultation_guidance", "")) or (
            "ನಿಮ್ಮ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (ಕೆವಿಕೆ) ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ." if is_kn else "Contact your local Krishi Vigyan Kendra (KVK) or agricultural extension officer."
        )

        sections = []

        # 1. Chemical Warning / Dosage Policy
        if is_chemical:
            topic = "dosage_safety_policy"
            if is_healthy:
                if is_kn:
                    sec_safety = format_numbered_section(
                        "ಪ್ರಮುಖ ಸುರಕ್ಷತಾ ಮಾಹಿತಿ",
                        [
                            "ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ: ನಮ್ಮ ಪ್ಲಾಂಟ್-ಎಐ ವ್ಯವಸ್ಥೆಯು ಕಟ್ಟುನಿಟ್ಟಾದ ಕೃಷಿ ಸುರಕ್ಷತಾ ನೀತಿಯನ್ನು ಅನುಸರಿಸುತ್ತದೆ. ನಾವು ಯಾವುದೇ ಅನಧಿಕೃತ ರಾಸಾಯನಿಕ ಅಥವಾ ಕೀಟನಾಶಕಗಳ ಸಿಂಪಡಣೆ ಪ್ರಮಾಣವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ.",
                            f"ನಿಮ್ಮ {crop_display} ಬೆಳೆಯು ಪ್ರಸ್ತುತ ಆರೋಗ್ಯಕರವಾಗಿದೆ (ರೋಗಮುಕ್ತವಾಗಿದೆ). ಆರೋಗ್ಯಕರ ಬೆಳೆಗೆ ಯಾವುದೇ ರಾಸಾಯನಿಕ ಶಿಲೀಂಧ್ರನಾಶಕ ಅಥವಾ ಕೀಟನಾಶಕ ಸಿಂಪಡಣೆ ಅಗತ್ಯವಿಲ್ಲ.",
                            "ಸಮತೋಲಿತ ಸಾವಯವ ಪೋಷಣೆ ಮತ್ತು ಉತ್ತಮ ಕೃಷಿ ಪದ್ಧತಿಗಳನ್ನು ಮುಂದುವರಿಸಿ."
                        ]
                    )
                    sec_kvk = format_paragraph_section(
                        "ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ",
                        "ನಿಯಮಿತ ತೋಟಗಾರಿಕಾ ತಪಾಸಣೆ ಮುಂದುವರಿಸಿ; ಯಾವುದೇ ತುರ್ತು ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ ಅಗತ್ಯವಿಲ್ಲ."
                    )
                else:
                    sec_safety = format_numbered_section(
                        "Important Safety",
                        [
                            "Strict Safety Notice: PlantAI enforces a strict agronomic safety policy and does not generate unverified synthetic chemical or pesticide dosages.",
                            f"Your {crop_display} crop is currently diagnosed as healthy (pathogen-free). Healthy plants do not require chemical fungicide or bactericide sprays.",
                            "Maintain plant vigor through balanced organic nutrition and regular irrigation."
                        ]
                    )
                    sec_kvk = format_paragraph_section(
                        "Expert Guidance",
                        "Continue routine monitoring; no chemical escalation or emergency intervention is warranted."
                    )
                sections = [sec_safety, sec_kvk]
            else:
                if is_kn:
                    sec_safety = format_numbered_section(
                        "ಪ್ರಮುಖ ಸುರಕ್ಷತಾ ಮಾಹಿತಿ",
                        [
                            "ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ: ನಮ್ಮ ಪ್ಲಾಂಟ್-ಎಐ ವ್ಯವಸ್ಥೆಯು ಕಟ್ಟುನಿಟ್ಟಾದ ಕೃಷಿ ಸುರಕ್ಷತಾ ನೀತಿಯನ್ನು ಅನುಸರಿಸುತ್ತದೆ. ನಾವು ಯಾವುದೇ ಅನಧಿಕೃತ ರಾಸಾಯನಿಕ ಅಥವಾ ಕೀಟನಾಶಕಗಳ ಸಿಂಪಡಣೆ ಪ್ರಮಾಣವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ.",
                            "ಅನಧಿಕೃತ ಅಥವಾ ಅತಿಯಾದ ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ ಬೆಳೆ ಸುಡುವಿಕೆ, ಮಣ್ಣಿನ ಫಲವತ್ತತೆ ನಾಶ ಮತ್ತು ಮಿತ್ರ ಕೀಟಗಳ ಸಾವಿಗೆ ಕಾರಣವಾಗುತ್ತದೆ."
                        ]
                    )
                    bio_pts = deduplicate_recommendations(raw_organic)[:2]
                    sec_org = format_numbered_section("ಸಾವಯವ ಮತ್ತು ಜೈವಿಕ ಕ್ರಮಗಳು", bio_pts) if bio_pts else ""
                    sec_kvk = format_paragraph_section(
                        "ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ",
                        f"ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ ಅಗತ್ಯವಿದ್ದರೆ ನಿಮ್ಮ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಥವಾ ಪ್ರಮಾಣೀಕೃತ ಕೃಷಿ ಅಧಿಕಾರಿಯ ಅನುಮೋದಿತ ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಿರಿ. {kvk_guidance}"
                    )
                else:
                    sec_safety = format_numbered_section(
                        "Important Safety",
                        [
                            "Strict Safety Notice: PlantAI enforces a strict agronomic safety policy and does not generate unverified synthetic chemical or pesticide dosages.",
                            "Unregulated synthetic chemical applications risk severe phytotoxicity, beneficial pollinator mortality, and pathogen resistance."
                        ]
                    )
                    bio_pts = deduplicate_recommendations(raw_organic)[:2]
                    sec_org = format_numbered_section("Organic / Biological Methods", bio_pts) if bio_pts else ""
                    sec_kvk = format_paragraph_section(
                        "Expert Guidance",
                        f"If commercial chemical intervention is necessary, consult your local Krishi Vigyan Kendra (KVK) or State Agricultural Extension Officer for officially regulated spray schedules. {kvk_guidance}"
                    )
                sections = [s for s in [sec_safety, sec_org, sec_kvk] if s]

        # 2. Expert Guidance / KVK
        elif is_kvk:
            topic = "kvk_expert_guidance"
            if is_healthy:
                if is_kn:
                    sec_kvk = format_numbered_section(
                        "ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ",
                        [
                            f"{kvk_guidance}",
                            f"ನಿಮ್ಮ {crop_display} ಬೆಳೆಯು ಆರೋಗ್ಯಕರವಾಗಿದ್ದು ತುರ್ತು ಪರಿಹಾರ ಕ್ರಮಗಳ ಅಗತ್ಯವಿಲ್ಲ.",
                            "ನಿಯಮಿತ ತೋಟಗಾರಿಕಾ ತಪಾಸಣೆ ಮುಂದುವರಿಸಿ."
                        ]
                    )
                else:
                    sec_kvk = format_numbered_section(
                        "Expert Guidance",
                        [
                            f"{kvk_guidance}",
                            f"Your {crop_display} crop is currently healthy. Routine seasonal extension monitoring is sufficient.",
                            "No emergency escalation or remedial spraying is required."
                        ]
                    )
                sections = [sec_kvk]
            else:
                if is_kn:
                    sec_kvk = format_numbered_section(
                        "ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ",
                        [
                            f"ರೋಗ ಲಕ್ಷಣಗಳ ಮಿತಿ: {kvk_guidance}",
                            "ಮಾದರಿ ಸಂಗ್ರಹಣೆ: ರೋಗಪೀಡಿತ ತಾಜಾ ಎಲೆಗಳನ್ನು ಸ್ವಚ್ಛವಾದ ಪ್ಲಾಸ್ಟಿಕ್ ಚೀಲದಲ್ಲಿ ಮುಚ್ಚಿ ಸಂಗ್ರಹಿಸಿ.",
                            "ತಜ್ಞರ ಭೇಟಿ: ರೋಗ ಲಕ್ಷಣಗಳು ಹೊಲದಾದ್ಯಂತ ಶೀಘ್ರವಾಗಿ ಹರಡುತ್ತಿದ್ದರೆ ತಕ್ಷಣವೇ ನಿಮ್ಮ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಥವಾ ತಾಲೂಕು ಕೃಷಿ ಅಧಿಕಾರಿಗೆ ಭೇಟಿ ನೀಡಿ ನಿಖರ ಪರಿಹಾರ ಪಡೆದುಕೊಳ್ಳಿ."
                        ]
                    )
                    sec_safety = format_paragraph_section(
                        "ಪ್ರಮುಖ ಸುರಕ್ಷತಾ ಮಾಹಿತಿ",
                        "ತಜ್ಞರ ನಿಖರ ರೋಗ ದೃಢೀಕರಣವಿಲ್ಲದೆ ಹೊಲಕ್ಕೆ ಯಾವುದೇ ಅನಧಿಕೃತ ರಾಸಾಯನಿಕಗಳನ್ನು ಸಿಂಪಡಿಸಬೇಡಿ."
                    )
                else:
                    sec_kvk = format_numbered_section(
                        "Expert Guidance",
                        [
                            f"Threshold Advisory: {kvk_guidance}",
                            "Sample Submission: Collect fresh representative leaves with clear lesion borders and seal in a clean plastic bag.",
                            "Extension Visit: Bring sealed samples to your local Krishi Vigyan Kendra (KVK) or State Agricultural Extension Office for professional microscopic verification if symptoms progress rapidly past the lower canopy."
                        ]
                    )
                    sec_safety = format_paragraph_section(
                        "Important Safety",
                        "Strict agronomic policy: Do not apply unverified synthetic chemical cocktails without university or extension validation."
                    )
                sections = [sec_kvk, sec_safety]

        # 3. Causes & Pathogen
        elif is_cause:
            topic = "causes_and_pathogen"
            if is_healthy:
                if is_kn:
                    sec_cause = format_paragraph_section(
                        "ರೋಗದ ಕಾರಣ ಮತ್ತು ರೋಗಾಣು",
                        f"ನಿಮ್ಮ {crop_display} ಬೆಳೆಯು ಯಾವುದೇ ರೋಗಕಾರಕಗಳಿಲ್ಲದೆ ಉತ್ತಮ ಆರೋಗ್ಯಕರ ಸ್ಥಿತಿಯಲ್ಲಿದೆ."
                    )
                    sec_mgmt = format_numbered_section(
                        f"ನಿರ್ವಹಣೆ ({crop_display} - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)",
                        [
                            "ಸಮತೋಲಿತ ನೀರು ಮತ್ತು ಪೋಷಕಾಂಶಗಳ ನಿರ್ವಹಣೆಯನ್ನು ಮುಂದುವರಿಸಿ.",
                            "ಸಾಕಷ್ಟು ಸೂರ್ಯನ ಬೆಳಕು ಮತ್ತು ಗಾಳಿಯಾಡುವಿಕೆಯನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ."
                        ]
                    )
                else:
                    sec_cause = format_paragraph_section(
                        "Causes & Pathogen",
                        f"Your {crop_display} crop is in a healthy, pathogen-free condition with no active disease agents detected."
                    )
                    sec_mgmt = format_numbered_section(
                        f"Management ({crop_display})",
                        [
                            "Maintain steady root hydration and balanced nitrogen nutrition.",
                            "Preserve adequate spacing for optimal sunlight penetration."
                        ]
                    )
                sections = [sec_cause, sec_mgmt]
            else:
                if is_kn:
                    cause_pts = [f"ಮುಖ್ಯ ಕಾರಣ ಮತ್ತು ರೋಗಾಣು: {pathogen}"]
                    dedup_causes = deduplicate_recommendations(raw_causes)
                    for c in dedup_causes[:2]:
                        cause_pts.append(f"ಅನುಕೂಲಕರ ಪರಿಸ್ಥಿತಿ: {c}")
                    sec_cause = format_numbered_section("ರೋಗದ ಕಾರಣ ಮತ್ತು ರೋಗಾಣು", cause_pts)
                    spread_pts = deduplicate_recommendations(raw_spread, seen_corpus=cause_pts)[:2]
                    sec_spread = format_numbered_section("ರೋಗ ಹರಡುವಿಕೆ ವಿಧಾನಗಳು", spread_pts) if spread_pts else ""
                    sec_kvk = format_paragraph_section(
                        "ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ",
                        f"ರೋಗಾಣು ಗುರುತಿಸುವಿಕೆ ಅಥವಾ ತೀವ್ರತೆಯ ಬಗ್ಗೆ ಅನುಮಾನವಿದ್ದರೆ ನಿಮ್ಮ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಸಂಪರ್ಕಿಸಿ."
                    )
                else:
                    cause_pts = [f"Causal Pathogen: {pathogen}."]
                    dedup_causes = deduplicate_recommendations(raw_causes)
                    for c in dedup_causes[:2]:
                        cause_pts.append(f"Favorable Conditions: {c}")
                    sec_cause = format_numbered_section("Causes & Pathogen", cause_pts)
                    spread_pts = deduplicate_recommendations(raw_spread, seen_corpus=cause_pts)[:2]
                    sec_spread = format_numbered_section("Spread & Transmission", spread_pts) if spread_pts else ""
                    sec_kvk = format_paragraph_section(
                        "Expert Guidance",
                        "If pathogen symptoms are ambiguous, consult your local Krishi Vigyan Kendra (KVK) for laboratory microscopic diagnosis."
                    )
                sections = [s for s in [sec_cause, sec_spread, sec_kvk] if s]

        # 4. Spread & Transmission
        elif is_spread:
            topic = "spread_and_transmission"
            if is_healthy:
                if is_kn:
                    sec_spread = format_paragraph_section(
                        "ರೋಗ ಹರಡುವಿಕೆ ವಿಧಾನಗಳು",
                        f"ನಿಮ್ಮ {crop_display} ಬೆಳೆಯು ಸಂಪೂರ್ಣ ಆರೋಗ್ಯಕರವಾಗಿದ್ದು ಯಾವುದೇ ಸಕ್ರಿಯ ರೋಗಾಣು ಹರಡುವಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ."
                    )
                    sec_mgmt = format_numbered_section(
                        f"ನಿರ್ವಹಣೆ ({crop_display} - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)",
                        [
                            "ನೆರೆಹೊರೆಯ ತೋಟಗಳಿಂದ ರೋಗಾಣುಗಳು ಹರಡದಂತೆ ಹೊಲದ ಸುತ್ತಲಿನ ಕಳೆಗಳನ್ನು ನಿಯಂತ್ರಿಸಿ.",
                            "ಗಿಡಗಳ ನಡುವೆ ಉತ್ತಮ ಗಾಳಿಯಾಡುವಿಕೆ ಮತ್ತು ನೈರ್ಮಲ್ಯವನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ."
                        ]
                    )
                else:
                    sec_spread = format_paragraph_section(
                        "Spread & Transmission",
                        f"Your {crop_display} crop is currently healthy with no active pathogen transmission occurring."
                    )
                    sec_mgmt = format_numbered_section(
                        f"Management ({crop_display})",
                        [
                            "Maintain weed-free field borders to prevent pest and pathogen movement from adjacent plots.",
                            "Ensure good canopy aeration to keep leaves dry."
                        ]
                    )
                sections = [sec_spread, sec_mgmt]
            else:
                if is_kn:
                    spread_pts = deduplicate_recommendations(raw_spread)[:3]
                    sec_spread = format_numbered_section("ರೋಗ ಹರಡುವಿಕೆ ವಿಧಾನಗಳು", spread_pts)
                    mgmt_pts = deduplicate_recommendations(raw_cultural, seen_corpus=spread_pts)[:2]
                    sec_mgmt = format_numbered_section(f"ನಿರ್ವಹಣೆ ({crop_display} - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)", mgmt_pts) if mgmt_pts else ""
                    sec_kvk = format_paragraph_section("ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", f"{kvk_guidance}")
                else:
                    spread_pts = deduplicate_recommendations(raw_spread)[:3]
                    sec_spread = format_numbered_section("Spread & Transmission", spread_pts)
                    mgmt_pts = deduplicate_recommendations(raw_cultural, seen_corpus=spread_pts)[:2]
                    sec_mgmt = format_numbered_section(f"Management ({crop_display})", mgmt_pts) if mgmt_pts else ""
                    sec_kvk = format_paragraph_section("Expert Guidance", f"{kvk_guidance}")
            sections = [s for s in [sec_spread, sec_mgmt, sec_kvk] if s]

        # 5. Organic & Biological Methods
        elif is_organic:
            topic = "organic_biological_methods"
            if is_healthy:
                if is_kn:
                    sec_org = format_numbered_section(
                        "ಸಾವಯವ ಮತ್ತು ಜೈವಿಕ ಕ್ರಮಗಳು",
                        deduplicate_recommendations(raw_organic)[:3] or [
                            "ಸಮೃದ್ಧ ಎರೆಹುಳು ಗೊಬ್ಬರ ಅಥವಾ ಕಾಂಪೋಸ್ಟ್ ಬಳಸಿ ಮಣ್ಣಿನ ಫಲವತ್ತತೆಯನ್ನು ಹೆಚ್ಚಿಸಿ.",
                            "ಬೇರುಗಳಿಗೆ ಟ್ರೈಕೋಡರ್ಮಾ ಜೈವಿಕ ಗೊಬ್ಬರ ನೀಡಿ ರೋಗನಿರೋಧಕ ಶಕ್ತಿಯನ್ನು ಬಲಪಡಿಸಿ."
                        ]
                    )
                    sec_kvk = format_paragraph_section("ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", "ಸಾವಯವ ಪದ್ಧತಿಗಳನ್ನು ಮುಂದುವರಿಸಿ; ಯಾವುದೇ ರೋಗ ನಿಯಂತ್ರಣದ ಅಗತ್ಯವಿಲ್ಲ.")
                else:
                    sec_org = format_numbered_section(
                        "Organic / Biological Methods",
                        deduplicate_recommendations(raw_organic)[:3] or [
                            "Apply well-rotted vermicompost to bolster beneficial soil microbiome diversity.",
                            "Inoculate root zones with Trichoderma formulations to enhance natural plant vigor."
                        ]
                    )
                    sec_kvk = format_paragraph_section("Expert Guidance", "Continue organic nutrition management; no curative spraying is needed.")
                sections = [sec_org, sec_kvk]
            else:
                if is_kn:
                    org_pts = deduplicate_recommendations(raw_organic)[:3]
                    sec_org = format_numbered_section("ಸಾವಯವ ಮತ್ತು ಜೈವಿಕ ಕ್ರಮಗಳು", org_pts)
                    mgmt_pts = deduplicate_recommendations(raw_cultural, seen_corpus=org_pts)[:2]
                    sec_mgmt = format_numbered_section(f"ನಿರ್ವಹಣೆ ({crop_display} - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)", mgmt_pts) if mgmt_pts else ""
                    sec_kvk = format_paragraph_section("ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", f"{kvk_guidance}")
                else:
                    org_pts = deduplicate_recommendations(raw_organic)[:3]
                    sec_org = format_numbered_section("Organic / Biological Methods", org_pts)
                    mgmt_pts = deduplicate_recommendations(raw_cultural, seen_corpus=org_pts)[:2]
                    sec_mgmt = format_numbered_section(f"Management ({crop_display})", mgmt_pts) if mgmt_pts else ""
                    sec_kvk = format_paragraph_section("Expert Guidance", f"{kvk_guidance}")
            sections = [s for s in [sec_org, sec_mgmt, sec_kvk] if s]

        # 6. Prevention & Crop Rotation
        elif is_prevention:
            topic = "prevention"
            if is_healthy:
                if is_kn:
                    sec_prev = format_numbered_section(
                        f"ತಡೆಗಟ್ಟುವಿಕೆ ({crop_display})",
                        deduplicate_recommendations(raw_prevent)[:3] or [
                            "ಪ್ರಮಾಣೀಕೃತ ರೋಗಮುಕ್ತ ಬೀಜಗಳು ಅಥವಾ ಸಸಿಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ.",
                            "ಹೊಲವನ್ನು ಕಳೆಮುಕ್ತವಾಗಿರಿಸಿ ನೈರ್ಮಲ್ಯ ಕಾಪಾಡಿಕೊಳ್ಳಿ."
                        ]
                    )
                    sec_kvk = format_paragraph_section("ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", "ನಿಯಮಿತ ತೋಟಗಾರಿಕಾ ತಪಾಸಣೆ ಮುಂದುವರಿಸಿ.")
                else:
                    sec_prev = format_numbered_section(
                        f"Prevention ({crop_display})",
                        deduplicate_recommendations(raw_prevent)[:3] or [
                            "Use certified pathogen-free seeds and vigorous healthy transplants.",
                            "Maintain strict field border hygiene and sanitation."
                        ]
                    )
                    sec_kvk = format_paragraph_section("Expert Guidance", "Continue routine scout inspections.")
                sections = [sec_prev, sec_kvk]
            else:
                if is_kn:
                    prev_pts = deduplicate_recommendations(raw_prevent)[:3]
                    sec_prev = format_numbered_section(f"ತಡೆಗಟ್ಟುವಿಕೆ ({crop_display})", prev_pts)
                    mgmt_pts = deduplicate_recommendations(raw_cultural, seen_corpus=prev_pts)[:2]
                    sec_mgmt = format_numbered_section(f"ನಿರ್ವಹಣೆ ({crop_display} - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)", mgmt_pts) if mgmt_pts else ""
                    sec_kvk = format_paragraph_section("ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", f"{kvk_guidance}")
                else:
                    prev_pts = deduplicate_recommendations(raw_prevent)[:3]
                    sec_prev = format_numbered_section(f"Prevention ({crop_display})", prev_pts)
                    mgmt_pts = deduplicate_recommendations(raw_cultural, seen_corpus=prev_pts)[:2]
                    sec_mgmt = format_numbered_section(f"Management ({crop_display})", mgmt_pts) if mgmt_pts else ""
                    sec_kvk = format_paragraph_section("Expert Guidance", f"{kvk_guidance}")
                sections = [s for s in [sec_prev, sec_mgmt, sec_kvk] if s]

        # 7. Symptoms & Identification
        elif is_symptom:
            topic = "symptoms"
            if is_healthy:
                if is_kn:
                    sec_sym = format_numbered_section(
                        f"ರೋಗ ಲಕ್ಷಣಗಳು ({crop_display})",
                        deduplicate_recommendations(raw_symptoms)[:3] or [
                            "ಎಲೆಗಳು ಹಸಿರಾಗಿದ್ದು ಯಾವುದೇ ಹಳದಿ ಅಥವಾ ಕಪ್ಪು ಚುಕ್ಕೆಗಳಿಲ್ಲ.",
                            "ಸಸ್ಯದ ಬೆಳವಣಿಗೆ ಸಹಜ ಹಾಗೂ ಸಮೃದ್ಧವಾಗಿದೆ."
                        ]
                    )
                    sec_kvk = format_paragraph_section("ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", "ಬೆಳೆಯು ರೋಗಮುಕ್ತವಾಗಿದೆ; ನಿಯಮಿತ ನಿಗಾ ವಹಿಸಿ.")
                else:
                    sec_sym = format_numbered_section(
                        f"Symptoms ({crop_display})",
                        deduplicate_recommendations(raw_symptoms)[:3] or [
                            "Foliage displays deep healthy green coloration with no chlorosis or necrosis.",
                            "Vigorous stem and leaf architecture with zero visible lesions."
                        ]
                    )
                    sec_kvk = format_paragraph_section("Expert Guidance", "Plants display healthy vigor; continue routine monitoring.")
                sections = [sec_sym, sec_kvk]
            else:
                if is_kn:
                    sym_pts = deduplicate_recommendations(raw_symptoms)[:4]
                    sec_sym = format_numbered_section(f"ರೋಗ ಲಕ್ಷಣಗಳು ({crop_display})", sym_pts)
                    sec_kvk = format_paragraph_section(
                        "ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ",
                        f"ಎಲೆಗಳ ಕೆಳಭಾಗವನ್ನು ನಿಯಮಿತವಾಗಿ ಪರೀಕ್ಷಿಸಿ. ರೋಗ ಲಕ್ಷಣಗಳು ಹೆಚ್ಚಾದರೆ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಸಂಪರ್ಕಿಸಿ. {kvk_guidance}"
                    )
                else:
                    sym_pts = deduplicate_recommendations(raw_symptoms)[:4]
                    sec_sym = format_numbered_section(f"Symptoms ({crop_display})", sym_pts)
                    sec_kvk = format_paragraph_section(
                        "Expert Guidance",
                        f"Inspect the underside of leaves and lower canopy regularly. If symptoms progress upward, contact your local Krishi Vigyan Kendra (KVK). {kvk_guidance}"
                    )
                sections = [sec_sym, sec_kvk]

        # 8. Cultural Management / How to Control
        elif is_control:
            topic = "cultural_management"
            if is_healthy:
                if is_kn:
                    sec_mgmt = format_numbered_section(
                        f"ನಿರ್ವಹಣೆ ({crop_display} - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)",
                        deduplicate_recommendations(raw_cultural)[:3] or [
                            "ಸಮತೋಲಿತ ನೀರಾವರಿ ಒದಗಿಸಿ ಮತ್ತು ಹೆಚ್ಚುವರಿ ನೀರನ್ನು ಬಸಿದು ಹೋಗಲು ಬಿಡಿ.",
                            "ಹೊಲವನ್ನು ಕಳೆಮುಕ್ತವಾಗಿರಿಸಿ ಸಸ್ಯಗಳಿಗೆ ಉತ್ತಮ ಗಾಳಿಯಾಡುವಂತೆ ಮಾಡಿ."
                        ]
                    )
                    sec_prev = format_numbered_section(
                        "ತಡೆಗಟ್ಟುವಿಕೆ",
                        deduplicate_recommendations(raw_prevent, seen_corpus=raw_cultural)[:2] or [
                            "ಪ್ರಮಾಣೀಕೃತ ರೋಗಮುಕ್ತ ಬೀಜಗಳನ್ನು ಬಳಸಿ."
                        ]
                    )
                    sec_kvk = format_paragraph_section("ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", "ಬೆಳೆಯು ಆರೋಗ್ಯಕರವಾಗಿದೆ; ಯಾವುದೇ ರೋಗ ನಿಯಂತ್ರಣ ಅಥವಾ ನಿರ್ಮೂಲನೆಯ ಅಗತ್ಯವಿಲ್ಲ, ಸಮತೋಲಿತ ನೀರಾವರಿ ಮತ್ತು ನೈರ್ಮಲ್ಯ ಮುಂದುವರಿಸಿ.")
                else:
                    sec_mgmt = format_numbered_section(
                        f"Management ({crop_display})",
                        deduplicate_recommendations(raw_cultural)[:3] or [
                            "Provide consistent soil moisture and avoid water stagnation.",
                            "Keep fields weed-free and aerated."
                        ]
                    )
                    sec_prev = format_numbered_section(
                        "Prevention",
                        deduplicate_recommendations(raw_prevent, seen_corpus=raw_cultural)[:2] or [
                            "Select certified disease-free seed stock."
                        ]
                    )
                    sec_kvk = format_paragraph_section("Expert Guidance", "Your crop is healthy. No disease eradication is required; continue steady irrigation, aeration, and weed control.")
                sections = [sec_mgmt, sec_prev, sec_kvk]
            else:
                if is_kn:
                    mgmt_pts = deduplicate_recommendations(raw_cultural)[:3]
                    sec_mgmt = format_numbered_section(f"ನಿರ್ವಹಣೆ ({crop_display} - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)", mgmt_pts)
                    prev_pts = deduplicate_recommendations(raw_prevent, seen_corpus=mgmt_pts)[:2]
                    sec_prev = format_numbered_section("ತಡೆಗಟ್ಟುವಿಕೆ", prev_pts) if prev_pts else ""
                    sec_kvk = format_paragraph_section("ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", f"{kvk_guidance}")
                else:
                    mgmt_pts = deduplicate_recommendations(raw_cultural)[:3]
                    sec_mgmt = format_numbered_section(f"Management ({crop_display})", mgmt_pts)
                    prev_pts = deduplicate_recommendations(raw_prevent, seen_corpus=mgmt_pts)[:2]
                    sec_prev = format_numbered_section("Prevention", prev_pts) if prev_pts else ""
                    sec_kvk = format_paragraph_section("Expert Guidance", f"{kvk_guidance}")
                sections = [s for s in [sec_mgmt, sec_prev, sec_kvk] if s]

        # 9. General Overview / Other Questions
        else:
            topic = "general_overview"
            if is_healthy:
                if is_kn:
                    sec_mgmt = format_numbered_section(
                        f"ನಿರ್ವಹಣೆ ({crop_display} - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)",
                        deduplicate_recommendations(raw_cultural)[:2]
                    )
                    sec_kvk = format_paragraph_section(
                        "ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ",
                        f"ನಿಮ್ಮ {crop_display} ಬೆಳೆಯು {conf_str} ವಿಶ್ವಾಸಾರ್ಹತೆಯೊಂದಿಗೆ ಆರೋಗ್ಯಕರವೆಂದು ದೃಢಪಟ್ಟಿದೆ. ನಿಯಮಿತ ತಪಾಸಣೆ ಮುಂದುವರಿಸಿ."
                    )
                else:
                    sec_mgmt = format_numbered_section(
                        f"Management ({crop_display})",
                        deduplicate_recommendations(raw_cultural)[:2]
                    )
                    sec_kvk = format_paragraph_section(
                        "Expert Guidance",
                        f"Your {crop_display} is diagnosed as healthy at {conf_str} confidence. Continue standard crop care."
                    )
                sections = [sec_mgmt, sec_kvk]
            else:
                if is_kn:
                    mgmt_pts = deduplicate_recommendations(raw_cultural)[:2]
                    sec_mgmt = format_numbered_section(f"ನಿರ್ವಹಣೆ ({crop_display} - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)", mgmt_pts)
                    org_pts = deduplicate_recommendations(raw_organic, seen_corpus=mgmt_pts)[:2]
                    sec_org = format_numbered_section("ಸಾವಯವ ಮತ್ತು ಜೈವಿಕ ಕ್ರಮಗಳು", org_pts) if org_pts else ""
                    sec_kvk = format_paragraph_section("ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ", f"{kvk_guidance}")
                else:
                    mgmt_pts = deduplicate_recommendations(raw_cultural)[:2]
                    sec_mgmt = format_numbered_section(f"Management ({crop_display})", mgmt_pts)
                    org_pts = deduplicate_recommendations(raw_organic, seen_corpus=mgmt_pts)[:2]
                    sec_org = format_numbered_section("Organic / Biological Methods", org_pts) if org_pts else ""
                    sec_kvk = format_paragraph_section("Expert Guidance", f"{kvk_guidance}")
                sections = [s for s in [sec_mgmt, sec_org, sec_kvk] if s]

        answer = "\n\n".join(sections)
        safety_text = KANNADA_SAFETY_NOTICE if is_kn else "Strict agronomic policy: This system does not generate unsupported chemical or pesticide dosages. Always follow university guidelines."

        return {
            "question": clean_q,
            "answer": answer,
            "crop": crop_display,
            "disease": disease_display,
            "topic": topic,
            "language": target_lang,
            "safety_notice": safety_text
        }
