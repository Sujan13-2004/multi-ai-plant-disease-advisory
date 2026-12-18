/**
 * Farmer-Friendly Agricultural Diagnosis & Advisory PDF Report Generator.
 *
 * Generates a clean, easy-to-read 4-page A4 PDF report for farmers in English ('en')
 * or Kannada ('kn'), using real diagnosis results, uploaded plant photographs, and
 * verified agricultural advisory guidance. Excludes internal AI architecture,
 * model metrics, project IDs, and developer-oriented traces.
 */

import {
  parseInlineMarkdownTokens,
  stripRawMarkdownSymbols,
} from './advisoryFormatter.js';
import { CROP_NAMES_MAP, DISEASE_NAMES_MAP } from '../i18n/translations.js';

const FONT_FILES = {
  'NotoSans-Regular.ttf': 'NotoSans-Regular.ttf',
  'NotoSans-Bold.ttf': 'NotoSans-Bold.ttf',
  'NotoSansKannada-Regular.ttf': 'NotoSansKannada-Regular.ttf',
  'NotoSansKannada-Bold.ttf': 'NotoSansKannada-Bold.ttf',
};

const FONT_DEFINITIONS = {
  NotoSans: {
    normal: 'NotoSans-Regular.ttf',
    bold: 'NotoSans-Bold.ttf',
    italics: 'NotoSans-Regular.ttf',
    bolditalics: 'NotoSans-Bold.ttf',
  },
  NotoSansKannada: {
    normal: 'NotoSansKannada-Regular.ttf',
    bold: 'NotoSansKannada-Bold.ttf',
    italics: 'NotoSansKannada-Regular.ttf',
    bolditalics: 'NotoSansKannada-Bold.ttf',
  },
};

const PALETTE = {
  forest: '#064E32',
  emerald: '#087A45',
  green: '#16A34A',
  lime: '#A3E635',
  lightGreen: '#E9F8EE',
  softGreen: '#F4FAF5',
  borderGreen: '#B7DFC4',
  borderLight: '#DCE9DF',
  textMain: '#173B2A',
  textBody: '#254837',
  textMuted: '#587163',
  warnDark: '#92400E',
  warnBg: '#FFFBEB',
  warnBorder: '#F59E0B',
  warnHeaderBg: '#FEF3C7',
  infoBg: '#ECFDF5',
  white: '#FFFFFF',
};

const KANNADA_MONTHS = [
  'ಜನವರಿ',
  'ಫೆಬ್ರವರಿ',
  'ಮಾರ್ಚ್',
  'ಏಪ್ರಿಲ್',
  'ಮೇ',
  'ಜೂನ್',
  'ಜುಲೈ',
  'ಆಗಸ್ಟ್',
  'ಸೆಪ್ಟೆಂಬರ್',
  'ಅಕ್ಟೋಬರ್',
  'ನವೆಂಬರ್',
  'ಡಿಸೆಂಬರ್',
];

const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const PDF_LABELS = {
  en: {
    brandName: 'PlantAI',
    brandTagline: 'Farmer Crop Health & Advisory Service',
    reportTitle: 'PLANT DISEASE DIAGNOSIS & FARMER ADVISORY REPORT',
    reportSubtitle:
      'Clear field diagnosis, symptoms, treatment steps, and crop care advice based on your plant photograph.',
    headerLeft: 'PlantAI  •  Farmer Crop Advisory Report',
    footerDateLabel: 'Date',
    footerLangLabel: 'Language: English',
    pageWord: 'Page',
    ofWord: 'of',

    // Page 1 labels
    page1SectionBadge: 'PAGE 1  •  PLANT DISEASE REPORT',
    fieldFarmerName: 'Farmer Name',
    fieldCropName: 'Crop Name',
    fieldDisease: 'Detected Disease / Health Condition',
    fieldConfidence: 'AI Prediction Confidence',
    fieldDate: 'Date of Diagnosis',
    statusHealthyLabel: 'Healthy Plant',
    statusHealthyText: 'No disease signs were detected on the uploaded leaf photo.',
    statusDiseaseText: 'Possible disease signs were noticed on the uploaded leaf photo.',
    uncertainWarningTitle: 'Please Confirm With an Agricultural Expert',
    uncertainWarningBody:
      'Possible disease detected – confirmation by an agricultural expert is recommended.',
    reuploadWarningBody:
      'The photo was unclear or difficult to read. Please take a brighter, closer leaf photo or consult an agricultural expert.',
    photoHeadingSingle: 'Uploaded Plant Photograph',
    photoHeadingMulti: 'Uploaded Plant Photographs',
    photoCaptionPrefix: 'Photo',
    summaryHeading: 'Simple Diagnosis Summary',
    summaryHealthyTpl:
      'Your {crop} leaf appears healthy based on the photograph submitted on {date}. Continue regular watering, clean field habits, and weekly crop checks to keep your plants strong.',
    summaryDiseaseHighTpl:
      'Your {crop} plant photo shows signs matching {disease} (confidence: {conf}). Please check your crop carefully for the symptoms listed on Page 2 and follow the safe steps on Page 3.',
    summaryDiseaseLowTpl:
      'Your {crop} plant photo shows possible signs of {disease} (confidence: {conf}). Because the prediction is not fully certain, please treat this as early guidance and confirm with a local agricultural expert before taking major action.',
    summaryReuploadTpl:
      'We could not clearly identify the condition on your {crop} photo. Please upload a sharp daylight photo showing the affected leaf clearly, or visit your local agricultural officer for help.',
    guideStripTitle: 'Inside This Advisory Report',
    guideStripItems: [
      'Page 2: Disease symptoms, causes & spread',
      'Page 3: Step-by-step actions & organic options',
      'Page 4: Future prevention & when to call an expert',
    ],

    // Page 2 labels
    page2Badge: 'PAGE 2  •  DISEASE INFORMATION',
    page2Title: 'Understanding This Crop Condition',
    page2Subtitle: 'Key signs to check in your field, common causes, and how the condition spreads.',
    labelAffectedCrop: 'Affected Crop',
    labelConditionName: 'Condition / Disease',
    labelMainCause: 'Common Cause Type',
    symptomsHeading: 'Symptoms to Look For',
    causesHeading: 'Common Causes',
    conditionsHeading: 'Conditions That Encourage Disease',
    spreadHeading: 'How the Disease Spreads',
    healthyInfoTitle: 'Healthy Crop Signs',
    healthyInfoBody:
      'Your plant shows healthy green leaf colour without clear spots, wilt, or fungal growth. Keep observing both the upper and lower leaf surfaces each week.',
    conditionsFallback: [
      'Check plants more often during humid, rainy, foggy, or rapidly changing weather.',
      'Crowded plants, wet leaves left overnight, and poor drainage can increase plant stress.',
    ],
    spreadFallback:
      'Many crop diseases spread through splashing rain, wind, soil on tools, or direct contact between infected and healthy plants.',

    // Page 3 labels
    page3Badge: 'PAGE 3  •  TREATMENT AND MANAGEMENT',
    page3Title: 'Actions You Can Take in Your Field',
    page3Subtitle: 'Practical numbered steps to manage the crop safely without guessing chemical dosages.',
    immediateHeading: 'Immediate Actions for Farmers',
    managementHeading: 'Disease Management Practices',
    organicHeading: 'Organic & Biological Options',
    recommendedPrevHeading: 'Recommended Preventive Measures',
    safetyReminderHeading: 'Important Safety Reminder',
    safetyDefaultNotice:
      'Always read and follow the manufacturer label before using any agricultural product. For exact chemical selection and dosage suitable for your district, consult a qualified agricultural officer or KVK.',
    immediateHealthySteps: [
      'Keep checking your crop leaves once a week, especially after rain or heavy dew.',
      'Water at the base of the plant instead of wetting the leaves late in the evening.',
      'Remove dry weeds and fallen leaves around the plants to maintain clean airflow.',
    ],
    immediateUncertainSteps: [
      'Take 2 or 3 clear daylight photographs of both the top and underside of affected leaves.',
      'Avoid spraying unknown chemicals until an expert confirms what is affecting your crop.',
      'Keep noticeably damaged plants separate or marked so you can watch if symptoms spread.',
    ],
    manageNoExtraFallback:
      'Continue monitoring the affected plants closely, remove badly damaged leaves carefully, and ask your local agricultural extension office if the problem grows.',

    // Page 4 labels
    page4Badge: 'PAGE 4  •  PREVENTION AND FARMER GUIDANCE',
    page4Title: 'Future Prevention & Expert Support',
    page4Subtitle: 'Field care habits, irrigation hygiene, and when to contact your local agricultural expert.',
    futurePrevHeading: 'How to Prevent This Disease in Future',
    fieldCareHeading: 'Crop Care, Irrigation & Field Hygiene',
    fieldCareItems: [
      'Water plants at the root zone in the morning so leaves dry quickly in sunlight.',
      'Give plants enough spacing and support stakes so fresh air moves through the crop.',
      'Clean pruning knives, shears, and baskets after working in affected plots.',
      'Keep the field free of weeds and clear old crop residue after harvest.',
    ],
    futurePrevFallback: [
      'Choose healthy, certified seeds and resistant crop varieties suited to your region.',
      'Rotate crops each season so the same disease does not build up in the soil.',
      'Inspect young seedlings and older lower leaves regularly before problems spread.',
    ],
    whenExpertHeading: 'When to Contact an Agricultural Expert',
    whenExpertItems: [
      'The report shows low confidence or uncertain guidance, or you are unsure what is harming the crop.',
      'Spots, yellowing, rot, or wilting spread quickly across nearby leaves, stems, or fruits.',
      'Problems continue even after removing damaged leaves and improving watering and spacing.',
      'You need approved chemical recommendations, safe dosage, or harvest waiting periods.',
    ],
    whenExpertSampleTip:
      'Helpful tip: Carry 3 to 5 fresh affected leaves (showing early and advancing signs) inside a clean paper pouch when visiting your nearest clinic.',
    kvkHeading: 'Local KVK & Agricultural Extension Guidance',
    kvkFallback:
      'Please visit your nearest Krishi Vigyan Kendra (KVK), district horticulture office, or State Agricultural Extension Officer with fresh leaf samples for confirmed local advice.',
    sourceLineLabel: 'Reference Guidance',
    disclaimerHeading: 'Important Note on This Report',
    disclaimerBody:
      'This report is an AI-assisted decision-support guide intended to help farmers spot possible crop problems early. It does not replace physical field inspection or confirmation by a qualified agricultural expert.',
  },

  kn: {
    brandName: 'PlantAI',
    brandTagline: 'ರೈತರ ಬೆಳೆ ಆರೋಗ್ಯ ಮತ್ತು ಕೃಷಿ ಸಲಹಾ ಸೇವೆ',
    reportTitle: 'ಸಸ್ಯ ರೋಗ ನಿರ್ಣಯ ಮತ್ತು ರೈತರ ಕೃಷಿ ಸಲಹಾ ವರದಿ',
    reportSubtitle:
      'ನಿಮ್ಮ ಸಸ್ಯದ ಛಾಯಾಚಿತ್ರದ ಆಧಾರದ ಮೇಲೆ ಸರಳ ರೋಗ ನಿರ್ಣಯ, ಲಕ್ಷಣಗಳು, ಚಿಕಿತ್ಸೆ ಮತ್ತು ಬೆಳೆ ಆರೈಕೆ ಮಾರ್ಗದರ್ಶನ.',
    headerLeft: 'PlantAI  •  ರೈತರ ಬೆಳೆ ಸಲಹಾ ವರದಿ',
    footerDateLabel: 'ದಿನಾಂಕ',
    footerLangLabel: 'ಭಾಷೆ: ಕನ್ನಡ',
    pageWord: 'ಪುಟ',
    ofWord: '/',

    // Page 1 labels
    page1SectionBadge: 'ಪುಟ ೧  •  ಸಸ್ಯ ರೋಗ ವರದಿ',
    fieldFarmerName: 'ರೈತರ ಹೆಸರು',
    fieldCropName: 'ಬೆಳೆಯ ಹೆಸರು',
    fieldDisease: 'ಪತ್ತೆಯಾದ ರೋಗ / ಆರೋಗ್ಯ ಸ್ಥಿತಿ',
    fieldConfidence: 'ಎಐ ಮುನ್ಸೂಚನೆ ವಿಶ್ವಾಸಾರ್ಹತೆ',
    fieldDate: 'ರೋಗ ನಿರ್ಣಯದ ದಿನಾಂಕ',
    statusHealthyLabel: 'ಆರೋಗ್ಯಕರ ಬೆಳೆ',
    statusHealthyText: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಎಲೆಯ ಫೋಟೋದಲ್ಲಿ ರೋಗದ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
    statusDiseaseText: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಎಲೆಯ ಫೋಟೋದಲ್ಲಿ ಸಂಭಾವ್ಯ ರೋಗದ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ.',
    uncertainWarningTitle: 'ದಯವಿಟ್ಟು ಕೃಷಿ ತಜ್ಞರಿಂದ ದೃಢೀಕರಣ ಪಡೆಯಿರಿ',
    uncertainWarningBody:
      'ಸಂಭಾವ್ಯ ರೋಗ ಪತ್ತೆಯಾಗಿದೆ – ಕೃಷಿ ತಜ್ಞರಿಂದ ದೃಢೀಕರಣ ಪಡೆಯಲು ಶಿಫಾರಸು ಮಾಡಲಾಗುತ್ತದೆ.',
    reuploadWarningBody:
      'ಫೋಟೋ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲದ ಕಾರಣ ನಿಖರವಾಗಿ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬೆಳಕಿನಲ್ಲಿ ಸ್ಪಷ್ಟ ಎಲೆ ಫೋಟೋ ತೆಗೆದು ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    photoHeadingSingle: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಸಸ್ಯದ ಛಾಯಾಚಿತ್ರ',
    photoHeadingMulti: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಸಸ್ಯದ ಛಾಯಾಚಿತ್ರಗಳು',
    photoCaptionPrefix: 'ಚಿತ್ರ',
    summaryHeading: 'ಸರಳ ರೋಗ ನಿರ್ಣಯದ ಸಾರಾಂಶ',
    summaryHealthyTpl:
      '{date} ರಂದು ನೀಡಿದ ಫೋಟೋದ ಪ್ರಕಾರ ನಿಮ್ಮ {crop} ಎಲೆ ಆರೋಗ್ಯಕರವಾಗಿದೆ. ಬೆಳೆಯನ್ನು ಬಲವಾಗಿ ಇರಿಸಲು ನಿಯಮಿತ ನೀರು, ಸ್ವಚ್ಛ ಹೊಲ ಮತ್ತು ವಾರಕ್ಕೊಮ್ಮೆ ತಪಾಸಣೆ ಮುಂದುವರಿಸಿ.',
    summaryDiseaseHighTpl:
      'ನಿಮ್ಮ {crop} ಸಸ್ಯದ ಫೋಟೋದಲ್ಲಿ {disease} ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ (ವಿಶ್ವಾಸಾರ್ಹತೆ: {conf}). ಪುಟ ೨ ರಲ್ಲಿರುವ ಲಕ್ಷಣಗಳನ್ನು ಹೊಲದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಪುಟ ೩ ರ ಸುರಕ್ಷಿತ ಕ್ರಮಗಳನ್ನು ಅನುಸರಿಸಿ.',
    summaryDiseaseLowTpl:
      'ನಿಮ್ಮ {crop} ಸಸ್ಯದ ಫೋಟೋದಲ್ಲಿ {disease} ಸಂಭಾವ್ಯ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ (ವಿಶ್ವಾಸಾರ್ಹತೆ: {conf}). ಈ ಫಲಿತಾಂಶ ಪೂರ್ಣ ಖಚಿತವಾಗಿಲ್ಲದ ಕಾರಣ ಪ್ರಮುಖ ಕ್ರಮ ಕೈಗೊಳ್ಳುವ ಮೊದಲು ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರಿಂದ ದೃಢೀಕರಿಸಿ.',
    summaryReuploadTpl:
      'ನಿಮ್ಮ {crop} ಫೋಟೋದಿಂದ ರೋಗವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಹಗಲು ಬೆಳಕಿನಲ್ಲಿ ರೋಗಪೀಡಿತ ಎಲೆಯ ಸ್ಪಷ್ಟ ಫೋಟೋ ನೀಡಿ ಅಥವಾ ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    guideStripTitle: 'ಈ ಸಲಹಾ ವರದಿಯ ವಿವರಗಳು',
    guideStripItems: [
      'ಪುಟ ೨: ರೋಗದ ಲಕ್ಷಣಗಳು, ಕಾರಣಗಳು ಮತ್ತು ಹರಡುವಿಕೆ',
      'ಪುಟ ೩: ಕ್ರಮಬದ್ಧ ಚಿಕಿತ್ಸೆ ಮತ್ತು ಸಾವಯವ ಆಯ್ಕೆಗಳು',
      'ಪುಟ ೪: ಭವಿಷ್ಯದ ತಡೆಗಟ್ಟುವಿಕೆ ಮತ್ತು ತಜ್ಞರ ಸಂಪರ್ಕ',
    ],

    // Page 2 labels
    page2Badge: 'ಪುಟ ೨  •  ರೋಗದ ಮಾಹಿತಿ',
    page2Title: 'ಈ ಬೆಳೆ ಸ್ಥಿತಿಯ ಸರಳ ವಿವರಣೆ',
    page2Subtitle: 'ಹೊಲದಲ್ಲಿ ಗಮನಿಸಬೇಕಾದ ಲಕ್ಷಣಗಳು, ಸಾಮಾನ್ಯ ಕಾರಣಗಳು ಮತ್ತು ರೋಗ ಹರಡುವ ವಿಧಾನ.',
    labelAffectedCrop: 'ಪೀಡಿತ ಬೆಳೆ',
    labelConditionName: 'ರೋಗ / ಸ್ಥಿತಿಯ ಹೆಸರು',
    labelMainCause: 'ಸಾಮಾನ್ಯ ಕಾರಣದ ವಿಧ',
    symptomsHeading: 'ಗಮನಿಸಬೇಕಾದ ರೋಗ ಲಕ್ಷಣಗಳು',
    causesHeading: 'ಸಾಮಾನ್ಯ ಕಾರಣಗಳು',
    conditionsHeading: 'ರೋಗ ಬೆಳೆಯಲು ಅನುಕೂಲಕರ ಪರಿಸ್ಥಿತಿಗಳು',
    spreadHeading: 'ರೋಗ ಹರಡುವ ವಿಧಾನ',
    healthyInfoTitle: 'ಆರೋಗ್ಯಕರ ಬೆಳೆಯ ಲಕ್ಷಣಗಳು',
    healthyInfoBody:
      'ನಿಮ್ಮ ಸಸ್ಯದ ಎಲೆಗಳು ಯಾವುದೇ ಸ್ಪಷ್ಟ ಕಲೆ, ಬಾಡುವಿಕೆ ಅಥವಾ ಬೂಜಿಲ್ಲದೆ ಆರೋಗ್ಯಕರ ಹಸಿರು ಬಣ್ಣದಲ್ಲಿವೆ. ವಾರಕ್ಕೊಮ್ಮೆ ಎಲೆಯ ಮೇಲ್ಭಾಗ ಮತ್ತು ಕೆಳಭಾಗವನ್ನು ಪರಿಶೀಲಿಸಿ.',
    conditionsFallback: [
      'ತೇವಾಂಶ, ಮಳೆ, ದಟ್ಟ ಮಂಜು ಅಥವಾ ಹವಾಮಾನ ಬದಲಾಗುವ ಸಮಯದಲ್ಲಿ ಬೆಳೆಯನ್ನು ಹೆಚ್ಚು ಬಾರಿ ಪರಿಶೀಲಿಸಿ.',
      'ದಟ್ಟವಾದ ಗಿಡಗಳು, ರಾತ್ರಿ ಹೊತ್ತಿನಲ್ಲಿ ಒದ್ದೆಯಾದ ಎಲೆಗಳು ಮತ್ತು ಕಳಪೆ ನೀರು ಹರಿವು ರೋಗವನ್ನು ಹೆಚ್ಚಿಸಬಹುದು.',
    ],
    spreadFallback:
      'ಅನೇಕ ಬೆಳೆ ರೋಗಗಳು ಮಳೆಯ ಹನಿಗಳು, ಗಾಳಿ, ಉಪಕರಣಗಳ ಮೇಲಿನ ಮಣ್ಣು ಅಥವಾ ರೋಗಪೀಡಿತ ಸಸ್ಯಗಳ ಸಂಪರ್ಕದಿಂದ ಹರಡುತ್ತವೆ.',

    // Page 3 labels
    page3Badge: 'ಪುಟ ೩  •  ಚಿಕಿತ್ಸೆ ಮತ್ತು ನಿರ್ವಹಣೆ',
    page3Title: 'ನಿಮ್ಮ ಹೊಲದಲ್ಲಿ ಕೈಗೊಳ್ಳಬೇಕಾದ ಕ್ರಮಗಳು',
    page3Subtitle: 'ಅನಧಿಕೃತ ರಾಸಾಯನಿಕ ಪ್ರಮಾಣವನ್ನು ಊಹಿಸದೆ ಸುರಕ್ಷಿತವಾಗಿ ಬೆಳೆ ನಿರ್ವಹಿಸುವ ಹಂತ-ಹಂತದ ಮಾರ್ಗದರ್ಶನ.',
    immediateHeading: 'ರೈತರು ತಕ್ಷಣ ಕೈಗೊಳ್ಳಬೇಕಾದ ಕ್ರಮಗಳು',
    managementHeading: 'ರೋಗ ನಿರ್ವಹಣಾ ಅಭ್ಯಾಸಗಳು',
    organicHeading: 'ಸಾವಯವ ಮತ್ತು ಜೈವಿಕ ಆಯ್ಕೆಗಳು',
    recommendedPrevHeading: 'ಶಿಫಾರಸು ಮಾಡಲಾದ ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳು',
    safetyReminderHeading: 'ಪ್ರಮುಖ ಸುರಕ್ಷತಾ ಸೂಚನೆ',
    safetyDefaultNotice:
      'ಯಾವುದೇ ಕೃಷಿ ಉತ್ಪನ್ನವನ್ನು ಬಳಸುವ ಮೊದಲು ಪ್ಯಾಕೇಜ್ ಲೇಬಲ್‌ನ ಸೂಚನೆಗಳನ್ನು ಓದಿ ಅನುಸರಿಸಿ. ನಿಮ್ಮ ಜಿಲ್ಲೆಗೆ ಸೂಕ್ತವಾದ ಅಧಿಕೃತ ಔಷಧ ಮತ್ತು ಪ್ರಮಾಣಕ್ಕಾಗಿ ಕೃಷಿ ಅಧಿಕಾರಿ ಅಥವಾ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರವನ್ನು (ಕೆವಿಕೆ) ಸಂಪರ್ಕಿಸಿ.',
    immediateHealthySteps: [
      'ವಿಶೇಷವಾಗಿ ಮಳೆ ಅಥವಾ ಮಂಜಿನ ನಂತರ ವಾರಕ್ಕೊಮ್ಮೆ ಎಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
      'ಸಂಜೆ ವೇಳೆ ಎಲೆಗಳನ್ನು ನೆನೆಸದೆ ಬೆಳಿಗ್ಗೆ ಸಸ್ಯದ ಬುಡಕ್ಕೆ ನೀರು ಕೊಡಿ.',
      'ಗಾಳಿಯಾಡುವಂತೆ ಗಿಡಗಳ ಸುತ್ತಲಿನ ಕಳೆಗಳು ಮತ್ತು ಬಿದ್ದ ಎಲೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.',
    ],
    immediateUncertainSteps: [
      'ಪೀಡಿತ ಎಲೆಗಳ ಮೇಲ್ಭಾಗ ಮತ್ತು ಕೆಳಭಾಗದ ೨ ಅಥವಾ ೩ ಸ್ಪಷ್ಟ ಫೋಟೋಗಳನ್ನು ಹಗಲು ಬೆಳಕಿನಲ್ಲಿ ತೆಗೆಯಿರಿ.',
      'ಕೃಷಿ ತಜ್ಞರು ದೃಢೀಕರಿಸುವವರೆಗೂ ತಿಳಿಯದ ರಾಸಾಯನಿಕಗಳನ್ನು ಸಿಂಪಡಿಸಬೇಡಿ.',
      'ರೋಗ ಹರಡುತ್ತಿದೆಯೇ ಎಂದು ನೋಡಲು ಹೆಚ್ಚು ಹಾನಿಗೊಳಗಾದ ಗಿಡಗಳನ್ನು ಗಮನದಲ್ಲಿಡಿ.',
    ],
    manageNoExtraFallback:
      'ಪೀಡಿತ ಗಿಡಗಳನ್ನು ಹತ್ತಿರದಿಂದ ಗಮನಿಸಿ, ಹೆಚ್ಚು ಹಾನಿಗೊಳಗಾದ ಎಲೆಗಳನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ತೆಗೆದುಹಾಕಿ ಮತ್ತು ಸಮಸ್ಯೆ ಹೆಚ್ಚಾದರೆ ಸ್ಥಳೀಯ ಕೃಷಿ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',

    // Page 4 labels
    page4Badge: 'ಪುಟ ೪  •  ರೋಗ ತಡೆಗಟ್ಟುವಿಕೆ ಮತ್ತು ರೈತರ ಮಾರ್ಗದರ್ಶನ',
    page4Title: 'ಭವಿಷ್ಯದ ರಕ್ಷಣೆ ಮತ್ತು ತಜ್ಞರ ಬೆಂಬಲ',
    page4Subtitle: 'ಬೆಳೆ ಆರೈಕೆ, ನೀರಾವರಿ ಸ್ವಚ್ಛತೆ ಮತ್ತು ಕೃಷಿ ತಜ್ಞರನ್ನು ಯಾವಾಗ ಸಂಪರ್ಕಿಸಬೇಕು ಎಂಬ ಮಾಹಿತಿ.',
    futurePrevHeading: 'ಭವಿಷ್ಯದಲ್ಲಿ ಈ ರೋಗವನ್ನು ತಡೆಗಟ್ಟುವ ವಿಧಾನ',
    fieldCareHeading: 'ಬೆಳೆ ಆರೈಕೆ, ನೀರಾವರಿ ಮತ್ತು ಹೊಲದ ಸ್ವಚ್ಛತೆ',
    fieldCareItems: [
      'ಎಲೆಗಳು ಬಿಸಿಲಿನಲ್ಲಿ ಬೇಗನೆ ಒಣಗಲು ಬೆಳಿಗ್ಗೆ ಸಮಯದಲ್ಲಿ ಸಸ್ಯದ ಬೇರಿನ ಬಳಿ ನೀರು ಕೊಡಿ.',
      'ಗಿಡಗಳ ನಡುವೆ ಸರಿಯಾದ ಅಂತರ ಮತ್ತು ಆಧಾರ ನೀಡಿ ಗಾಳಿಯಾಡಲು ವ್ಯವಸ್ಥೆ ಮಾಡಿ.',
      'ಪೀಡಿತ ಹೊಲದಲ್ಲಿ ಕೆಲಸ ಮಾಡಿದ ನಂತರ ಕತ್ತರಿ, ಕುಡಗೋಲು ಮತ್ತು ಬುಟ್ಟಿಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.',
      'ಹೊಲದಲ್ಲಿ ಕಳೆಗಳನ್ನು ನಿಯಂತ್ರಿಸಿ ಮತ್ತು ಕೊಯ್ಲಿನ ನಂತರ ಹಳೆಯ ಬೆಳೆ ಅವಶೇಷಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ.',
    ],
    futurePrevFallback: [
      'ನಿಮ್ಮ ಪ್ರದೇಶಕ್ಕೆ ಸೂಕ್ತವಾದ ಆರೋಗ್ಯಕರ, ಪ್ರಮಾಣಿತ ಬೀಜಗಳು ಮತ್ತು ರೋಗ ನಿರೋಧಕ ತಳಿಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      'ಮಣ್ಣಿನಲ್ಲಿ ರೋಗ ಸಂಗ್ರಹವಾಗದಂತೆ ಪ್ರತಿ ಋತುವಿನಲ್ಲಿ ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ.',
      'ಸಮಸ್ಯೆ ಹರಡುವ ಮೊದಲು ಸಸಿಗಳು ಮತ್ತು ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ.',
    ],
    whenExpertHeading: 'ಕೃಷಿ ತಜ್ಞರನ್ನು ಯಾವಾಗ ಸಂಪರ್ಕಿಸಬೇಕು',
    whenExpertItems: [
      'ವರದಿಯು ಕಡಿಮೆ ವಿಶ್ವಾಸಾರ್ಹತೆ ಅಥವಾ ಅನಿಶ್ಚಿತ ಫಲಿತಾಂಶ ತೋರಿಸಿದರೆ ಅಥವಾ ನಿಮಗೆ ಸಂಶಯವಿದ್ದರೆ.',
      'ಕಲೆಗಳು, ಹಳದಿ ಬಣ್ಣ, ಕೊಳೆತ ಅಥವಾ ಬಾಡುವಿಕೆ ಹತ್ತಿರದ ಎಲೆಗಳು, ಕಾಂಡಗಳು ಅಥವಾ ಕಾಯಿಗಳಿಗೆ ವೇಗವಾಗಿ ಹರಡಿದರೆ.',
      'ಹಾನಿಗೊಳಗಾದ ಎಲೆಗಳನ್ನು ತೆಗೆದು ನೀರು ಹಾಗೂ ಅಂತರ ಸುಧಾರಿಸಿದ ನಂತರವೂ ಸಮಸ್ಯೆ ಮುಂದುವರಿದರೆ.',
      'ಅನುಮೋದಿತ ರಾಸಾಯನಿಕಗಳು, ಸುರಕ್ಷಿತ ಪ್ರಮಾಣ ಅಥವಾ ಕೊಯ್ಲಿನ ಕಾಯುವ ಅವಧಿಯ ಮಾಹಿತಿ ಬೇಕಾದರೆ.',
    ],
    whenExpertSampleTip:
      'ಸಲಹೆ: ಕೃಷಿ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡುವಾಗ ಆರಂಭಿಕ ಮತ್ತು ಬೆಳೆಯುತ್ತಿರುವ ಲಕ್ಷಣಗಳಿರುವ ೩ ರಿಂದ ೫ ತಾಜಾ ಎಲೆಗಳನ್ನು ಸ್ವಚ್ಛ ಕಾಗದದ ಚೀಲದಲ್ಲಿ ತೆಗೆದುಕೊಂಡು ಹೋಗಿ.',
    kvkHeading: 'ಸ್ಥಳೀಯ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (ಕೆವಿಕೆ) ಮಾರ್ಗದರ್ಶನ',
    kvkFallback:
      'ನಿಮ್ಮ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (ಕೆವಿಕೆ), ಜಿಲ್ಲಾ ತೋಟಗಾರಿಕೆ ಕಚೇರಿ ಅಥವಾ ಕೃಷಿ ವಿಸ್ತರಣಾ ಅಧಿಕಾರಿಯನ್ನು ತಾಜಾ ಎಲೆಯ ಮಾದರಿಗಳೊಂದಿಗೆ ಭೇಟಿ ಮಾಡಿ ದೃಢೀಕೃತ ಸಲಹೆ ಪಡೆಯಿರಿ.',
    sourceLineLabel: 'ಆಧಾರ ಮಾರ್ಗದರ್ಶನ',
    disclaimerHeading: 'ಈ ವರದಿಯ ಬಗ್ಗೆ ಪ್ರಮುಖ ಸೂಚನೆ',
    disclaimerBody:
      'ಈ ವರದಿಯು ರೈತರಿಗೆ ಸಂಭಾವ್ಯ ಬೆಳೆ ಸಮಸ್ಯೆಗಳನ್ನು ಆರಂಭದಲ್ಲಿಯೇ ಗುರುತಿಸಲು ಸಹಾಯ ಮಾಡುವ ಎಐ-ಆಧಾರಿತ ನಿರ್ಧಾರ ಸಹಾಯಕ ಮಾರ್ಗದರ್ಶಿಯಾಗಿದೆ. ಇದು ಕೃಷಿ ತಜ್ಞರ ನೇರ ಹೊಲ ತಪಾಸಣೆ ಅಥವಾ ದೃಢೀಕರಣಕ್ಕೆ ಬದಲಿಯಲ್ಲ.',
  },
};

let cachedFontsPromise = null;

function resolvePdfMakeInstance(mod) {
  if (mod && typeof mod.createPdf === 'function') return mod;
  if (mod && mod.default && typeof mod.default.createPdf === 'function') return mod.default;
  if (typeof window !== 'undefined' && window.pdfMake && typeof window.pdfMake.createPdf === 'function') {
    return window.pdfMake;
  }
  throw new Error('Failed to resolve pdfMake browser module.');
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  const parts = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    parts.push(String.fromCharCode(...slice));
  }
  return btoa(parts.join(''));
}

async function loadBrowserFonts(pdfMake) {
  if (!cachedFontsPromise) {
    cachedFontsPromise = (async () => {
      const baseUrl =
        (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/';
      const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
      const entries = Object.entries(FONT_FILES);
      const buffers = await Promise.all(
        entries.map(async ([vfsName, fileName]) => {
          const response = await fetch(`${normalizedBase}fonts/${fileName}`);
          if (!response.ok) {
            throw new Error(`Could not load PDF font ${fileName} (HTTP ${response.status})`);
          }
          const arrayBuffer = await response.arrayBuffer();
          return [vfsName, arrayBufferToBase64(arrayBuffer)];
        })
      );
      return Object.fromEntries(buffers);
    })();
  }

  const vfs = await cachedFontsPromise;
  pdfMake.addVirtualFileSystem(vfs);
  pdfMake.setFonts(FONT_DEFINITIONS);
}

/**
 * Formats a Date cleanly in pure English or pure Kannada.
 */
export function formatReportTimestamp(dateInput, language = 'en') {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput || Date.now());
  const validDate = Number.isNaN(date.getTime()) ? new Date() : date;

  const day = String(validDate.getDate()).padStart(2, '0');
  const year = validDate.getFullYear();

  if (language === 'kn') {
    const monthKn = KANNADA_MONTHS[validDate.getMonth()] || '';
    return `${day} ${monthKn} ${year}`;
  }

  const monthEn = ENGLISH_MONTHS[validDate.getMonth()] || '';
  return `${day} ${monthEn} ${year}`;
}

/**
 * Builds a clean farmer-friendly PDF download filename without internal project codes.
 */
export function buildPdfFilename(analysisResult, language = 'en') {
  const langKey = language === 'kn' ? 'kn' : 'en';
  const langSuffix = langKey === 'kn' ? 'Kannada' : 'English';
  const enBundle = analysisResult?.translations?.en || {};
  const decisionEn = enBundle.decision || analysisResult?.decision || {};
  const perImgPred = analysisResult?.per_image_evaluations?.[0]?.prediction || {};

  let rawCrop =
    enBundle.crop ||
    decisionEn.crop ||
    perImgPred.crop ||
    analysisResult?.crop ||
    'Crop';

  let rawDisease =
    enBundle.disease ||
    decisionEn.disease_category ||
    perImgPred.disease_name ||
    analysisResult?.disease ||
    'Diagnosis';

  if (/[^\x20-\x7E]/.test(String(rawCrop)) && perImgPred.crop) {
    rawCrop = perImgPred.crop;
  }
  if (/[^\x20-\x7E]/.test(String(rawDisease)) && perImgPred.disease_name) {
    rawDisease = perImgPred.disease_name;
  }

  const sanitizePart = (val, fallback) => {
    const cleaned = String(val || '')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/[^A-Za-z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join('_');
    return cleaned || fallback;
  };

  return `PlantAI_Farmer_Report_${sanitizePart(rawCrop, 'Crop')}_${sanitizePart(
    rawDisease,
    'Advisory'
  )}_${langSuffix}.pdf`;
}

function normalizeConfidencePct(val) {
  if (typeof val !== 'number' || Number.isNaN(val)) return null;
  const pct = val <= 1.0 ? val * 100 : val;
  return Math.min(100, Math.max(0, pct));
}

function sanitizePdfText(text, { trimEdges = true } = {}) {
  if (text === null || text === undefined) return '';
  const cleaned = String(text)
    // Normalize rare stray Telugu syllable inside backend Kannada text ('ಬೂజు' -> 'ಬೂಜು')
    .replace(/\u0C1C\u0C41/g, '\u0C9C\u0CC1')
    // Strip variation selectors & emoji blocks lacking glyphs in NotoSans TTF
    .replace(/[\uFE00-\uFE0F]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/[\u2600-\u27BF]/g, '')
    .replace(/\s+/g, ' ');
  return trimEdges ? cleaned.trim() : cleaned;
}

function localizeSystemPhrasesInKannada(text, lang) {
  if (!text || lang !== 'kn') return text;
  return text
    .replace(/\bKVK\b/g, 'ಕೆವಿಕೆ')
    .replace(/\bICAR\b/g, 'ಐಸಿಎಆರ್')
    .replace(/\bIIHR\b/g, 'ಐಐಎಚ್ಆರ್')
    .replace(/\bUAS\b/g, 'ಯುಎಎಸ್')
    .replace(/\bIPM\b/g, 'ಸಮಗ್ರ ಕೀಟ ನಿರ್ವಹಣೆ');
}

function hasTechnicalJargon(text) {
  return /efficientnet|softmax|multi-agent|multi agent|pipeline|component\s+\d|laplacian|neural|prj-17|chlorosis index|homogeneity|variance/i.test(
    String(text || '')
  );
}

function markdownToRuns(rawText, baseStyle = {}, lang = 'en') {
  const cleaned = localizeSystemPhrasesInKannada(
    sanitizePdfText(rawText, { trimEdges: true }),
    lang
  );
  if (!cleaned) return '';

  const tokens = parseInlineMarkdownTokens(cleaned);
  if (!tokens || tokens.length === 0) {
    return { text: stripRawMarkdownSymbols(cleaned), ...baseStyle };
  }

  return tokens.map((token) => {
    const t = localizeSystemPhrasesInKannada(
      sanitizePdfText(token.text, { trimEdges: false }),
      lang
    );
    if (token.type === 'bold' || token.type === 'code') {
      return { text: t, bold: true, ...baseStyle };
    }
    return { text: t, ...baseStyle };
  });
}

function localizeCropName(rawCrop, lang) {
  if (!rawCrop) return lang === 'kn' ? 'ಬೆಳೆ' : 'Crop';
  const clean = String(rawCrop).trim();
  const mapped =
    CROP_NAMES_MAP?.[lang]?.[clean] ||
    CROP_NAMES_MAP?.[lang]?.[clean.replace(/\s+/g, '_')];
  return mapped || clean.replace(/_/g, ' ');
}

function localizeDiseaseName(rawDisease, isHealthy, lang) {
  if (isHealthy) {
    return lang === 'kn' ? 'ಆರೋಗ್ಯಕರ ಬೆಳೆ' : 'Healthy Plant';
  }
  if (!rawDisease) return lang === 'kn' ? 'ಅಸ್ಪಷ್ಟ ಸ್ಥಿತಿ' : 'Unclear Condition';
  const clean = String(rawDisease).trim();
  const mapped =
    DISEASE_NAMES_MAP?.[lang]?.[clean] ||
    DISEASE_NAMES_MAP?.[lang]?.[clean.replace(/\s+/g, '_')];
  return mapped || clean.replace(/_/g, ' ');
}

function normalizeList(value) {
  if (!value) return [];
  const rawArr = Array.isArray(value) ? value : [value];
  return rawArr
    .map((x) => sanitizePdfText(x))
    .filter((x) => Boolean(x) && !hasTechnicalJargon(x));
}

function splitCausesAndConditions(rawText, lang) {
  const cleaned = sanitizePdfText(rawText);
  if (!cleaned) return { causes: [], conditions: [] };

  const sentences = cleaned
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    return { causes: [cleaned], conditions: [] };
  }

  const condRegex =
    lang === 'kn'
      ? /ತಾಪಮಾನ|ತೇವಾಂಶ|ಮಳೆ|ಮಂಜು|ಅನುಕೂಲಕರ|ಹವಾಮಾನ|ಸೆಲ್ಸಿಯಸ್/
      : /favou?red|thrives|encouraged|temperature|humidity|weather|wet|foggy|rain|dew/i;

  const causes = [];
  const conditions = [];
  for (const s of sentences) {
    if (condRegex.test(s)) conditions.push(s);
    else causes.push(s);
  }
  if (causes.length === 0) return { causes: [sentences[0]], conditions: sentences.slice(1) };
  return { causes, conditions };
}

function simplifyPathogenLabel(rawPathogen, lang) {
  const clean = sanitizePdfText(rawPathogen);
  if (!clean) return '';
  if (lang === 'kn') {
    if (clean.includes('ಶಿಲೀಂಧ್ರ')) return 'ಶಿಲೀಂಧ್ರ (ಫಂಗಲ್ ಸೋಂಕು)';
    if (clean.includes('ಬ್ಯಾಕ್ಟೀರಿಯಾ')) return 'ಬ್ಯಾಕ್ಟೀರಿಯಾ ಸೋಂಕು';
    if (clean.includes('ವೈರಸ್')) return 'ವೈರಸ್ ಸೋಂಕು';
    if (clean.includes('ನುಸಿ') || clean.includes('ಕೀಟ')) return 'ಕೀಟ / ನುಸಿ ಬಾಧೆ';
    return clean;
  }
  const lower = clean.toLowerCase();
  if (lower.includes('oomycete')) return 'Water-mold / Fungus-like infection (Phytophthora infestans)';
  if (lower.includes('fungus') || lower.includes('fungal')) return `Fungal infection (${clean.replace(/\(fungus\)/i, '').trim()})`;
  if (lower.includes('bacteria')) return `Bacterial infection (${clean.replace(/\(bacteria\)/i, '').trim()})`;
  if (lower.includes('virus')) return `Viral infection (${clean.replace(/\(virus\)/i, '').trim()})`;
  if (lower.includes('mite') || lower.includes('pest')) return `Pest / Mite damage (${clean})`;
  return clean;
}

function extractReportState(analysisResult, lang, farmerNameOverride) {
  const safeResult = analysisResult || {};
  const bundle =
    safeResult.translations?.[lang] ||
    (safeResult.language === lang ? safeResult : null) ||
    safeResult.translations?.en ||
    safeResult;

  const decision = bundle?.decision || safeResult.decision || {};
  const advisory = bundle?.advisory || safeResult.advisory || {};
  const primaryPred = safeResult.per_image_evaluations?.[0]?.prediction || {};

  const isHealthy = Boolean(decision.is_healthy ?? primaryPred.is_healthy);
  const needsReupload = Boolean(
    decision.needs_reupload || decision.decision === 'request_another_image'
  );
  const rawUnc = String(decision.uncertainty_level || '').toLowerCase();

  const confidenceRaw =
    decision.confidence_level !== undefined
      ? decision.confidence_level
      : primaryPred.confidence;
  const confidencePct = normalizeConfidencePct(confidenceRaw);
  const isUncertain =
    needsReupload ||
    rawUnc === 'high' ||
    rawUnc === 'moderate' ||
    decision.decision === 'uncertain_result' ||
    (confidencePct !== null && confidencePct < 75);

  const cropName = sanitizePdfText(
    decision.crop_localized ||
      bundle?.crop ||
      decision.crop ||
      localizeCropName(primaryPred.crop, lang)
  );

  const mappedDiseaseEn =
    lang === 'en' && primaryPred.disease_name
      ? DISEASE_NAMES_MAP?.en?.[primaryPred.disease_name]
      : null;

  const diseaseName = sanitizePdfText(
    needsReupload
      ? lang === 'kn'
        ? 'ಸ್ಪಷ್ಟ ಎಲೆ ಫೋಟೋ ಅಗತ್ಯವಿದೆ'
        : 'Clearer Leaf Photo Needed'
      : mappedDiseaseEn ||
          decision.disease_category_localized ||
          bundle?.disease ||
          decision.disease_category ||
          localizeDiseaseName(primaryPred.disease_name, isHealthy, lang)
  );

  const candidateFarmerName = sanitizePdfText(
    farmerNameOverride || safeResult.farmer_name || ''
  );

  return {
    farmerName: candidateFarmerName || null,
    cropName,
    diseaseName,
    isHealthy,
    needsReupload,
    isUncertain,
    confidencePct,
    confidenceText:
      confidencePct !== null ? `${confidencePct.toFixed(1)}%` : lang === 'kn' ? 'ಲಭ್ಯವಿಲ್ಲ' : 'Not available',
    advisory,
    pathogenLabel: simplifyPathogenLabel(advisory.pathogen, lang),
    symptoms: normalizeList(advisory.symptoms),
    causesRaw: sanitizePdfText(advisory.causes_and_conditions || ''),
    spreadText: sanitizePdfText(advisory.spread_and_transmission || ''),
    managementSteps: normalizeList(advisory.cultural_management),
    organicSteps: normalizeList(advisory.organic_biological_methods),
    preventionSteps: normalizeList(advisory.preventative_measures),
    kvkText: sanitizePdfText(advisory.expert_consultation_guidance || ''),
    safetyNotice: sanitizePdfText(
      advisory.safety_notice_localized || advisory.safety_notice || ''
    ),
    sourceInstitution: sanitizePdfText(
      localizeSystemPhrasesInKannada(advisory.source_institution || '', lang)
    ),
  };
}

function buildLeafEmblemSvg() {
  return `<svg width="46" height="46" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="60" height="60" rx="14" fill="#087A45" stroke="#A3E635" stroke-width="2.5"/>
    <path d="M18 45 C18 24, 34 15, 48 16 C47 33, 38 46, 20 46 Z" fill="#A3E635"/>
    <path d="M21 45 C29 36, 36 27, 45 19" stroke="#064E32" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <circle cx="45" cy="19" r="3.2" fill="#FFFFFF"/>
  </svg>`;
}

function buildConfidenceBarSvg(pct, isUncertain, isHealthy) {
  const safePct = pct === null ? 0 : Math.max(2, Math.min(100, pct));
  const fillCol = isUncertain ? '#D97706' : isHealthy ? '#16A34A' : '#087A45';
  const fillW = Math.round((safePct / 100) * 240);
  return `<svg width="240" height="11" viewBox="0 0 240 11" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="240" height="11" rx="5.5" fill="#DCE9DF"/>
    <rect x="0" y="0" width="${fillW}" height="11" rx="5.5" fill="${fillCol}"/>
  </svg>`;
}

function buildPageBanner(badge, title, subtitle, accentColor = PALETTE.emerald) {
  return {
    margin: [0, 0, 0, 8],
    unbreakable: true,
    table: {
      widths: [6, '*'],
      body: [
        [
          { text: '', fillColor: accentColor, border: [false, false, false, false] },
          {
            stack: [
              {
                text: badge,
                fontSize: 7.4,
                bold: true,
                color: accentColor,
                margin: [0, 0, 0, 1.5],
              },
              {
                text: title,
                fontSize: 14.8,
                bold: true,
                color: PALETTE.forest,
                margin: [0, 0, 0, 1.5],
              },
              subtitle
                ? { text: subtitle, fontSize: 8.8, color: PALETTE.textMuted }
                : { text: '' },
            ],
            fillColor: PALETTE.lightGreen,
            margin: [11, 6, 11, 6],
            border: [false, false, false, false],
          },
        ],
      ],
    },
    layout: {
      defaultBorder: false,
      paddingLeft: () => 0,
      paddingRight: () => 0,
      paddingTop: () => 0,
      paddingBottom: () => 0,
    },
  };
}

function buildAdvisoryBox({
  title,
  paragraphs = [],
  bullets = [],
  ordered = [],
  lang = 'en',
  bg = PALETTE.white,
  headerBg = PALETTE.softGreen,
  accent = PALETTE.emerald,
  border = PALETTE.borderLight,
  compact = false,
  unbreakable = true,
}) {
  const lh = lang === 'kn' ? (compact ? 1.32 : 1.42) : compact ? 1.24 : 1.32;
  const fs = compact ? 9.0 : 9.7;
  const itemGap = compact ? 2 : 3.8;
  const stack = [];

  for (const p of paragraphs) {
    if (!p) continue;
    stack.push({
      text: markdownToRuns(p, { fontSize: fs, color: PALETTE.textBody }, lang),
      lineHeight: lh,
      margin: [0, 0, 0, bullets.length || ordered.length ? 3 : 1.5],
    });
  }

  if (ordered.length > 0) {
    stack.push({
      ol: ordered.map((item) => ({
        text: markdownToRuns(item, { fontSize: fs, color: PALETTE.textBody }, lang),
        lineHeight: lh,
        margin: [0, 0, 0, itemGap],
      })),
      margin: [4, 1, 0, 1],
    });
  }

  if (bullets.length > 0) {
    stack.push({
      ul: bullets.map((item) => ({
        text: markdownToRuns(item, { fontSize: fs, color: PALETTE.textBody }, lang),
        lineHeight: lh,
        margin: [0, 0, 0, itemGap],
      })),
      margin: [4, 1, 0, 1],
    });
  }

  if (stack.length === 0) return null;

  return {
    margin: [0, 0, 0, compact ? 6.5 : 9.5],
    unbreakable,
    table: {
      widths: ['*'],
      body: [
        [
          {
            text: title,
            bold: true,
            fontSize: compact ? 10.0 : 10.9,
            color: accent === PALETTE.warnDark ? PALETTE.warnDark : PALETTE.forest,
            fillColor: headerBg,
            margin: compact ? [10, 4.2, 10, 4.2] : [12, 6, 12, 6],
          },
        ],
        [
          {
            stack,
            fillColor: bg,
            margin: compact ? [10, 5.2, 10, 4.8] : [12, 7.5, 12, 7],
          },
        ],
      ],
    },
    layout: {
      hLineWidth: () => 0.75,
      vLineWidth: (i) => (i === 0 ? 3.5 : 0.75),
      hLineColor: () => border,
      vLineColor: (i) => (i === 0 ? accent : border),
    },
  };
}

function buildPage1(state, labels, lang, timestampStr, leafThumbnails) {
  const lh = lang === 'kn' ? 1.46 : 1.34;
  const blocks = [];

  // Forest-Green Branded Masthead
  blocks.push({
    margin: [0, 0, 0, 10],
    table: {
      widths: [56, '*'],
      body: [
        [
          {
            svg: buildLeafEmblemSvg(),
            fillColor: PALETTE.forest,
            margin: [13, 11, 0, 11],
            border: [false, false, false, false],
          },
          {
            stack: [
              {
                text: `${labels.brandName}  •  ${labels.brandTagline}`,
                fontSize: 8.3,
                bold: true,
                color: PALETTE.lime,
                margin: [0, 0, 0, 2],
              },
              {
                text: labels.reportTitle,
                fontSize: lang === 'kn' ? 13.8 : 14.2,
                bold: true,
                color: PALETTE.white,
                lineHeight: 1.2,
                margin: [0, 0, 0, 2.5],
              },
              {
                text: labels.reportSubtitle,
                fontSize: 8.4,
                color: PALETTE.lightGreen,
                lineHeight: 1.25,
              },
            ],
            fillColor: PALETTE.forest,
            margin: [6, 10, 14, 10],
            border: [false, false, false, false],
          },
        ],
      ],
    },
    layout: { defaultBorder: false },
  });

  // Key Farmer Diagnosis Facts Table (only honest available values)
  const factRows = [];
  if (state.farmerName) {
    factRows.push([
      { text: labels.fieldFarmerName, bold: true, color: PALETTE.textMuted, fontSize: 9.4 },
      { text: state.farmerName, bold: true, color: PALETTE.textMain, fontSize: 10.2 },
    ]);
  }
  factRows.push(
    [
      { text: labels.fieldCropName, bold: true, color: PALETTE.textMuted, fontSize: 9.4 },
      { text: state.cropName, bold: true, color: PALETTE.textMain, fontSize: 10.6 },
    ],
    [
      { text: labels.fieldDisease, bold: true, color: PALETTE.textMuted, fontSize: 9.4 },
      {
        text: state.diseaseName,
        bold: true,
        color: state.isUncertain
          ? PALETTE.warnDark
          : state.isHealthy
          ? PALETTE.green
          : PALETTE.forest,
        fontSize: 11.4,
      },
    ],
    [
      { text: labels.fieldConfidence, bold: true, color: PALETTE.textMuted, fontSize: 9.4 },
      {
        stack: [
          {
            columns: [
              {
                text: state.confidenceText,
                bold: true,
                fontSize: 11.4,
                color: state.isUncertain ? PALETTE.warnDark : PALETTE.emerald,
                width: 62,
              },
              {
                svg: buildConfidenceBarSvg(
                  state.confidencePct,
                  state.isUncertain,
                  state.isHealthy
                ),
                margin: [0, 3, 0, 0],
                width: '*',
              },
            ],
          },
        ],
      },
    ],
    [
      { text: labels.fieldDate, bold: true, color: PALETTE.textMuted, fontSize: 9.4 },
      { text: timestampStr, color: PALETTE.textMain, fontSize: 9.8 },
    ]
  );

  blocks.push({
    margin: [0, 0, 0, 9],
    unbreakable: true,
    table: {
      widths: [168, '*'],
      body: factRows,
    },
    layout: {
      fillColor: (rowIdx) => (rowIdx % 2 === 0 ? PALETTE.softGreen : PALETTE.white),
      hLineWidth: () => 0.75,
      vLineWidth: (colIdx) => (colIdx === 0 ? 3.5 : 0.75),
      hLineColor: () => PALETTE.borderLight,
      vLineColor: (colIdx) => (colIdx === 0 ? PALETTE.emerald : PALETTE.borderLight),
      paddingLeft: () => 11,
      paddingRight: () => 11,
      paddingTop: () => 5.5,
      paddingBottom: () => 5.5,
    },
  });

  // Prominent Uncertainty / Expert Confirmation Callout (honest handling)
  if (state.isUncertain || state.needsReupload) {
    blocks.push({
      margin: [0, 0, 0, 9],
      unbreakable: true,
      table: {
        widths: ['*'],
        body: [
          [
            {
              stack: [
                {
                  text: labels.uncertainWarningTitle,
                  bold: true,
                  fontSize: 9.8,
                  color: PALETTE.warnDark,
                  margin: [0, 0, 0, 2],
                },
                {
                  text: state.needsReupload
                    ? labels.reuploadWarningBody
                    : labels.uncertainWarningBody,
                  fontSize: 9.2,
                  color: PALETTE.warnDark,
                  lineHeight: lh,
                },
              ],
              fillColor: PALETTE.warnBg,
              margin: [11, 6.5, 11, 6.5],
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 1,
        vLineWidth: (i) => (i === 0 ? 4 : 1),
        hLineColor: () => PALETTE.warnBorder,
        vLineColor: () => PALETTE.warnBorder,
      },
    });
  }

  // Uploaded Plant Photograph(s)
  if (leafThumbnails.length > 0) {
    const photos = leafThumbnails.slice(0, 3);
    const isSingle = photos.length === 1;
    const imgColWidth = isSingle ? 250 : photos.length === 2 ? 220 : 152;
    const imgMaxH = state.isUncertain || state.needsReupload ? (isSingle ? 150 : 122) : isSingle ? 185 : 138;

    blocks.push({
      text: isSingle ? labels.photoHeadingSingle : labels.photoHeadingMulti,
      bold: true,
      fontSize: 10.2,
      color: PALETTE.forest,
      margin: [0, 1, 0, 4.5],
    });

    blocks.push({
      margin: [0, 0, 0, 9],
      unbreakable: true,
      table: {
        widths: ['*'],
        body: [
          [
            {
              columns: photos.map((thumb, idx) => ({
                stack: [
                  {
                    image: thumb.dataUrl,
                    fit: [imgColWidth, imgMaxH],
                    alignment: 'center',
                  },
                  {
                    text: `${labels.photoCaptionPrefix} ${idx + 1}`,
                    fontSize: 8.2,
                    color: PALETTE.textMuted,
                    alignment: 'center',
                    margin: [0, 4, 0, 0],
                  },
                ],
                width: '*',
                alignment: 'center',
              })),
              columnGap: 10,
              fillColor: PALETTE.white,
              margin: [10, 8, 10, 7],
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 0.85,
        vLineWidth: () => 0.85,
        hLineColor: () => PALETTE.borderLight,
        vLineColor: () => PALETTE.borderLight,
      },
    });
  }

  // Plain-Language Diagnosis Summary
  const summaryTemplate = state.needsReupload
    ? labels.summaryReuploadTpl
    : state.isHealthy
    ? labels.summaryHealthyTpl
    : state.isUncertain
    ? labels.summaryDiseaseLowTpl
    : labels.summaryDiseaseHighTpl;

  const summarySentence = summaryTemplate
    .replace('{crop}', state.cropName)
    .replace('{disease}', state.diseaseName)
    .replace('{conf}', state.confidenceText)
    .replace('{date}', timestampStr);

  const summaryCard = buildAdvisoryBox({
    title: labels.summaryHeading,
    paragraphs: [summarySentence],
    lang,
    bg: state.isHealthy ? PALETTE.lightGreen : PALETTE.white,
    headerBg: PALETTE.lightGreen,
    accent: PALETTE.forest,
    border: PALETTE.borderGreen,
    compact: true,
  });
  if (summaryCard) blocks.push(summaryCard);

  // What is inside pages 2–4 quick guide
  blocks.push({
    margin: [0, 2, 0, 0],
    unbreakable: true,
    table: {
      widths: ['*', '*', '*'],
      body: [
        labels.guideStripItems.map((txt) => ({
          text: txt,
          fontSize: 8.0,
          color: PALETTE.textMain,
          alignment: 'center',
          fillColor: PALETTE.softGreen,
          margin: [5, 5.5, 5, 5.5],
        })),
      ],
    },
    layout: {
      hLineWidth: () => 0.6,
      vLineWidth: () => 0.6,
      hLineColor: () => PALETTE.borderLight,
      vLineColor: () => PALETTE.borderLight,
    },
  });

  return blocks;
}

function buildPage2(state, labels, lang) {
  const blocks = [
    {
      ...buildPageBanner(
        labels.page2Badge,
        labels.page2Title,
        labels.page2Subtitle,
        PALETTE.emerald
      ),
      pageBreak: 'before',
    },
  ];

  // Compact Crop & Condition Header Strip
  const metaCols = [
    {
      stack: [
        { text: labels.labelAffectedCrop, fontSize: 7.8, bold: true, color: PALETTE.textMuted },
        { text: state.cropName, fontSize: 11.2, bold: true, color: PALETTE.forest, margin: [0, 1.5, 0, 0] },
      ],
      width: '28%',
    },
    {
      stack: [
        { text: labels.labelConditionName, fontSize: 7.8, bold: true, color: PALETTE.textMuted },
        { text: state.diseaseName, fontSize: 11.2, bold: true, color: PALETTE.emerald, margin: [0, 1.5, 0, 0] },
      ],
      width: state.pathogenLabel ? '34%' : '*',
    },
  ];
  if (state.pathogenLabel) {
    metaCols.push({
      stack: [
        { text: labels.labelMainCause, fontSize: 7.8, bold: true, color: PALETTE.textMuted },
        { text: state.pathogenLabel, fontSize: 9.4, bold: true, color: PALETTE.textMain, margin: [0, 2, 0, 0] },
      ],
      width: '*',
    });
  }

  blocks.push({
    margin: [0, 0, 0, 12],
    table: {
      widths: ['*'],
      body: [
        [
          {
            columns: metaCols,
            columnGap: 10,
            fillColor: PALETTE.softGreen,
            margin: [12, 9, 12, 9],
          },
        ],
      ],
    },
    layout: {
      hLineWidth: () => 0.75,
      vLineWidth: () => 0.75,
      hLineColor: () => PALETTE.borderGreen,
      vLineColor: () => PALETTE.borderGreen,
    },
  });

  if (state.isHealthy) {
    blocks.push(
      buildAdvisoryBox({
        title: labels.healthyInfoTitle,
        paragraphs: [labels.healthyInfoBody],
        lang,
        headerBg: PALETTE.lightGreen,
        bg: PALETTE.white,
        accent: PALETTE.green,
      })
    );
  }

  if (state.symptoms.length > 0) {
    blocks.push(
      buildAdvisoryBox({
        title: labels.symptomsHeading,
        bullets: state.symptoms,
        lang,
        headerBg: PALETTE.lightGreen,
        bg: PALETTE.white,
        accent: PALETTE.emerald,
      })
    );
  }

  const { causes, conditions } = splitCausesAndConditions(state.causesRaw, lang);

  if (causes.length > 0) {
    blocks.push(
      buildAdvisoryBox({
        title: labels.causesHeading,
        paragraphs: causes,
        lang,
        headerBg: PALETTE.softGreen,
        bg: PALETTE.white,
        accent: PALETTE.forest,
      })
    );
  }

  blocks.push(
    buildAdvisoryBox({
      title: labels.conditionsHeading,
      bullets: conditions.length > 0 ? conditions : labels.conditionsFallback,
      lang,
      headerBg: PALETTE.lightGreen,
      bg: PALETTE.white,
      accent: PALETTE.emerald,
    })
  );

  blocks.push(
    buildAdvisoryBox({
      title: labels.spreadHeading,
      paragraphs: [state.spreadText || labels.spreadFallback],
      lang,
      headerBg: PALETTE.softGreen,
      bg: PALETTE.white,
      accent: PALETTE.forest,
    })
  );

  return blocks.filter(Boolean);
}

function buildPage3(state, labels, lang) {
  const blocks = [
    {
      ...buildPageBanner(
        labels.page3Badge,
        labels.page3Title,
        labels.page3Subtitle,
        PALETTE.forest
      ),
      pageBreak: 'before',
    },
  ];

  let immediateSteps = [];
  let followUpMgmtSteps = [];
  if (state.needsReupload) {
    immediateSteps = labels.immediateUncertainSteps;
    followUpMgmtSteps = state.managementSteps;
  } else if (state.isHealthy) {
    immediateSteps = labels.immediateHealthySteps;
    followUpMgmtSteps = state.managementSteps;
  } else if (state.managementSteps.length >= 2) {
    immediateSteps = state.managementSteps.slice(0, 1);
    followUpMgmtSteps = state.managementSteps.slice(1);
  } else if (state.managementSteps.length === 1) {
    immediateSteps = state.managementSteps;
    followUpMgmtSteps = [];
  } else {
    immediateSteps = labels.immediateUncertainSteps;
    followUpMgmtSteps = [];
  }

  blocks.push(
    buildAdvisoryBox({
      title: labels.immediateHeading,
      ordered: immediateSteps,
      lang,
      headerBg: PALETTE.lightGreen,
      bg: PALETTE.softGreen,
      accent: PALETTE.forest,
      border: PALETTE.borderGreen,
      compact: true,
    })
  );

  if (followUpMgmtSteps.length > 0) {
    blocks.push(
      buildAdvisoryBox({
        title: labels.managementHeading,
        ordered: followUpMgmtSteps,
        lang,
        headerBg: PALETTE.lightGreen,
        bg: PALETTE.white,
        accent: PALETTE.emerald,
        compact: true,
      })
    );
  } else if (state.managementSteps.length === 0) {
    blocks.push(
      buildAdvisoryBox({
        title: labels.managementHeading,
        paragraphs: [labels.manageNoExtraFallback],
        lang,
        headerBg: PALETTE.softGreen,
        bg: PALETTE.white,
        accent: PALETTE.emerald,
        compact: true,
      })
    );
  }

  if (state.organicSteps.length > 0) {
    blocks.push(
      buildAdvisoryBox({
        title: labels.organicHeading,
        ordered: state.organicSteps,
        lang,
        headerBg: PALETTE.lightGreen,
        bg: PALETTE.white,
        accent: PALETTE.green,
        compact: true,
      })
    );
  }

  if (state.preventionSteps.length > 0) {
    blocks.push(
      buildAdvisoryBox({
        title: labels.recommendedPrevHeading,
        ordered: state.preventionSteps,
        lang,
        headerBg: PALETTE.softGreen,
        bg: PALETTE.white,
        accent: PALETTE.forest,
        compact: true,
      })
    );
  }

  blocks.push(
    buildAdvisoryBox({
      title: labels.safetyReminderHeading,
      paragraphs: [state.safetyNotice || labels.safetyDefaultNotice],
      lang,
      headerBg: PALETTE.warnHeaderBg,
      bg: PALETTE.warnBg,
      accent: PALETTE.warnDark,
      border: PALETTE.warnBorder,
      compact: true,
    })
  );

  return blocks.filter(Boolean);
}

function buildPage4(state, labels, lang) {
  const blocks = [
    {
      ...buildPageBanner(
        labels.page4Badge,
        labels.page4Title,
        labels.page4Subtitle,
        PALETTE.emerald
      ),
      pageBreak: 'before',
    },
  ];

  blocks.push(
    buildAdvisoryBox({
      title: labels.futurePrevHeading,
      ordered:
        state.preventionSteps.length > 0
          ? state.preventionSteps
          : labels.futurePrevFallback,
      lang,
      headerBg: PALETTE.lightGreen,
      bg: PALETTE.white,
      accent: PALETTE.forest,
      compact: true,
    })
  );

  blocks.push(
    buildAdvisoryBox({
      title: labels.fieldCareHeading,
      bullets: labels.fieldCareItems,
      lang,
      headerBg: PALETTE.softGreen,
      bg: PALETTE.white,
      accent: PALETTE.emerald,
      compact: true,
    })
  );

  blocks.push(
    buildAdvisoryBox({
      title: labels.whenExpertHeading,
      bullets: [...labels.whenExpertItems, labels.whenExpertSampleTip],
      lang,
      headerBg: PALETTE.lightGreen,
      bg: PALETTE.white,
      accent: PALETTE.forest,
      compact: true,
    })
  );

  const kvkParagraphs = [state.kvkText || labels.kvkFallback];
  if (state.sourceInstitution) {
    kvkParagraphs.push(`**${labels.sourceLineLabel}:** ${state.sourceInstitution}`);
  }

  blocks.push(
    buildAdvisoryBox({
      title: labels.kvkHeading,
      paragraphs: kvkParagraphs,
      lang,
      headerBg: PALETTE.lightGreen,
      bg: PALETTE.softGreen,
      accent: PALETTE.emerald,
      border: PALETTE.borderGreen,
      compact: true,
    })
  );

  blocks.push(
    buildAdvisoryBox({
      title: labels.disclaimerHeading,
      paragraphs: [labels.disclaimerBody],
      lang,
      headerBg: PALETTE.warnHeaderBg,
      bg: PALETTE.warnBg,
      accent: PALETTE.warnDark,
      border: PALETTE.warnBorder,
      compact: true,
    })
  );

  return blocks.filter(Boolean);
}

/**
 * Pure pdfmake docDefinition builder (4 crisp farmer-friendly pages).
 */
export function buildPdfDocDefinition({
  analysisResult,
  language = 'en',
  leafThumbnails = [],
  farmerName = '',
  generatedAt = new Date(),
}) {
  const lang = language === 'kn' ? 'kn' : 'en';
  const labels = PDF_LABELS[lang];
  const fontFamily = lang === 'kn' ? 'NotoSansKannada' : 'NotoSans';
  const timestampStr = formatReportTimestamp(generatedAt, lang);
  const state = extractReportState(analysisResult, lang, farmerName);

  const content = [
    ...buildPage1(state, labels, lang, timestampStr, leafThumbnails),
    ...buildPage2(state, labels, lang),
    ...buildPage3(state, labels, lang),
    ...buildPage4(state, labels, lang),
  ];

  return {
    pageSize: 'A4',
    pageMargins: [38, 46, 38, 42],
    info: {
      title: `${labels.reportTitle} - ${state.cropName} (${state.diseaseName})`,
      author: 'PlantAI',
      subject: `${state.cropName} - ${state.diseaseName}`,
      creator: 'PlantAI Agricultural Advisory',
    },
    defaultStyle: {
      font: fontFamily,
      fontSize: 9.8,
      lineHeight: lang === 'kn' ? 1.46 : 1.32,
      color: PALETTE.textBody,
    },
    header(currentPage) {
      if (currentPage === 1) return null;
      return {
        margin: [38, 18, 38, 0],
        stack: [
          {
            columns: [
              {
                text: labels.headerLeft,
                bold: true,
                fontSize: 8.2,
                color: PALETTE.forest,
                width: '*',
              },
              {
                text: `${state.cropName}  •  ${state.diseaseName}`,
                fontSize: 8.2,
                color: PALETTE.textMuted,
                alignment: 'right',
                width: 'auto',
              },
            ],
          },
          {
            canvas: [
              {
                type: 'line',
                x1: 0,
                y1: 5,
                x2: 519,
                y2: 5,
                lineWidth: 0.75,
                lineColor: PALETTE.borderLight,
              },
            ],
          },
        ],
      };
    },
    footer(currentPage, pageCount) {
      return {
        margin: [38, 8, 38, 0],
        stack: [
          {
            canvas: [
              {
                type: 'line',
                x1: 0,
                y1: 0,
                x2: 519,
                y2: 0,
                lineWidth: 0.75,
                lineColor: PALETTE.borderLight,
              },
            ],
          },
          {
            margin: [0, 5, 0, 0],
            columns: [
              {
                text: `${labels.footerDateLabel}: ${timestampStr}  •  ${labels.footerLangLabel}`,
                fontSize: 7.8,
                color: PALETTE.textMuted,
                width: '*',
              },
              {
                text: `${labels.pageWord} ${currentPage} ${labels.ofWord} ${pageCount}`,
                bold: true,
                fontSize: 8.1,
                color: PALETTE.forest,
                alignment: 'right',
                width: 'auto',
              },
            ],
          },
        ],
      };
    },
    content,
  };
}

function loadImageAsJpegDataUrl(src) {
  return new Promise((resolve) => {
    if (
      typeof window === 'undefined' ||
      typeof Image === 'undefined' ||
      typeof document === 'undefined'
    ) {
      resolve(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxW = 540;
        const maxH = 400;
        const ratio = Math.min(
          maxW / (img.naturalWidth || maxW),
          maxH / (img.naturalHeight || maxH),
          1
        );
        const targetW = Math.max(1, Math.round((img.naturalWidth || maxW) * ratio));
        const targetH = Math.max(1, Math.round((img.naturalHeight || maxH) * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Converts uploaded browser image items into JPEG data URLs for embedding inside the PDF.
 */
export async function prepareLeafThumbnails(images = []) {
  if (!Array.isArray(images) || images.length === 0) return [];
  const results = [];

  for (const item of images.slice(0, 3)) {
    if (!item) continue;
    let dataUrl = null;
    if (typeof item === 'string' && item.startsWith('data:image/')) {
      dataUrl = item;
    } else if (item.preview) {
      dataUrl = await loadImageAsJpegDataUrl(item.preview);
    } else if (
      item.file &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      const tempUrl = URL.createObjectURL(item.file);
      try {
        dataUrl = await loadImageAsJpegDataUrl(tempUrl);
      } finally {
        URL.revokeObjectURL(tempUrl);
      }
    }
    if (dataUrl) {
      results.push({ name: item.name || 'leaf.jpg', dataUrl });
    }
  }
  return results;
}

/**
 * Generates and triggers browser download of the 4-page farmer-friendly PDF report.
 */
export async function downloadDiagnosisPdfReport({
  analysisResult,
  language = 'en',
  images = [],
  farmerName = '',
  generatedAt = new Date(),
}) {
  if (!analysisResult) {
    throw new Error('Analysis result is required to generate a PDF report.');
  }

  const lang = language === 'kn' ? 'kn' : 'en';
  const [pdfMakeModule, leafThumbnails] = await Promise.all([
    import('pdfmake/build/pdfmake'),
    prepareLeafThumbnails(images),
  ]);

  const pdfMake = resolvePdfMakeInstance(pdfMakeModule);
  await loadBrowserFonts(pdfMake);

  const docDefinition = buildPdfDocDefinition({
    analysisResult,
    language: lang,
    leafThumbnails,
    farmerName,
    generatedAt,
  });

  const filename = buildPdfFilename(analysisResult, lang);
  await pdfMake.createPdf(docDefinition).download(filename);
  return filename;
}
