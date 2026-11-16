"""
Build script to generate complete 38-class knowledge bases for PRJ-17:
- agents/knowledge_base/curated_advisory_kb.py (English)
- agents/knowledge_base/kannada_advisory_kb.py (Kannada)

Strictly validates against datasets/metadata/class_to_idx.json.
"""

import json
import pprint
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from scripts.kb_data_en import KB_DATA_EN
from scripts.kb_data_kn import KB_DATA_KN
METADATA_PATH = ROOT_DIR / "datasets" / "metadata" / "class_to_idx.json"

with open(METADATA_PATH, "r", encoding="utf-8") as f:
    CLASS_TO_IDX = json.load(f)

EXPECTED_CLASSES = list(CLASS_TO_IDX.keys())
assert len(EXPECTED_CLASSES) == 38, f"Expected 38 classes, got {len(EXPECTED_CLASSES)}"
assert set(EXPECTED_CLASSES) == set(KB_DATA_EN.keys()), "KB_DATA_EN keys mismatch with class_to_idx.json"
assert set(EXPECTED_CLASSES) == set(KB_DATA_KN.keys()), "KB_DATA_KN keys mismatch with class_to_idx.json"

print(f"Validated all {len(EXPECTED_CLASSES)} classes across English and Kannada dictionaries.")


def generate_curated_advisory_kb():
    target_path = ROOT_DIR / "agents" / "knowledge_base" / "curated_advisory_kb.py"
    
    # Format the dictionary nicely with pprint
    formatted_kb = pprint.pformat(KB_DATA_EN, indent=4, width=110, sort_dicts=False)
    
    content = f'''"""
Curated Agricultural Knowledge Base for PRJ-17 Advisory Agent (Component 6).
Contains complete, verified agricultural guidance for all 38 PlantVillage classes:
- 14 Crops: Apple, Blueberry, Cherry, Corn, Grape, Orange, Peach, Pepper (bell), Potato, Raspberry, Soybean, Squash, Strawberry, Tomato
- 26 Disease categories + 12 Healthy plant status categories
- Verified scientific citations: ICAR (IIHR, CPRI, CITH, IIMR, IISR, IIVR, NRCG, CCRI), State Agricultural Universities (UAS Bangalore, UAS Dharwad), and international land-grant extension services (Cornell, UC Davis, Purdue, Penn State, Ohio State).
- Strict adherence: Zero unsupported chemical or synthetic pesticide dosages.
"""

from typing import Dict, Any, Optional

CURATED_KNOWLEDGE_BASE: Dict[str, Dict[str, Any]] = {formatted_kb}


def is_verified_class(label: str) -> bool:
    """Check if label is in the verified curated knowledge base."""
    return label in CURATED_KNOWLEDGE_BASE


def get_kb_classes() -> list:
    """Return list of all 38 supported canonical class keys."""
    return list(CURATED_KNOWLEDGE_BASE.keys())


def get_curated_advisory(label: str) -> Dict[str, Any]:
    """
    Retrieve curated agricultural advisory for a given disease label.
    Falls back to safe default guidance if specific class is not in primary store.
    """
    if label in CURATED_KNOWLEDGE_BASE:
        return CURATED_KNOWLEDGE_BASE[label]
    
    # Generic safe agricultural fallback for classes not in detailed store
    crop_name = label.split("___")[0].replace("_", " ") if "___" in label else "Crop"
    disease_name = label.split("___")[1].replace("_", " ") if "___" in label else "Suspected Abnormality"
    
    return {{
        "crop": crop_name,
        "disease": disease_name,
        "pathogen": "Pathogen to be confirmed via laboratory test",
        "symptoms": [f"Visual foliar anomalies consistent with {{disease_name}} on {{crop_name}}."],
        "causes_and_conditions": ["Environmental stress or unverified pathogen ingress."],
        "spread_and_transmission": ["Potential contact or water-splash spread."],
        "cultural_management": [
            "Isolate symptomatic plants or prune infected foliage with disinfected shears.",
            "Avoid overhead leaf wetting; switch to furrow or drip irrigation.",
            "Improve air drainage and field aeration."
        ],
        "organic_biological_methods": [
            "Consider application of certified broad-spectrum botanical extracts (e.g. cold-pressed neem oil) or bio-control agents."
        ],
        "preventative_measures": [
            "Practice multi-year crop rotation.",
            "Maintain field sanitation and remove weed reservoirs."
        ],
        "expert_consultation_guidance": "Submit a physical sample to your district Krishi Vigyan Kendra (KVK) or agriculture university clinic for microscopic validation. Always consult certified extension personnel before applying chemical solutions.",
        "source_institution": "General Agricultural Extension Standard",
        "source_title": "Field Sanitation and Good Agricultural Practices (GAP)",
        "source_url": "https://icar.org.in/",
        "date_accessed": "2026-03-31",
        "verified_status": "general_safety_fallback"
    }}
'''
    with open(target_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"Successfully generated {target_path} ({len(KB_DATA_EN)} classes)")


def generate_kannada_advisory_kb():
    target_path = ROOT_DIR / "agents" / "knowledge_base" / "kannada_advisory_kb.py"
    
    formatted_kn_kb = pprint.pformat(KB_DATA_KN, indent=4, width=110, sort_dicts=False)
    
    content = f'''"""
Curated Kannada Agricultural Knowledge Base for Component 7 (Translation Layer) & Component 6 (Advisory Agent).
PRJ-17: A Multilingual AI-Powered Agricultural Support System.

Provides authentic, verified agricultural extension translations in Kannada:
- Complete coverage for all 14 PlantVillage crop species.
- Complete coverage for all 38 PlantVillage disease and healthy status categories.
- Curated symptoms, causes, spread, cultural management, organic controls, preventative measures,
  and expert Krishi Vigyan Kendra (KVK) consultation guidance.
- Strict compliance: Zero unsupported chemical or synthetic pesticide dosages.
- Strict localization: Pure authentic Kannada without English parenthetical text or language leakage.
"""

from typing import Dict, Any, List

# 1. Complete mapping for all 14 crop species
KANNADA_CROPS: Dict[str, str] = {{
    "Apple": "ಸೇಬು",
    "Blueberry": "ಬ್ಲೂಬೆರ್ರಿ",
    "Cherry": "ಚೆರ್ರಿ",
    "Corn": "ಮೆಕ್ಕೆಜೋಳ",
    "Corn_(maize)": "ಮೆಕ್ಕೆಜೋಳ",
    "Corn (maize)": "ಮೆಕ್ಕೆಜೋಳ",
    "Grape": "ದ್ರಾಕ್ಷಿ",
    "Orange": "ಕಿತ್ತಳೆ",
    "Peach": "ಪೀಚ್",
    "Pepper,_bell": "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ",
    "Pepper, bell": "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ",
    "Potato": "ಆಲೂಗಡ್ಡೆ",
    "Raspberry": "ರಾಸ್ಪ್ಬೆರಿ",
    "Soybean": "ಸೋಯಾಬೀನ್",
    "Squash": "ಕುಂಬಳಕಾಯಿ",
    "Strawberry": "ಸ್ಟ್ರಾಬೆರಿ",
    "Tomato": "ಟೊಮೇಟೊ"
}}

# 2. Complete mapping for all 38 PlantVillage disease categories (Pure Kannada)
KANNADA_DISEASES: Dict[str, str] = {{
    "Apple___Apple_scab": "ಸೇಬು ಕಜ್ಜಿ ರೋಗ",
    "Apple___Black_rot": "ಸೇಬು ಕಪ್ಪು ಕೊಳೆ ರೋಗ",
    "Apple___Cedar_apple_rust": "ಸೀಡರ್ ಸೇಬು ತುಕ್ಕು ರೋಗ",
    "Apple___healthy": "ಆರೋಗ್ಯಕರ ಸೇಬು ಬೆಳೆ",
    "Blueberry___healthy": "ಆರೋಗ್ಯಕರ ಬ್ಲೂಬೆರ್ರಿ ಬೆಳೆ",
    "Cherry___Powdery_mildew": "ಚೆರ್ರಿ ಬೂದಿ ರೋಗ",
    "Cherry___healthy": "ಆರೋಗ್ಯಕರ ಚೆರ್ರಿ ಬೆಳೆ",
    "Corn___Cercospora_leaf_spot Gray_leaf_spot": "ಮೆಕ್ಕೆಜೋಳ ಸರ್ಕೋಸ್ಪೊರಾ ಬೂದು ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
    "Corn___Common_rust": "ಮೆಕ್ಕೆಜೋಳ ಸಾಮಾನ್ಯ ತುಕ್ಕು ರೋಗ",
    "Corn___Northern_Leaf_Blight": "ಮೆಕ್ಕೆಜೋಳ ಉತ್ತರ ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ",
    "Corn___healthy": "ಆರೋಗ್ಯಕರ ಮೆಕ್ಕೆಜೋಳ ಬೆಳೆ",
    "Grape___Black_rot": "ದ್ರಾಕ್ಷಿ ಕಪ್ಪು ಕೊಳೆ ರೋಗ",
    "Grape___Esca_(Black_Measles)": "ದ್ರಾಕ್ಷಿ ಎಸ್ಕ / ಕಪ್ಪು ದಡಾರ ರೋಗ",
    "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)": "ದ್ರಾಕ್ಷಿ ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ",
    "Grape___healthy": "ಆರೋಗ್ಯಕರ ದ್ರಾಕ್ಷಿ ಬೆಳೆ",
    "Orange___Haunglongbing_(Citrus_greening)": "ಕಿತ್ತಳೆ ಹುವಾಂಗ್‌ಲಾಂಗ್‌ಬಿಂಗ್ / ಸಿಟ್ರಸ್ ಹಸಿರು ರೋಗ",
    "Peach___Bacterial_spot": "ಪೀಚ್ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಚುಕ್ಕೆ ರೋಗ",
    "Peach___healthy": "ಆರೋಗ್ಯಕರ ಪೀಚ್ ಬೆಳೆ",
    "Pepper,_bell___Bacterial_spot": "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಚುಕ್ಕೆ ರೋಗ",
    "Pepper,_bell___healthy": "ಆರೋಗ್ಯಕರ ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ ಬೆಳೆ",
    "Potato___Early_blight": "ಆಲೂಗಡ್ಡೆ ಮುಂಚಿನ ಅಂಗಮಾರಿ ರೋಗ",
    "Potato___Late_blight": "ಆಲೂಗಡ್ಡೆ ತಡವಾದ ಅಂಗಮಾರಿ ರೋಗ",
    "Potato___healthy": "ಆರೋಗ್ಯಕರ ಆಲೂಗಡ್ಡೆ ಬೆಳೆ",
    "Raspberry___healthy": "ಆರೋಗ್ಯಕರ ರಾಸ್ಪ್ಬೆರಿ ಬೆಳೆ",
    "Soybean___healthy": "ಆರೋಗ್ಯಕರ ಸೋಯಾಬೀನ್ ಬೆಳೆ",
    "Squash___Powdery_mildew": "ಕುಂಬಳಕಾಯಿ ಬೂದಿ ರೋಗ",
    "Strawberry___Leaf_scorch": "ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ",
    "Strawberry___healthy": "ಆರೋಗ್ಯಕರ ಸ್ಟ್ರಾಬೆರಿ ಬೆಳೆ",
    "Tomato___Bacterial_spot": "ಟೊಮೇಟೊ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಚುಕ್ಕೆ ರೋಗ",
    "Tomato___Early_blight": "ಟೊಮೇಟೊ ಮುಂಚಿನ ಕಳೆ ರೋಗ",
    "Tomato___Late_blight": "ಟೊಮೇಟೊ ತಡವಾದ ಕಳೆ ರೋಗ",
    "Tomato___Leaf_Mold": "ಟೊಮೇಟೊ ಎಲೆ ಬೂಜು ರೋಗ",
    "Tomato___Septoria_leaf_spot": "ಟೊಮೇಟೊ ಸೆಪ್ಟೋರಿಯಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
    "Tomato___Spider_mites Two-spotted_spider_mite": "ಟೊಮೇಟೊ ಎರಡು ಚುಕ್ಕೆಗಳ ಜೇಡ ನುಸಿ ಬಾಧೆ",
    "Tomato___Target_Spot": "ಟೊಮೇಟೊ ಟಾರ್ಗೆಟ್ ಚುಕ್ಕೆ ರೋಗ",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus": "ಟೊಮೇಟೊ ಹಳದಿ ಎಲೆ ಸುರುಳಿ ವೈರಸ್ ರೋಗ",
    "Tomato___Tomato_mosaic_virus": "ಟೊಮೇಟೊ ಮೊಸಾಯಿಕ್ ವೈರಸ್ ರೋಗ",
    "Tomato___healthy": "ಆರೋಗ್ಯಕರ ಟೊಮೇಟೊ ಬೆಳೆ"
}}

# Short disease names mapping (Pure Kannada, handles spaces and underscores)
KANNADA_DISEASE_NAMES: Dict[str, str] = {{
    "Early Blight": "ಮುಂಚಿನ ಕಳೆ ರೋಗ",
    "Early_blight": "ಮುಂಚಿನ ಕಳೆ ರೋಗ",
    "Late Blight": "ತಡವಾದ ಕಳೆ ರೋಗ",
    "Late_blight": "ತಡವಾದ ಕಳೆ ರೋಗ",
    "Bacterial Spot": "ಬ್ಯಾಕ್ಟೀರಿಯಾ ಚುಕ್ಕೆ ರೋಗ",
    "Bacterial_spot": "ಬ್ಯಾಕ್ಟೀರಿಯಾ ಚುಕ್ಕೆ ರೋಗ",
    "Healthy Plant": "ಆರೋಗ್ಯಕರ ಬೆಳೆ",
    "Healthy": "ಆರೋಗ್ಯಕರ ಬೆಳೆ",
    "healthy": "ಆರೋಗ್ಯಕರ ಬೆಳೆ",
    "Apple Scab": "ಸೇಬು ಕಜ್ಜಿ ರೋಗ",
    "Apple_scab": "ಸೇಬು ಕಜ್ಜಿ ರೋಗ",
    "Black Rot": "ಕಪ್ಪು ಕೊಳೆ ರೋಗ",
    "Black_rot": "ಕಪ್ಪು ಕೊಳೆ ರೋಗ",
    "Cedar Apple Rust": "ಸೀಡರ್ ಸೇಬು ತುಕ್ಕು ರೋಗ",
    "Cedar_apple_rust": "ಸೀಡರ್ ಸೇಬು ತುಕ್ಕು ರೋಗ",
    "Powdery Mildew": "ಬೂದಿ ರೋಗ",
    "Powdery_mildew": "ಬೂದಿ ರೋಗ",
    "Gray Leaf Spot": "ಬೂದು ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
    "Cercospora_leaf_spot Gray_leaf_spot": "ಸರ್ಕೋಸ್ಪೊರಾ ಬೂದು ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
    "Common Rust": "ಸಾಮಾನ್ಯ ತುಕ್ಕು ರೋಗ",
    "Common_rust": "ಸಾಮಾನ್ಯ ತುಕ್ಕು ರೋಗ",
    "Northern Leaf Blight": "ಉತ್ತರ ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ",
    "Northern_Leaf_Blight": "ಉತ್ತರ ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ",
    "Leaf Blight": "ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ",
    "Leaf_blight_(Isariopsis_Leaf_Spot)": "ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ",
    "Esca_(Black_Measles)": "ಎಸ್ಕ / ಕಪ್ಪು ದಡಾರ ರೋಗ",
    "Citrus Greening": "ಸಿಟ್ರಸ್ ಹಸಿರು ರೋಗ",
    "Haunglongbing_(Citrus_greening)": "ಹುವಾಂಗ್‌ಲಾಂಗ್‌ಬಿಂಗ್ / ಸಿಟ್ರಸ್ ಹಸಿರು ರೋಗ",
    "Leaf Mold": "ಎಲೆ ಬೂಜು ರೋಗ",
    "Leaf_Mold": "ಎಲೆ ಬೂಜು ರೋಗ",
    "Septoria Leaf Spot": "ಸೆಪ್ಟೋರಿಯಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
    "Septoria_leaf_spot": "ಸೆಪ್ಟೋರಿಯಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
    "Spider_mites Two-spotted_spider_mite": "ಎರಡು ಚುಕ್ಕೆಗಳ ಜೇಡ ನುಸಿ ಬಾಧೆ",
    "Target Spot": "ಟಾರ್ಗೆಟ್ ಚುಕ್ಕೆ ರೋಗ",
    "Target_Spot": "ಟಾರ್ಗೆಟ್ ಚುಕ್ಕೆ ರೋಗ",
    "Tomato_Yellow_Leaf_Curl_Virus": "ಹಳದಿ ಎಲೆ ಸುರುಳಿ ವೈರಸ್ ರೋಗ",
    "Tomato_mosaic_virus": "ಮೊಸಾಯಿಕ್ ವೈರಸ್ ರೋಗ",
    "Leaf Scorch": "ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ",
    "Leaf_scorch": "ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ"
}}

# 3. Complete Kannada curated advisories for all 38 classes
KANNADA_ADVISORIES: Dict[str, Dict[str, Any]] = {formatted_kn_kb}

# Standard Kannada Safety Notice (Pure Kannada)
KANNADA_SAFETY_NOTICE = (
    "ಎಚ್ಚರಿಕೆ: ಈ ವ್ಯವಸ್ಥೆಯು ಯಾವುದೇ ಅನುಮೋದಿತವಲ್ಲದ ರಾಸಾಯನಿಕ ಅಥವಾ ಕೀಟನಾಶಕಗಳ ಪ್ರಮಾಣವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ. "
    "ಯಾವಾಗಲೂ ಉತ್ಪಾದಕರ ಪ್ಯಾಕೇಜ್ ಲೇಬಲ್ ಅನುಸರಿಸಿ ಮತ್ತು ಹೆಚ್ಚಿನ ಮಾಹಿತಿಗಾಗಿ ನಿಮ್ಮ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ "
    "ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ."
)


def get_kannada_advisory(plantvillage_label: str, crop_en: str = "", disease_en: str = "") -> Dict[str, Any]:
    """
    Returns authentic Kannada advisory content for a given disease label.
    If the class is not in the detailed store, constructs a grammatically fluent
    Kannada advisory using the translated crop and disease names without English text.
    """
    if plantvillage_label in KANNADA_ADVISORIES:
        advisory = dict(KANNADA_ADVISORIES[plantvillage_label])
        advisory["safety_notice"] = KANNADA_SAFETY_NOTICE
        return advisory

    crop_kn = KANNADA_CROPS.get(crop_en, crop_en)
    disease_kn = KANNADA_DISEASES.get(plantvillage_label, KANNADA_DISEASE_NAMES.get(disease_en, disease_en))

    return {{
        "crop": crop_kn,
        "disease": disease_kn,
        "pathogen": "ಪ್ರಯೋಗಾಲಯದ ಪರೀಕ್ಷೆಯ ಮೂಲಕ ದೃಢೀಕರಿಸಬೇಕಾದ ರೋಗಕಾರಕ",
        "symptoms": [
            f"{{crop_kn}} ಬೆಳೆಯಲ್ಲಿ {{disease_kn}} ರೋಗಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ಎಲೆಗಳ ಮೇಲಿನ ಅಸಹಜ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ."
        ],
        "causes_and_conditions": ["ಪ್ರತಿಕೂಲ ಹವಾಮಾನ ಅಥವಾ ದೃಢೀಕರಿಸದ ರೋಗಕಾರಕ."],
        "spread_and_transmission": ["ಸಂಪರ್ಕ ಅಥವಾ ನೀರಿನ ಹನಿಗಳ ಮೂಲಕ ಹರಡುವ ಸಾಧ್ಯತೆ."],
        "cultural_management": [
            "ರೋಗದ ಲಕ್ಷಣಗಳಿರುವ ಗಿಡಗಳನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ ಅಥವಾ ಸೋಂಕಿತ ಎಲೆಗಳನ್ನು ಸೋಂಕುರಹಿತ ಕತ್ತರಿಯಿಂದ ಕತ್ತರಿಸಿ ನಾಶಮಾಡಿ.",
            "ಎಲೆಗಳ ಮೇಲೆ ಮೇಲಿಂದ ನೀರು ಸಿಂಪಡಿಸುವುದನ್ನು ತಪ್ಪಿಸಿ; ಹನಿ ನೀರಾವರಿ ಪದ್ಧತಿಯನ್ನು ಬಳಸಿ.",
            "ಹೊಲದಲ್ಲಿ ಉತ್ತಮ ಗಾಳಿಯಾಡುವಿಕೆ ಮತ್ತು ಬಿಸಿಲು ಬೀಳುವಂತೆ ಸ್ವಚ್ಛತೆ ಕಾಪಾಡಿ."
        ],
        "organic_biological_methods": [
            "ಬೇವಿನ ಎಣ್ಣೆ ಕಷಾಯ ಅಥವಾ ಜೈವಿಕ ನಿಯಂತ್ರಣ ಸೂಕ್ಷ್ಮಜೀವಿಗಳಂತಹ (ಉದಾಹರಣೆಗೆ ಟ್ರೈಕೋಡರ್ಮಾ) ಪ್ರಮಾಣೀಕೃತ ಜೈವಿಕ ಸಾರಗಳನ್ನು ಸಿಂಪಡಿಸಿ."
        ],
        "preventative_measures": [
            "ಕನಿಷ್ಠ ೨ ರಿಂದ ೩ ವರ್ಷಗಳ ಕಾಲ ಬೆಳೆ ಪರಿವರ್ತನೆ ಪದ್ಧತಿಯನ್ನು ಅಳವಡಿಸಿಕೊಳ್ಳಿ.",
            "ಹೊಲದ ನೈರ್ಮಲ್ಯವನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ ಮತ್ತು ರೋಗ ಹರಡುವ ಕಳೆಗಳನ್ನು ತೆಗೆದುಹಾಕಿ."
        ],
        "expert_consultation_guidance": (
            "ನಿಖರವಾದ ರೋಗ ಪತ್ತೆಗಾಗಿ ನಿಮ್ಮ ಜಿಲ್ಲೆಯ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ ಅಥವಾ ಕೃಷಿ ವಿಶ್ವವಿದ್ಯಾಲಯದ ತಜ್ಞರನ್ನು "
            "ಭೌತಿಕ ಎಲೆಯ ಮಾದರಿಯೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಿ. ಯಾವುದೇ ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆಗೆ ಮುನ್ನ ಪ್ರಮಾಣೀಕೃತ ಕೃಷಿ ವಿಸ್ತರಣಾ ಅಧಿಕಾರಿಯ ಸಲಹೆ ಪಡೆಯಿರಿ."
        ),
        "source_institution": "ಸಾಮಾನ್ಯ ಕೃಷಿ ವಿಸ್ತರಣಾ ಮಾನದಂಡ",
        "source_title": "ಉತ್ತಮ ಕೃಷಿ ಪದ್ಧತಿಗಳು ಮತ್ತು ನೈರ್ಮಲ್ಯ ಮಾರ್ಗಸೂಚಿಗಳು",
        "source_url": "https://icar.org.in/",
        "date_accessed": "2026-03-31",
        "verified_status": "general_safety_fallback",
        "safety_notice": KANNADA_SAFETY_NOTICE
    }}
'''
    with open(target_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"Successfully generated {target_path} ({len(KB_DATA_KN)} classes)")


if __name__ == "__main__":
    generate_curated_advisory_kb()
    generate_kannada_advisory_kb()
