"""
Agronomic Topic Relevance Validator for PlantAI Advisory Q&A.

Runs BEFORE calling AdvisoryAgent.answer_farmer_question() on typed and voice-transcribed
questions in English ('en') and Kannada ('kn').

Handles:
1. Pure agricultural questions (diseases, symptoms, prevention, causes, organic remedies,
   soil health, nutrition, irrigation, monitoring, supported crops, and contextual follow-ups).
2. Unrelated questions (politics/general trivia, programming/coding, jokes/entertainment,
   recipes/math/medical/photo-editing/industrial plants) with polite category-appropriate rejections.
3. Mixed questions containing both agricultural and unrelated clauses (extracts only the
   agricultural part for AdvisoryAgent while ignoring the unrelated clause).
4. Unclear/ambiguous inputs (asks the user to clarify cleanly).
5. Deceptive keyword traps ("Write a Python program to print plant names", "crop a photo",
   "nuclear power plant", "turn over a new leaf").
"""

from dataclasses import dataclass
import re
from typing import List, Optional


EN_REJECTION_DEFAULT = (
    "I'm PlantAI, your agricultural assistant. "
    "Please ask questions related to crops, plant diseases or farming."
)
EN_REJECTION_TRIVIA = (
    "I'm PlantAI, your agricultural assistant. I can help with plant diseases, "
    "crop health, disease prevention and agricultural guidance. "
    "Please ask me an agriculture-related question."
)
EN_REJECTION_PROGRAMMING = (
    "I can help with agricultural and plant-related questions, "
    "but programming assistance is outside my scope. "
    "Please ask me a question related to crops, plant diseases, soil health, or farming."
)
EN_REJECTION_JOKE = (
    "I'm designed to help farmers with crop health and agricultural guidance. "
    "Please ask me an agriculture-related question."
)
KN_REJECTION_DEFAULT = (
    "ನಾನು PlantAI ಕೃಷಿ ಸಹಾಯಕ. ದಯವಿಟ್ಟು ಬೆಳೆಗಳು, ಸಸ್ಯ ರೋಗಗಳು ಅಥವಾ ಕೃಷಿಗೆ ಸಂಬಂಧಿಸಿದ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ."
)

EN_CLARIFICATION_PROMPT = (
    "Your question is a bit unclear. Please clarify what agricultural help you need — "
    "for example, a specific crop name, leaf symptoms (like spots or yellowing), "
    "disease control, soil health, irrigation, or organic remedies."
)
EN_CLARIFICATION_NO_CONTEXT = (
    "I'd be happy to help with your crop or disease question, but I need a bit more detail. "
    "Please mention the crop name (such as tomato, potato, or rice) or specify the symptom, "
    "soil, or irrigation issue you want advice on."
)
KN_CLARIFICATION_PROMPT = (
    "ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಮಗೆ ಯಾವ ಕೃಷಿ ವಿಷಯದಲ್ಲಿ ಸಹಾಯ ಬೇಕು ಎಂಬುದನ್ನು ಸ್ಪಷ್ಟಪಡಿಸಿ — "
    "ಉದಾಹರಣೆಗೆ ಬೆಳೆಯ ಹೆಸರು, ಎಲೆ ರೋಗ ಲಕ್ಷಣಗಳು, ರೋಗ ನಿಯಂತ್ರಣ, ಮಣ್ಣಿನ ಆರೋಗ್ಯ, ನೀರಾವರಿ ಅಥವಾ ಸಾವಯವ ಪರಿಹಾರಗಳು."
)


# Strong out-of-scope patterns (programming, trivia/politics, jokes/media, non-farm traps)
_PROGRAMMING_RE = re.compile(
    r"\b(?:python|java|javascript|typescript|c\+\+|csharp|golang|rust|ruby|php|sql|html|css|"
    r"react|angular|vue|node\.?js|fastapi|django|flask|program|programming|coding|"
    r"source\s+code|write\s+(?:a\s+)?(?:code|script|function|class|app)|algorithm|leetcode|"
    r"regex|compiler|debug|git|docker|kubernetes|database\s+query|software)\b|"
    r"(?:ಪ್ರೋಗ್ರಾಮ್|ಕೋಡ್|ಪೈಥಾನ್|ಜಾವಾ|ಸಾಫ್ಟ್‌ವೇರ್|ಆಲ್ಗಾರಿದಮ್)",
    re.IGNORECASE,
)

_JOKE_ENTERTAINMENT_RE = re.compile(
    r"\b(?:tell\s+(?:me\s+)?a\s+joke|joke|jokes|funny|meme|riddle|poem|story|sing\s+a\s+song|"
    r"lyrics|movie|cricket|football|ipl|world\s+cup|actor|actress|netflix|video\s+game|chess)\b|"
    r"(?:ಜೋಕ್|ಹಾಸ್ಯ|ತಮಾಷೆ|ಕಥೆ|ಹಾಡು|ಸಿನಿಮಾ|ಕ್ರಿಕೆಟ್|ಕವಿತೆ)",
    re.IGNORECASE,
)

_TRIVIA_POLITICS_RE = re.compile(
    r"\b(?:prime\s+minister|president\s+of|chief\s+minister|politician|election|"
    r"capital\s+of|population\s+of|gdp|world\s+war|moon\s+landing|president|"
    r"stock\s+market|bitcoin|crypto|cryptocurrency|share\s+price|passport|visa|"
    r"who\s+is\s+the\s+pm|who\s+is\s+prime\s+minister|who\s+won|celebrity|cinema|box\s+office)\b|"
    r"(?:ಪ್ರಧಾನ\s*ಮಂತ್ರಿ|ಪ್ರಧಾನಿ|ಮುಖ್ಯ\s*ಮಂತ್ರಿ|ರಾಷ್ಟ್ರಪತಿ|ರಾಜಧಾನಿ|ಚುನಾವಣೆ|ಶೇರು\s*ಮಾರುಕಟ್ಟೆ|ಬಿಟ್‌ಕಾಯಿನ್|ಯಾರು\s+ಗೆದ್ದರು|ಕಂಪ್ಯೂಟರ್)",
    re.IGNORECASE,
)

_OTHER_UNRELATED_RE = re.compile(
    r"\b(?:photoshop|crop\s+(?:the\s+|a\s+|an\s+|my\s+)?(?:photo|image|picture|pic|video)|"
    r"(?:photo|image|picture|pic)\s+crop|resize\s+(?:photo|image)|"
    r"power\s+plant|nuclear\s+plant|manufacturing\s+plant|assembly\s+plant|industrial\s+plant|"
    r"turn\s+over\s+a\s+new\s+leaf|leaf\s+spring|maple\s+leaf\s+flag|"
    r"car\s+engine|laptop|iphone|mobile\s+phone\s+price|math\s+problem|solve\s+\d|calculate|"
    r"homework|write\s+(?:an\s+)?essay|resume|cover\s+letter|interview\s+question|"
    r"biryani|pizza|recipe|cooking|headache|fever|hospital|tablet\s+for\s+fever|astrology|horoscope)\b|"
    r"(?:ಫೋಟೋ\s*ಕ್ರಾಪ್|ಲ್ಯಾಪ್‌ಟಾಪ್|ಮೊಬೈಲ್\s+ಬೆಲೆ|ಗಣಿತ|ರೆಸಿಪಿ|ಅಡುಗೆ|ಜ್ವರ|ತಲೆನೋವು|ಆಸ್ಪತ್ರೆ|ಜಾತಕ)",
    re.IGNORECASE,
)

# Clear agronomic intent keywords (deliberately NOT relying on bare 'plant'/'leaf'/'crop' alone)
_AGRONOMIC_INTENT_RE = re.compile(
    r"\b(?:disease|diseases|blight|early\s+blight|late\s+blight|scab|black\s+rot|rot|"
    r"rust|powdery\s+mildew|mildew|mold|leaf\s+spot|septoria|target\s+spot|scorch|"
    r"esca|greening|huanglongbing|haunglongbing|curl\s+virus|mosaic|spider\s+mite|mites|"
    r"aphid|whitefly|thrips|fungus|fungal|bacteria|bacterial|virus|viral|pathogen|infection|"
    r"infected|lesion|lesions|chlorosis|necrosis|yellowing|yellow\s+leaves|leaf\s+yellowing|"
    r"wilting|wilt|spots|spotting|defoliation|spore|spores|"
    r"tomato|tomatoes|potato|potatoes|corn|maize|apple|grape|grapes|pepper|capsicum|chilli|chili|"
    r"peach|strawberry|cherry|blueberry|raspberry|squash|soybean|orange|citrus|"
    r"rice|paddy|wheat|cotton|sugarcane|banana|mango|onion|brinjal|okra|millet|ragi|groundnut|"
    r"agriculture|agricultural|farming|farmer|farmland|farm|field|greenhouse|orchard|vineyard|"
    r"horticulture|agronomy|agronomic|seed|seeds|seedling|sapling|transplant|transplanting|"
    r"prune|pruning|mulch|mulching|compost|vermicompost|manure|fertilizer|fertiliser|"
    r"nutrient|nutrients|nutrition|nitrogen|phosphorus|potassium|npk|soil|soil\s+health|soil\s+ph|"
    r"drainage|waterlogging|irrigation|drip|sprinkler|watering|water\s+my\s+crop|moisture|"
    r"organic|biological|biopesticide|biofungicide|neem|trichoderma|bacillus|"
    r"pesticide|fungicide|bactericide|insecticide|spray|dosage|harvest|yield|"
    r"crop\s+rotation|rotation|spacing|aeration|weed|weeding|weeds|kvk|krishi\s+vigyan|"
    r"monitor\s+(?:my\s+)?crop|monitor\s+crops|scouting|scout|foliar|foliage|canopy|"
    r"plantvillage|symptom|symptoms|prevention|prevent|cure|remedy|remedies|treatment|"
    r"control|spread|transmission|causes)\b|"
    r"(?:ರೋಗ|ಅಂಗಮಾರಿ|ಕಳೆ|ಚುಕ್ಕೆ|ಬೂದಿ|ತುಕ್ಕು|ಕೊಳೆ|ಕಜ್ಜಿ|ವೈರಸ್|ಶಿಲೀಂಧ್ರ|ಬ್ಯಾಕ್ಟೀರಿಯಾ|ರೋಗಾಣು|"
    r"ಕೀಟ|ನುಸಿ|ಲಕ್ಷಣ|ಹಳದಿ|ಸುರುಳಿ|ಒಣಗುತ್ತ|ಟೊಮೇಟೊ|ಟೊಮೆಟೊ|ಆಲೂಗಡ್ಡೆ|ಮೆಕ್ಕೆಜೋಳ|ಸೇಬು|ದ್ರಾಕ್ಷಿ|"
    r"ಮೆಣಸಿನಕಾಯಿ|ಪೀಚ್|ಸ್ಟ್ರಾಬೆರಿ|ಚೆರ್ರಿ|ಕುಂಬಳಕಾಯಿ|ಸೋಯಾಬೀನ್|ಕಿತ್ತಳೆ|ಭತ್ತ|ರಾಗಿ|ಹತ್ತಿ|ಬಾಳೆ|ಮಾವು|"
    r"ಅಡಿಕೆ|ತೆಂಗು|ಕಬ್ಬು|ಕೃಷಿ|ರೈತ|ಹೊಲ|ತೋಟ|ಗದ್ದೆ|ಸಸಿ|ಬೀಜ|ಮಣ್ಣು|ಮಣ್ಣಿನ|ಫಲವತ್ತತೆ|ಗೊಬ್ಬರ|"
    r"ಕಾಂಪೋಸ್ಟ್|ಎರೆಹುಳು|ಪೋಷಕಾಂಶ|ನೀರಾವರಿ|ನೀರು|ತೇವಾಂಶ|ನಿಯಂತ್ರ|ತಡೆಗಟ್ಟ|ಮುನ್ನೆಚ್ಚರಿಕೆ|ಪರಿವರ್ತನೆ|"
    r"ಸಾವಯವ|ಜೈವಿಕ|ಬೇವಿನ|ಟ್ರೈಕೋಡರ್ಮಾ|ಬ್ಯಾಸಿಲಸ್|ಕೀಟನಾಶಕ|ಶಿಲೀಂಧ್ರನಾಶಕ|ಕೆವಿಕೆ|ಮೇಲ್ವಿಚಾರಣ|ಪರಿಶೀಲಿಸ|"
    r"ತಪಾಸಣೆ|ಕೊಯ್ಲು|ಇಳುವರಿ|ಪರಿಹಾರ|ಕಾರಣ)",
    re.IGNORECASE,
)

# Deictic context words valid ONLY when diagnosis crop/disease context is present
_DEICTIC_FOLLOWUP_RE = re.compile(
    r"\b(?:control|prevent|manage|treat|cure|fix|spread|cause|causes|symptom|symptoms|"
    r"organic|biological|remedy|remedies|monitor|frequency|how\s+often|chemical|pesticide|dosage|"
    r"spray|safe|safety|kvk|expert|officer|water|irrigate|prune)\b|"
    r"(?:ನಿಯಂತ್ರ|ತಡೆಗಟ್ಟ|ನಿರ್ವಹಣ|ಹರಡು|ಕಾರಣ|ಲಕ್ಷಣ|ಸಾವಯವ|ಜೈವಿಕ|ಪರಿಹಾರ|ಸರಿಪಡಿಸ|ಚಿಕಿತ್ಸೆ|ಉಪಾಯ|ಮೇಲ್ವಿಚಾರಣ|ಪರಿಶೀಲಿಸ|ತಪಾಸಣೆ|ಕೆವಿಕೆ|ತಜ್ಞ|ರಾಸಾಯನಿಕ|ಕೀಟನಾಶಕ|ಔಷಧ)",
    re.IGNORECASE,
)

_DEICTIC_REF_RE = re.compile(
    r"\b(?:this\s+disease|this\s+crop|this\s+plant|my\s+crop|my\s+plant|my\s+crops|this|it)\b|"
    r"(?:ಈ\s+ರೋಗ|ಈ\s+ಬೆಳೆ|ನನ್ನ\s+ಬೆಳೆ|ಇದನ್ನು|ಇದಕ್ಕೆ)",
    re.IGNORECASE,
)

_GREETING_OR_FILLER_RE = re.compile(
    r"^(?:hi|hello|hey|good\s+(?:morning|afternoon|evening)|namaste|thanks|thank\s+you|"
    r"ok|okay|yes|no|hmm+|uh+|help|what\??|how\??|why\??|explain|tell\s+me|tell\s+me\s+more|"
    r"leaf|leaves|plant|plants|crop|crops|"
    r"ನಮಸ್ಕಾರ|ಹಲೋ|ಹಾಯ್|ಧನ್ಯವಾದ|ಸರಿ|ಸಹಾಯ|ಏನು\??|ಹೇಗೆ\??|ಯಾಕೆ\??|ಎಲೆ|ಬೆಳೆ|ಗಿಡ|ಹೇಳಿ)[.?!\s]*$",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class RelevanceDecision:
    is_relevant: bool
    status: str  # 'in_scope' | 'mixed_in_scope' | 'out_of_scope' | 'clarification_needed'
    language: str  # 'en' | 'kn'
    effective_question: str
    response_message: Optional[str] = None
    rejection_category: Optional[str] = None
    mixed_prefix: Optional[str] = None


def _detect_target_language(question: str, ui_language: str = "en") -> str:
    if re.search(r"[\u0C80-\u0CFF]", question or ""):
        return "kn"
    return "kn" if (ui_language or "en").strip().lower().startswith("kn") else "en"


_EXPLICIT_CROP_OR_DISEASE_RE = re.compile(
    r"\b(?:tomato|tomatoes|potato|potatoes|corn|maize|apple|grape|pepper|capsicum|chilli|peach|strawberry|"
    r"cherry|blueberry|raspberry|squash|soybean|orange|citrus|rice|paddy|wheat|cotton|"
    r"blight|scab|rust|mildew|mold|spot|scorch|esca|greening|curl\s+virus|mosaic|mites|"
    r"soil|irrigation|compost|yellowing|chlorosis|fertilizer|nutrition|monitoring)\b|"
    r"(?:ಟೊಮೇಟೊ|ಟೊಮೆಟೊ|ಆಲೂಗಡ್ಡೆ|ಮೆಕ್ಕೆಜೋಳ|ಸೇಬು|ದ್ರಾಕ್ಷಿ|ಮೆಣಸಿನಕಾಯಿ|ಸ್ಟ್ರಾಬೆರಿ|ಭತ್ತ|ಮಣ್ಣು|ನೀರಾವರಿ|ಹಳದಿ|ಗೊಬ್ಬರ)",
    re.IGNORECASE,
)


def _has_valid_diagnosis_context(
    crop: Optional[str],
    disease: Optional[str],
    plantvillage_label: Optional[str],
) -> bool:
    for val in (crop, disease, plantvillage_label):
        cleaned = (val or "").strip().lower()
        if cleaned and cleaned not in ("unknown", "none", "general", "na", "n/a", "abnormality"):
            return True
    return False


def _detect_out_of_scope_category(text: str) -> Optional[str]:
    if _PROGRAMMING_RE.search(text):
        return "programming"
    if _JOKE_ENTERTAINMENT_RE.search(text):
        return "entertainment"
    if _TRIVIA_POLITICS_RE.search(text):
        return "trivia"
    if _OTHER_UNRELATED_RE.search(text):
        return "other"
    return None


def _clause_is_agricultural(clause: str, has_context: bool) -> bool:
    clean = clause.strip()
    if not clean:
        return False

    oos_cat = _detect_out_of_scope_category(clean)
    # Explicit coding requests ("write a python program to print plant names"), jokes
    # ("tell me a joke about tomatoes"), and traps ("power plant", "crop photo") are
    # never valid agricultural queries even if they mention crop/plant nouns.
    if oos_cat in ("programming", "entertainment"):
        return False
    if oos_cat == "other" and re.search(
        r"\b(?:power\s+plant|nuclear\s+plant|manufacturing\s+plant|crop\s+(?:the\s+|a\s+|my\s+)?(?:photo|image|picture)|turn\s+over\s+a\s+new\s+leaf)\b",
        clean,
        re.IGNORECASE,
    ):
        return False
    if oos_cat is not None:
        return False

    if _AGRONOMIC_INTENT_RE.search(clean):
        return True

    if has_context and _DEICTIC_FOLLOWUP_RE.search(clean) and (
        _DEICTIC_REF_RE.search(clean) or len(clean.split()) >= 3
    ):
        return True

    return False


def _split_clauses(question: str) -> List[str]:
    parts = re.split(
        r"[.?!;\n]+|\b(?:by\s+the\s+way|and\s+also|and\s+then)\b|"
        r"(?:\s+\band\b\s+)(?=(?:who|what|how|when|where|why|tell|write|can|should|is|are|please)\b)",
        question,
        flags=re.IGNORECASE,
    )
    return [p.strip(" ,:-") for p in parts if p and p.strip(" ,:-")]


def _format_rejection(category: Optional[str], lang: str) -> str:
    if lang == "kn":
        return KN_REJECTION_DEFAULT
    if category == "programming":
        return EN_REJECTION_PROGRAMMING
    if category == "entertainment":
        return EN_REJECTION_JOKE
    if category == "trivia":
        return EN_REJECTION_TRIVIA
    return EN_REJECTION_DEFAULT


def validate_agricultural_relevance(
    question: str,
    crop: Optional[str] = None,
    disease: Optional[str] = None,
    plantvillage_label: Optional[str] = None,
    language: str = "en",
) -> RelevanceDecision:
    """
    Validate whether a farmer's typed or spoken question is agricultural, mixed,
    ambiguous/unclear, or out of scope before generating an advisory answer.
    """
    clean_q = (question or "").strip()
    target_lang = _detect_target_language(clean_q, language)
    has_context = _has_valid_diagnosis_context(crop, disease, plantvillage_label)

    if not clean_q:
        return RelevanceDecision(
            is_relevant=False,
            status="clarification_needed",
            language=target_lang,
            effective_question="",
            response_message=KN_CLARIFICATION_PROMPT if target_lang == "kn" else EN_CLARIFICATION_PROMPT,
        )

    # Check greetings, bare trap words ("leaf", "crop", "plant", "help", "what?"), or tiny meaningless text
    words = [w for w in re.split(r"\s+", clean_q) if w]
    if _GREETING_OR_FILLER_RE.match(clean_q) or len(clean_q) < 3:
        return RelevanceDecision(
            is_relevant=False,
            status="clarification_needed",
            language=target_lang,
            effective_question=clean_q,
            response_message=KN_CLARIFICATION_PROMPT if target_lang == "kn" else EN_CLARIFICATION_PROMPT,
        )

    # Deictic question like "How can I prevent this disease?" requires diagnosis context or explicit crop/disease
    if not has_context and _DEICTIC_REF_RE.search(clean_q) and not _EXPLICIT_CROP_OR_DISEASE_RE.search(clean_q):
        return RelevanceDecision(
            is_relevant=False,
            status="clarification_needed",
            language=target_lang,
            effective_question=clean_q,
            response_message=KN_CLARIFICATION_PROMPT if target_lang == "kn" else EN_CLARIFICATION_NO_CONTEXT,
        )

    clauses = _split_clauses(clean_q)
    ag_clauses: List[str] = []
    oos_categories: List[str] = []

    for cl in clauses:
        if _clause_is_agricultural(cl, has_context=has_context):
            ag_clauses.append(cl)
        else:
            cat = _detect_out_of_scope_category(cl)
            if cat:
                oos_categories.append(cat)

    # 1. Mixed query: contains both valid agricultural clauses and unrelated clauses
    if ag_clauses and oos_categories:
        extracted_q = " ".join(ag_clauses).strip()
        if not extracted_q.endswith(("?", ".")):
            extracted_q = f"{extracted_q}?"
        mixed_prefix = (
            "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯ ಕೃಷಿಗೆ ಸಂಬಂಧಿಸಿದ ಭಾಗಕ್ಕೆ ಮಾತ್ರ ಉತ್ತರಿಸಲಾಗಿದೆ:"
            if target_lang == "kn"
            else "Note: Addressing only the agricultural part of your question (non-agricultural requests are outside PlantAI's scope):"
        )
        return RelevanceDecision(
            is_relevant=True,
            status="mixed_in_scope",
            language=target_lang,
            effective_question=extracted_q,
            mixed_prefix=mixed_prefix,
        )

    # 2. Purely agricultural query
    if ag_clauses:
        return RelevanceDecision(
            is_relevant=True,
            status="in_scope",
            language=target_lang,
            effective_question=clean_q,
        )

    # 3. Entirely unrelated topic (politics, programming, joke, recipes, math, traps)
    whole_oos_cat = _detect_out_of_scope_category(clean_q) or (oos_categories[0] if oos_categories else None)
    if whole_oos_cat:
        return RelevanceDecision(
            is_relevant=False,
            status="out_of_scope",
            language=target_lang,
            effective_question=clean_q,
            response_message=_format_rejection(whole_oos_cat, target_lang),
            rejection_category=whole_oos_cat,
        )

    # 4. Deictic question without crop/disease context (e.g., "How can I prevent it?" when no context exists)
    if not has_context and _DEICTIC_FOLLOWUP_RE.search(clean_q) and _DEICTIC_REF_RE.search(clean_q):
        return RelevanceDecision(
            is_relevant=False,
            status="clarification_needed",
            language=target_lang,
            effective_question=clean_q,
            response_message=KN_CLARIFICATION_PROMPT if target_lang == "kn" else EN_CLARIFICATION_NO_CONTEXT,
        )

    # 5. Unclear / ambiguous phrase with neither agricultural intent nor recognized off-topic signal
    # e.g. "is this good?", "what about this?", "how does this work?", "tell me something"
    if len(words) <= 6 or _DEICTIC_REF_RE.search(clean_q) or "?" in clean_q:
        # Short ambiguous questions without clear domain nouns ask for clarification rather than guessing
        if not _AGRONOMIC_INTENT_RE.search(clean_q):
            return RelevanceDecision(
                is_relevant=False,
                status="clarification_needed",
                language=target_lang,
                effective_question=clean_q,
                response_message=KN_CLARIFICATION_PROMPT if target_lang == "kn" else EN_CLARIFICATION_PROMPT,
            )

    # Any longer unrecognized non-agricultural query rejects cleanly rather than fabricating a crop answer
    return RelevanceDecision(
        is_relevant=False,
        status="out_of_scope",
        language=target_lang,
        effective_question=clean_q,
        response_message=_format_rejection(None, target_lang),
        rejection_category="general_out_of_scope",
    )
