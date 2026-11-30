/**
 * Professional Multi-Page PDF Report Generator (PRJ-17).
 *
 * Generates client-side downloadable PDF diagnosis & agronomic advisory reports
 * strictly in the farmer's active language ('en' English or 'kn' Kannada),
 * preserving all AI model metrics while embedding Unicode Noto Sans / Noto Sans Kannada fonts.
 */

import {
  buildStructuredAdvisorySections,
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
  primaryDark: '#14532d',
  primary: '#15803d',
  primaryLight: '#dcfce7',
  primarySoft: '#f0fdf4',
  teal: '#0f766e',
  tealSoft: '#f0fdfa',
  slateDark: '#0f172a',
  slateText: '#1e293b',
  slateMuted: '#475569',
  slateLight: '#94a3b8',
  border: '#cbd5e1',
  borderSoft: '#e2e8f0',
  stripe: '#f8fafc',
  warnDark: '#92400e',
  warnBorder: '#f59e0b',
  warnBg: '#fffbeb',
  dangerDark: '#991b1b',
  dangerBg: '#fef2f2',
  dangerBorder: '#fca5a5',
  white: '#ffffff',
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
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const PDF_LABELS = {
  en: {
    projectIdLabel: 'PROJECT ID: PRJ-17',
    systemName: 'Multi-AI Plant Disease Prediction and Advisory System',
    reportTitle: 'Plant Disease Diagnosis and Advisory Report',
    coverTagline:
      'Cooperative Seven-Component Neural & Knowledge-Based Crop Health Evaluation',
    metaReportId: 'Report ID',
    metaGeneratedAt: 'Generated Date & Time',
    metaLanguage: 'Report Language',
    languageValue: 'English',
    metaArchitecture: 'AI Pipeline',
    architectureValue: '7-Component Multi-Agent Cooperative System',
    metaImagesCount: 'Uploaded Leaf Samples',
    coverFooterNote:
      'Decision-support document generated strictly from recorded neural inference outputs and curated agricultural university/KVK knowledge protocols. Does not fabricate chemical dosages.',
    headerTitle: 'PRJ-17 | Plant Disease Diagnosis & Advisory Report',
    footerGenerated: 'Generated',
    footerLanguage: 'Language: English',
    pageWord: 'Page',
    ofWord: 'of',

    sec1Banner: '01  |  DIAGNOSIS SUMMARY',
    sec1Subtitle: 'Primary diagnostic outcome, confidence rating, and visual sample record',
    fieldCrop: 'Crop Name',
    fieldDisease: 'Detected Disease / Health State',
    fieldConfidence: 'Confidence Score',
    fieldPredictionStatus: 'Prediction Status',
    fieldUncertainty: 'Uncertainty Level',
    fieldImageCount: 'Number of Uploaded Images',
    statusHealthy: 'Healthy Plant Foliage (No Pathogen Detected)',
    statusDiseased: 'Pathological Disease Manifestation Detected',
    decisionConclusive: 'Conclusive Diagnosis',
    decisionUncertain: 'Uncertain / Ambiguous Result',
    decisionReupload: 'Clearer Leaf Photograph Required',
    uncertaintyLow: 'Low Uncertainty',
    uncertaintyModerate: 'Moderate Uncertainty',
    uncertaintyHigh: 'High Uncertainty',
    diagnosisSummaryHeading: 'Diagnosis Summary & Agronomic Rationale',
    conclusionLabel: 'Conclusion',
    rationaleLabel: 'Reasoning',
    recommendationLabel: 'Primary Action',
    thumbnailsHeading: 'Uploaded Leaf Photographs',
    thumbnailCaptionPrefix: 'Sample Image',

    sec2Banner: '02  |  SEVEN-COMPONENT AI ANALYSIS',
    sec2Subtitle:
      'Transparent component-by-component execution trace across all approved AI agents',
    colNo: '#',
    colComponent: 'AI Component',
    colStatus: 'Status',
    colDetails: 'Observed Results & Quantitative Metrics',
    components: {
      c1Name: 'Image Processing Agent',
      c2Name: 'Feature Analysis Agent',
      c3Name: 'Disease Detection Model',
      c4Name: 'Multi-Image Comparison',
      c5Name: 'Decision Agent',
      c6Name: 'Advisory Agent',
      c7Name: 'Translation Layer',
    },
    qualityUsable: 'Sharp & Usable',
    qualityEnhanced: 'Contrast Enhanced',
    qualityUnusable: 'Low Quality / Unusable',
    featureAnalyzed: 'Segmented & Measured',
    modelWeightsLoaded: 'Trained Weights Active (EfficientNet-B0)',
    modelWeightsFallback: 'Model Active',
    advisoryMatched: 'Curated KB Verified',
    advisoryHealthy: 'Preventative Care Matched',
    translationActive: 'Active (Pure English Verified)',
    agreementStrong: 'Strong Agreement',
    agreementBaseline: 'Single Image Baseline',
    agreementPartial: 'Partial Agreement',
    agreementConflict: 'Conflicting Signals',
    metricImage: 'Image',
    metricBlur: 'Blur Score',
    metricBrightness: 'Brightness',
    metricContrast: 'Contrast',
    metricResolution: 'Resolution',
    metricCoverage: 'Leaf Coverage',
    metricLesion: 'Lesion Area',
    metricHealthy: 'Healthy Tissue',
    metricChlorosis: 'Chlorosis Index',
    metricTexContrast: 'Texture Contrast',
    metricTexHomog: 'Homogeneity',
    metricTopPred: 'Top Prediction',
    metricAgreementRatio: 'Agreement Ratio',
    metricMeanConf: 'Mean Confidence',
    metricVariance: 'Confidence Variance',
    metricPathogen: 'Pathogen',
    metricSource: 'Reference Source',
    metricSectionsCount: 'Advisory Modules Generated',
    notReported: 'Not reported in current response',
    top5Heading: 'Top-5 Candidate Classifications (Softmax Distribution)',
    colRank: 'Rank',
    colCandidate: 'Crop & Candidate Condition',
    colProbability: 'Probability',

    sec3Banner: '03  |  DISEASE INFORMATION',
    sec3Subtitle: 'Causal biology, symptom progression, and transmission pathways',
    sec4Banner: '04  |  AGRICULTURAL ADVISORY',
    sec4Subtitle: 'Curated management, biological/organic methods, and prevention steps',
    practicalHeading: 'Practical Actions for Farmers',
    practicalTitle: 'Immediate Field Action Plan',
    sec5Banner: '05  |  EXPERT GUIDANCE AND SAFETY',
    sec5Subtitle: 'Extension consultation triggers, safety notice, and AI scope disclosures',
    whenToContactHeading: 'When to Contact an Agricultural Expert (KVK)',
    whenToContactPoints: {
      lowConfOrUncertain:
        'Immediate escalation advised: The multi-agent pipeline flagged moderate/high uncertainty or conflicting signals across uploaded photographs. Submit clear fresh leaf samples to your nearest Krishi Vigyan Kendra (KVK).',
      rapidSpread:
        'Consult your district KVK scientist or State Agricultural Officer if lesions spread rapidly across upper foliage, stems, or fruits/tubers despite cultural sanitation.',
      regulatedChemicals:
        'Always verify approved active ingredients, dilution ratios, and pre-harvest intervals with a qualified agricultural extension officer before applying synthetic fungicides or bactericides.',
      sampleTips:
        'Collect 3-5 representative leaves showing both early and advancing lesion margins in a clean, ventilated paper or sample pouch when visiting an agricultural clinic.',
    },
    aiLimitationsHeading: 'Appropriate Limitations of AI-Based Diagnosis',
    aiLimitationsPoints: [
      'Trained across 38 PlantVillage crop-disease classes spanning 14 agricultural crops; rare regional disorders, abiotic nutrient deficiencies, herbicide injury, or mixed infections outside this taxonomy require laboratory or expert confirmation.',
      'Prediction reliability depends directly on photograph focus, even natural daylight, unobstructed leaf visibility, and representative symptom framing.',
      'AI image evaluation is a decision-support aid and does not replace on-site agronomic scouting, microscopic pathogen isolation, or official extension certification.',
    ],
    sourceAttributionHeading: 'Curated Knowledge Attribution',
    sourceOrgLabel: 'Institution',
    sourceDocLabel: 'Reference Title',
    sourceDateLabel: 'Verified Date',
  },
  kn: {
    projectIdLabel: 'ಯೋಜನೆ ಸಂಖ್ಯೆ: PRJ-17',
    systemName: 'ಬಹು-ಎಐ ಸಸ್ಯ ರೋಗ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಕೃಷಿ ಸಲಹಾ ವ್ಯವಸ್ಥೆ',
    reportTitle: 'ಸಸ್ಯ ರೋಗ ನಿರ್ಣಯ ಮತ್ತು ಕೃಷಿ ಸಲಹಾ ವರದಿ',
    coverTagline:
      'ಏಳು ಸಹಯೋಗಿ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಘಟಕಗಳು ಮತ್ತು ಅಧಿಕೃತ ಕೃಷಿ ಜ್ಞಾನ ಆಧಾರಿತ ಮೌಲ್ಯಮಾಪನ',
    metaReportId: 'ವರದಿ ಸಂಖ್ಯೆ',
    metaGeneratedAt: 'ವರದಿ ಸಿದ್ಧಪಡಿಸಿದ ದಿನಾಂಕ ಮತ್ತು ಸಮಯ',
    metaLanguage: 'ಆಯ್ಕೆಮಾಡಿದ ಭಾಷೆ',
    languageValue: 'ಕನ್ನಡ',
    metaArchitecture: 'ಎಐ ವಿನ್ಯಾಸ',
    architectureValue: '೭-ಘಟಕಗಳ ಸಹಯೋಗಿ ಬಹು-ಏಜೆಂಟ್ ವ್ಯವಸ್ಥೆ',
    metaImagesCount: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಎಲೆಯ ಚಿತ್ರಗಳು',
    coverFooterNote:
      'ಈ ವರದಿಯು ನೈಜ ನರ ಜಾಲ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಅಧಿಕೃತ ಕೃಷಿ ವಿಶ್ವವಿದ್ಯಾಲಯ/ಕೆವಿಕೆ ಜ್ಞಾನ ಆಧಾರದ ಮೇಲೆ ಸಿದ್ಧಪಡಿಸಲಾದ ನಿರ್ಧಾರ ಸಹಾಯಕ ದಾಖಲೆಯಾಗಿದೆ. ಯಾವುದೇ ಅನಧಿಕೃತ ರಾಸಾಯನಿಕ ಪ್ರಮಾಣಗಳನ್ನು ಇದರಲ್ಲಿ ಸೃಷ್ಟಿಸಲಾಗಿಲ್ಲ.',
    headerTitle: 'PRJ-17 | ಸಸ್ಯ ರೋಗ ನಿರ್ಣಯ ಮತ್ತು ಕೃಷಿ ಸಲಹಾ ವರದಿ',
    footerGenerated: 'ಸಿದ್ಧಪಡಿಸಿದ ಸಮಯ',
    footerLanguage: 'ಭಾಷೆ: ಕನ್ನಡ',
    pageWord: 'ಪುಟ',
    ofWord: '/',

    sec1Banner: '೦೧  |  ರೋಗ ನಿರ್ಣಯದ ಸಾರಾಂಶ',
    sec1Subtitle: 'ಪ್ರಮುಖ ರೋಗ ನಿರ್ಣಯ ಫಲಿತಾಂಶ, ವಿಶ್ವಾಸಾರ್ಹತೆ ಮತ್ತು ಎಲೆಯ ಛಾಯಾಚಿತ್ರಗಳು',
    fieldCrop: 'ಬೆಳೆಯ ಹೆಸರು',
    fieldDisease: 'ಪತ್ತೆಯಾದ ರೋಗ / ಆರೋಗ್ಯ ಸ್ಥಿತಿ',
    fieldConfidence: 'ವಿಶ್ವಾಸಾರ್ಹತೆಯ ಶೇಕಡಾವಾರು',
    fieldPredictionStatus: 'ಮುನ್ಸೂಚನೆಯ ಸ್ಥಿತಿ',
    fieldUncertainty: 'ಅನಿಶ್ಚಿತತೆಯ ಮಟ್ಟ',
    fieldImageCount: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಚಿತ್ರಗಳ ಸಂಖ್ಯೆ',
    statusHealthy: 'ಆರೋಗ್ಯಕರ ಸಸ್ಯದ ಎಲೆ (ಯಾವುದೇ ರೋಗಕಾರಕವಿಲ್ಲ)',
    statusDiseased: 'ಸಸ್ಯ ರೋಗದ ಲಕ್ಷಣಗಳು ಪತ್ತೆಯಾಗಿವೆ',
    decisionConclusive: 'ಖಚಿತ ರೋಗ ನಿರ್ಣಯ',
    decisionUncertain: 'ಅನಿಶ್ಚಿತ ಫಲಿತಾಂಶ',
    decisionReupload: 'ಮತ್ತೊಂದು ಸ್ಪಷ್ಟ ಚಿತ್ರ ಅಗತ್ಯವಿದೆ',
    uncertaintyLow: 'ಕಡಿಮೆ ಅನಿಶ್ಚಿತತೆ',
    uncertaintyModerate: 'ಮಧ್ಯಮ ಅನಿಶ್ಚಿತತೆ',
    uncertaintyHigh: 'ಹೆಚ್ಚಿನ ಅನಿಶ್ಚಿತತೆ',
    diagnosisSummaryHeading: 'ರೋಗ ನಿರ್ಣಯದ ಸಾರಾಂಶ ಮತ್ತು ತಾರ್ಕಿಕ ವಿವರಣೆ',
    conclusionLabel: 'ಅಂತಿಮ ತೀರ್ಮಾನ',
    rationaleLabel: 'ವಿಶ್ಲೇಷಣಾ ವಿವರ',
    recommendationLabel: 'ಮುಂದಿನ ಮುಖ್ಯ ಕ್ರಮ',
    thumbnailsHeading: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಎಲೆಯ ಛಾಯಾಚಿತ್ರಗಳು',
    thumbnailCaptionPrefix: 'ಮಾದರಿ ಚಿತ್ರ',

    sec2Banner: '೦೨  |  ಏಳು-ಘಟಕಗಳ ಎಐ ವಿಶ್ಲೇಷಣೆ',
    sec2Subtitle:
      'ಅನುಮೋದಿತ ಎಲ್ಲಾ ಏಳು ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಘಟಕಗಳ ನೈಜ ಕಾರ್ಯನಿರ್ವಹಣೆ ಮತ್ತು ಅಂಕಿಅಂಶಗಳು',
    colNo: 'ಕ್ರ.ಸಂ',
    colComponent: 'ಎಐ ಘಟಕ',
    colStatus: 'ಸ್ಥಿತಿ',
    colDetails: 'ಪರಿಶೀಲಿಸಿದ ಫಲಿತಾಂಶಗಳು ಮತ್ತು ಮಾಪನಗಳು',
    components: {
      c1Name: 'ಚಿತ್ರ ಸಂಸ್ಕರಣಾ ಏಜೆಂಟ್',
      c2Name: 'ವೈಶಿಷ್ಟ್ಯ ವಿಶ್ಲೇಷಣಾ ಏಜೆಂಟ್',
      c3Name: 'ರೋಗ ಪತ್ತೆ ಮಾದರಿ',
      c4Name: 'ಬಹು-ಚಿತ್ರ ಹೋಲಿಕೆ ಏಜೆಂಟ್',
      c5Name: 'ನಿರ್ಧಾರ ಏಜೆಂಟ್',
      c6Name: 'ಕೃಷಿ ಸಲಹಾ ಏಜೆಂಟ್',
      c7Name: 'ಭಾಷಾಂತರ ಪದರ',
    },
    qualityUsable: 'ಸ್ಪಷ್ಟ ಮತ್ತು ಉಪಯುಕ್ತ',
    qualityEnhanced: 'ಗುಣಮಟ್ಟ ಸುಧಾರಿಸಲಾಗಿದೆ',
    qualityUnusable: 'ಕಳಪೆ ಗುಣಮಟ್ಟ / ಮಸುಕಾದ ಚಿತ್ರ',
    featureAnalyzed: 'ವಿಭಾಗೀಕರಿಸಿ ಅಳೆಯಲಾಗಿದೆ',
    modelWeightsLoaded: 'ತರಬೇತಿ ಪಡೆದ ಮಾದರಿ ಸಕ್ರಿಯ (EfficientNet-B0)',
    modelWeightsFallback: 'ಮಾದರಿ ಸಕ್ರಿಯ',
    advisoryMatched: 'ಅಧಿಕೃತ ಜ್ಞಾನ ಭಂಡಾರ ಪರಿಶೀಲಿತ',
    advisoryHealthy: 'ಮುನ್ನೆಚ್ಚರಿಕಾ ಆರೈಕೆ ಲಭ್ಯ',
    translationActive: 'ಸಕ್ರಿಯ (ಶುದ್ಧ ಕನ್ನಡ ಭಾಷಾಂತರ)',
    agreementStrong: 'ಬಲವಾದ ಒಮ್ಮತ',
    agreementBaseline: 'ಏಕ ಚಿತ್ರದ ಬೇಸ್‌ಲೈನ್',
    agreementPartial: 'ಭಾಗಶಃ ಹೊಂದಾಣಿಕೆ',
    agreementConflict: 'ಸಂಘರ್ಷದ ಸಂಕೇತಗಳು',
    metricImage: 'ಚಿತ್ರ',
    metricBlur: 'ಅಸ್ಪಷ್ಟತೆ ಸ್ಕೋರ್',
    metricBrightness: 'ಪ್ರಕಾಶಮಾನತೆ',
    metricContrast: 'ಕಾಂಟ್ರಾಸ್ಟ್',
    metricResolution: 'ರೆಸಲ್ಯೂಶನ್',
    metricCoverage: 'ಎಲೆಯ ವ್ಯಾಪ್ತಿ',
    metricLesion: 'ಕಲೆಯ ವಿಸ್ತೀರ್ಣ',
    metricHealthy: 'ಆರೋಗ್ಯಕರ ಅಂಗಾಂಶ',
    metricChlorosis: 'ಹಳದಿ ರೋಗ ಸೂಚ್ಯಂಕ',
    metricTexContrast: 'ಟೆಕ್ಸ್ಚರ್ ಕಾಂಟ್ರಾಸ್ಟ್',
    metricTexHomog: 'ಏಕರೂಪತೆ',
    metricTopPred: 'ಪ್ರಮುಖ ಮುನ್ಸೂಚನೆ',
    metricAgreementRatio: 'ಒಮ್ಮತದ ಪ್ರಮಾಣ',
    metricMeanConf: 'ಸರಾಸರಿ ವಿಶ್ವಾಸಾರ್ಹತೆ',
    metricVariance: 'ವಿಶ್ವಾಸಾರ್ಹತೆ ವ್ಯತ್ಯಾಸ',
    metricPathogen: 'ರೋಗಾಣು',
    metricSource: 'ಅಧಿಕೃತ ಮೂಲ',
    metricSectionsCount: 'ಸಿದ್ಧಪಡಿಸಿದ ಸಲಹಾ ವಿಭಾಗಗಳು',
    notReported: 'ಪ್ರಸ್ತುತ ಪ್ರತಿಕ್ರಿಯೆಯಲ್ಲಿ ದಾಖಲಾಗಿಲ್ಲ',
    top5Heading: 'ಟಾಪ್-೫ ಸಂಭಾವ್ಯ ರೋಗಗಳು (ಸಾಫ್ಟ್‌ಮ್ಯಾಕ್ಸ್ ಸಂಭವನೀಯತೆ)',
    colRank: 'ಶ್ರೇಣಿ',
    colCandidate: 'ಬೆಳೆ ಮತ್ತು ಸಂಭಾವ್ಯ ಸ್ಥಿತಿ',
    colProbability: 'ಸಂಭವನೀಯತೆ',

    sec3Banner: '೦೩  |  ರೋಗದ ಸಮಗ್ರ ಮಾಹಿತಿ',
    sec3Subtitle: 'ರೋಗದ ಅವಲೋಕನ, ಕಾರಣಗಳು, ಲಕ್ಷಣಗಳು ಮತ್ತು ಹರಡುವ ವಿಧಾನ',
    sec4Banner: '೦೪  |  ಕೃಷಿ ಸಲಹಾ ಮಾರ್ಗಸೂಚಿ',
    sec4Subtitle: 'ರೋಗ ನಿರ್ವಹಣೆ, ಸಾವಯವ ಪರಿಹಾರಗಳು ಮತ್ತು ರೋಗ ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳು',
    practicalHeading: 'ರೈತರಿಗೆ ಪ್ರಾಯೋಗಿಕ ಕ್ರಮಗಳು',
    practicalTitle: 'ಕ್ಷೇತ್ರದಲ್ಲಿ ತಕ್ಷಣ ಕೈಗೊಳ್ಳಬೇಕಾದ ಕ್ರಮಗಳು',
    sec5Banner: '೦೫  |  ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ಸುರಕ್ಷತಾ ಸೂಚನೆಗಳು',
    sec5Subtitle: 'ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸುವ ಸಂದರ್ಭಗಳು, ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ ಮತ್ತು ಎಐ ಮಿತಿಗಳು',
    whenToContactHeading: 'ಕೃಷಿ ತಜ್ಞರನ್ನು ಯಾವಾಗ ಸಂಪರ್ಕಿಸಬೇಕು (KVK)',
    whenToContactPoints: {
      lowConfOrUncertain:
        'ತಕ್ಷಣ ತಜ್ಞರನ್ನು ಭೇಟಿ ಮಾಡಿ: ಎಐ ವ್ಯವಸ್ಥೆಯು ಮಧ್ಯಮ/ಹೆಚ್ಚಿನ ಅನಿಶ್ಚಿತತೆ ಅಥವಾ ಚಿತ್ರಗಳ ನಡುವಿನ ವ್ಯತ್ಯಾಸವನ್ನು ಗುರುತಿಸಿದೆ. ಸ್ಪಷ್ಟವಾದ ತಾಜಾ ಎಲೆಯ ಮಾದರಿಯೊಂದಿಗೆ ಸಮೀಪದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರವನ್ನು (KVK) ಸಂಪರ್ಕಿಸಿ.',
      rapidSpread:
        'ನೈರ್ಮಲ್ಯ ಕ್ರಮಗಳ ನಂತರವೂ ಮೇಲಿನ ಎಲೆಗಳು, ಕಾಂಡ ಅಥವಾ ಗೆಡ್ಡೆ/ಕಾಯಿಗಳಿಗೆ ರೋಗ ವೇಗವಾಗಿ ಹರಡುತ್ತಿದ್ದರೆ ಜಿಲ್ಲಾ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರದ ವಿಜ್ಞಾನಿಗಳು ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ.',
      regulatedChemicals:
        'ಯಾವುದೇ ರಾಸಾಯನಿಕ ಶಿಲೀಂಧ್ರನಾಶಕ ಅಥವಾ ಬ್ಯಾಕ್ಟೀರಿಯಾನಾಶಕಗಳನ್ನು ಸಿಂಪಡಿಸುವ ಮೊದಲು ಅಧಿಕೃತ ಪ್ರಮಾಣ ಮತ್ತು ಸುರಕ್ಷತಾ ಅವಧಿಗಾಗಿ ಕೃಷಿ ಅಧಿಕಾರಿಗಳಿಂದ ಸಲಹೆ ಪಡೆಯಿರಿ.',
      sampleTips:
        'ಕೃಷಿ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡುವಾಗ ಆರಂಭಿಕ ಮತ್ತು ಬೆಳೆಯುತ್ತಿರುವ ಕಲೆಗಳಿರುವ ೩-೫ ತಾಜಾ ಎಲೆಗಳನ್ನು ಸ್ವಚ್ಛವಾದ ಚೀಲದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ ಕೊಂಡೊಯ್ಯಿರಿ.',
    },
    aiLimitationsHeading: 'ಎಐ ಆಧಾರಿತ ರೋಗ ನಿರ್ಣಯದ ಮಿತಿಗಳು',
    aiLimitationsPoints: [
      'ಈ ಮಾದರಿಯು ೧೪ ಬೆಳೆಗಳ ೩೮ ಪ್ರಮುಖ ಸಸ್ಯ ರೋಗ ವರ್ಗಗಳ ಮೇಲೆ ತರಬೇತಿ ಪಡೆದಿದೆ; ಪೋಷಕಾಂಶ ಕೊರತೆ, ಕಳೆನಾಶಕ ಹಾನಿ, ಅಪರೂಪದ ರೋಗಗಳು ಅಥವಾ ಮಿಶ್ರ ಸೋಂಕುಗಳನ್ನು ದೃಢೀಕರಿಸಲು ಪ್ರಯೋಗಾಲಯ ಅಥವಾ ತಜ್ಞರ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.',
      'ಮುನ್ಸೂಚನೆಯ ನಿಖರತೆಯು ಫೋಟೋದ ಸ್ಪಷ್ಟತೆ, ನೈಸರ್ಗಿಕ ಬೆಳಕು ಮತ್ತು ಎಲೆಯ ಕಲೆಗಳು ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣಿಸುವುದರ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿರುತ್ತದೆ.',
      'ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ವಿಶ್ಲೇಷಣೆಯು ರೈತರಿಗೆ ಸಹಾಯಕ ಸಾಧನವಾಗಿದ್ದು, ಇದು ಕೃಷಿ ವಿಜ್ಞಾನಿಗಳ ಕ್ಷೇತ್ರ ಭೇಟಿ ಅಥವಾ ಅಧಿಕೃತ ಪ್ರಯೋಗಾಲಯ ಪರೀಕ್ಷೆಗೆ ಬದಲಿಯಲ್ಲ.',
    ],
    sourceAttributionHeading: 'ಜ್ಞಾನ ಆಧಾರದ ಅಧಿಕೃತ ವಿವರಗಳು',
    sourceOrgLabel: 'ಸಂಸ್ಥೆ',
    sourceDocLabel: 'ಆಧಾರ ದಾಖಲೆ',
    sourceDateLabel: 'ಪರಿಶೀಲಿಸಿದ ದಿನಾಂಕ',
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
 * Formats a Date object strictly in pure English or pure Kannada without cross-language AM/PM leaks.
 */
export function formatReportTimestamp(dateInput, language = 'en') {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput || Date.now());
  const validDate = Number.isNaN(date.getTime()) ? new Date() : date;

  const day = String(validDate.getDate()).padStart(2, '0');
  const year = validDate.getFullYear();
  const hours24 = validDate.getHours();
  const minutes = String(validDate.getMinutes()).padStart(2, '0');

  if (language === 'kn') {
    const monthKn = KANNADA_MONTHS[validDate.getMonth()] || '';
    const periodKn =
      hours24 < 12 ? 'ಬೆಳಿಗ್ಗೆ' : hours24 < 17 ? 'ಮಧ್ಯಾಹ್ನ' : 'ಸಂಜೆ';
    const hour12 = String(hours24 % 12 || 12).padStart(2, '0');
    return `${day} ${monthKn} ${year}, ${periodKn} ${hour12}:${minutes}`;
  }

  const monthEn = ENGLISH_MONTHS[validDate.getMonth()] || '';
  const periodEn = hours24 >= 12 ? 'PM' : 'AM';
  const hour12 = String(hours24 % 12 || 12).padStart(2, '0');
  return `${day} ${monthEn} ${year}, ${hour12}:${minutes} ${periodEn}`;
}

/**
 * Builds a clean descriptive filename incorporating crop, detected condition, and language.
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

  // Ensure filename slug stays clean ASCII even when only PlantVillage label is English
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
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('_');
    return cleaned || fallback;
  };

  const cropSlug = sanitizePart(rawCrop, 'Crop');
  const diseaseSlug = sanitizePart(rawDisease, 'Diagnosis');
  return `Plant_Disease_Report_${cropSlug}_${diseaseSlug}_${langSuffix}.pdf`;
}

function normalizeConfidencePct(val) {
  if (typeof val !== 'number' || Number.isNaN(val)) return null;
  const pct = val <= 1.0 ? val * 100 : val;
  return Math.min(100, Math.max(0, pct));
}

function formatConfidencePercent(val) {
  const pct = normalizeConfidencePct(val);
  if (pct === null) return 'N/A';
  return `${pct.toFixed(2)}%`;
}

function sanitizePdfText(text, { trimEdges = true } = {}) {
  if (text === null || text === undefined) return '';
  let result = String(text)
    // Remove variation selectors and common emoji blocks that lack glyphs in NotoSans TTFs
    .replace(/[\uFE00-\uFE0F]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/[\u2600-\u27BF]/g, '')
    .replace(/\s+/g, ' ');
  return trimEdges ? result.trim() : result;
}

/**
 * Converts Markdown-annotated text into a pdfmake text token array without raw '*' / '`' symbols.
 */
function markdownToPdfTextRuns(rawText, baseStyle = {}) {
  const cleaned = sanitizePdfText(rawText, { trimEdges: true });
  if (!cleaned) return '';

  const tokens = parseInlineMarkdownTokens(cleaned);
  if (!tokens || tokens.length === 0) {
    return { text: stripRawMarkdownSymbols(cleaned), ...baseStyle };
  }

  return tokens.map((token) => {
    const cleanToken = sanitizePdfText(token.text, { trimEdges: false });
    if (token.type === 'bold') {
      return { text: cleanToken, bold: true, ...baseStyle };
    }
    if (token.type === 'link') {
      return {
        text: cleanToken,
        color: PALETTE.primary,
        decoration: 'underline',
        link: token.href,
        ...baseStyle,
      };
    }
    if (token.type === 'code') {
      return { text: cleanToken, bold: true, color: PALETTE.teal, ...baseStyle };
    }
    return { text: cleanToken, ...baseStyle };
  });
}

function localizeCropName(rawCrop, lang) {
  if (!rawCrop) return lang === 'kn' ? 'ಬೆಳೆ' : 'Crop';
  const clean = String(rawCrop).trim();
  const mapped = CROP_NAMES_MAP?.[lang]?.[clean] || CROP_NAMES_MAP?.[lang]?.[clean.replace(/\s+/g, '_')];
  return mapped || clean.replace(/_/g, ' ');
}

function localizeDiseaseName(rawDisease, isHealthy, lang) {
  if (isHealthy) {
    return lang === 'kn' ? 'ಆರೋಗ್ಯಕರ ಬೆಳೆ' : 'Healthy Plant';
  }
  if (!rawDisease) return '';
  const clean = String(rawDisease).trim();
  const mapped =
    DISEASE_NAMES_MAP?.[lang]?.[clean] ||
    DISEASE_NAMES_MAP?.[lang]?.[clean.replace(/\s+/g, '_')];
  return mapped || clean.replace(/_/g, ' ');
}

function extractActiveState(analysisResult, lang) {
  const safeResult = analysisResult || {};
  const bundle =
    safeResult.translations?.[lang] ||
    (safeResult.language === lang ? safeResult : null) ||
    safeResult.translations?.en ||
    safeResult;

  const decision = bundle?.decision || safeResult.decision || {};
  const advisory = bundle?.advisory || safeResult.advisory || {};
  const multiComp = safeResult.multi_image_comparison || {};
  const perImageEvals = Array.isArray(safeResult.per_image_evaluations)
    ? safeResult.per_image_evaluations
    : [];
  const primaryPrediction = perImageEvals[0]?.prediction || {};
  const top5 = Array.isArray(primaryPrediction.top_5_predictions)
    ? primaryPrediction.top_5_predictions
    : [];

  const isHealthy = Boolean(decision.is_healthy ?? primaryPrediction.is_healthy);
  const cropName = sanitizePdfText(
    decision.crop_localized ||
      bundle?.crop ||
      decision.crop ||
      localizeCropName(primaryPrediction.crop, lang)
  );
  const mappedDiseaseEn =
    lang === 'en' && primaryPrediction.disease_name
      ? DISEASE_NAMES_MAP?.en?.[primaryPrediction.disease_name]
      : null;
  const rawDiseaseCandidate =
    mappedDiseaseEn ||
    decision.disease_category_localized ||
    bundle?.disease ||
    decision.disease_category ||
    localizeDiseaseName(primaryPrediction.disease_name, isHealthy, lang);
  const diseaseName = sanitizePdfText(rawDiseaseCandidate);

  const confidenceRaw =
    decision.confidence_level !== undefined
      ? decision.confidence_level
      : primaryPrediction.confidence;

  const labels = PDF_LABELS[lang];
  const uncertaintyRaw = String(decision.uncertainty_level || '').toLowerCase();
  const uncertaintyText = sanitizePdfText(
    decision.uncertainty_level_localized ||
      (uncertaintyRaw === 'high'
        ? labels.uncertaintyHigh
        : uncertaintyRaw === 'moderate'
        ? labels.uncertaintyModerate
        : labels.uncertaintyLow)
  );

  const reportId =
    safeResult.report_id ||
    safeResult.diagnosis_id ||
    safeResult.record_id ||
    (safeResult.id !== undefined && safeResult.id !== null ? String(safeResult.id) : null);

  return {
    bundle,
    decision,
    advisory,
    multiComp,
    perImageEvals,
    primaryPrediction,
    top5,
    isHealthy,
    cropName,
    diseaseName,
    confidenceRaw,
    confidencePct: normalizeConfidencePct(confidenceRaw),
    confidenceFormatted: formatConfidencePercent(confidenceRaw),
    uncertaintyRaw,
    uncertaintyText,
    imagesProcessed:
      safeResult.images_processed || multiComp.total_images || perImageEvals.length || 0,
    conclusionText: sanitizePdfText(
      decision.final_conclusion_localized || bundle?.final_conclusion || decision.final_conclusion
    ),
    reasoningText: sanitizePdfText(
      decision.reasoning_localized || bundle?.reasoning || decision.reasoning
    ),
    recommendationText: sanitizePdfText(
      decision.recommendation_localized || bundle?.recommendation || decision.recommendation
    ),
    reportId: reportId ? sanitizePdfText(reportId) : null,
  };
}

function localizeQualityStatus(status, labels) {
  const s = String(status || '').toLowerCase();
  if (s === 'enhanced') return labels.qualityEnhanced;
  if (s === 'unusable') return labels.qualityUnusable;
  return labels.qualityUsable;
}

function localizeAgreementStatus(status, labels) {
  const s = String(status || '').toLowerCase();
  if (s === 'strong_agreement') return labels.agreementStrong;
  if (s === 'partial_agreement') return labels.agreementPartial;
  if (s === 'conflict_detected' || s === 'disagreement') return labels.agreementConflict;
  return labels.agreementBaseline;
}

function localizeDecisionType(decisionCode, labels) {
  if (decisionCode === 'request_another_image') return labels.decisionReupload;
  if (decisionCode === 'uncertain_result') return labels.decisionUncertain;
  return labels.decisionConclusive;
}

function buildBotanicalEmblemSvg() {
  return `<svg width="58" height="58" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="30" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/>
    <path d="M18 44 C18 24, 34 15, 48 16 C47 32, 39 46, 20 46 Z" fill="#15803d"/>
    <path d="M20 45 C28 36, 36 27, 46 18" stroke="#dcfce7" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="46" cy="18" r="3" fill="#0f766e"/>
    <circle cx="29" cy="34" r="2.2" fill="#bbf7d0"/>
    <circle cx="38" cy="26" r="2.2" fill="#bbf7d0"/>
  </svg>`;
}

function buildSectionBanner(title, subtitle, accentColor = PALETTE.primary, marginBottom = 10) {
  return {
    margin: [0, 0, 0, marginBottom],
    unbreakable: true,
    table: {
      widths: [5, '*'],
      body: [
        [
          { text: '', fillColor: accentColor, border: [false, false, false, false] },
          {
            stack: [
              { text: title, style: 'sectionTitle', color: PALETTE.primaryDark },
              subtitle
                ? { text: subtitle, style: 'sectionSubtitle', margin: [0, 1.5, 0, 0] }
                : { text: '', margin: [0, 0, 0, 0] },
            ],
            fillColor: PALETTE.primarySoft,
            margin: [10, 6, 10, 6],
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

function buildSectionCard(
  section,
  lang,
  accentColor = PALETTE.primary,
  { compact = false, unbreakable = false } = {}
) {
  const bodySize = compact ? 9.3 : 9.8;
  const bodyLineHeight = lang === 'kn' ? (compact ? 1.38 : 1.44) : (compact ? 1.24 : 1.3);
  const itemGap = compact ? 2 : 3.5;

  const stack = [];
  for (const block of section.blocks || []) {
    if (block.type === 'paragraph') {
      stack.push({
        text: markdownToPdfTextRuns(block.text, { fontSize: bodySize, color: PALETTE.slateText }),
        margin: [0, 0, 0, compact ? 3.5 : 5],
        lineHeight: bodyLineHeight,
      });
    } else if (block.type === 'ordered-list' && Array.isArray(block.items) && block.items.length > 0) {
      stack.push({
        ol: block.items.map((item) => ({
          text: markdownToPdfTextRuns(item, { fontSize: bodySize, color: PALETTE.slateText }),
          margin: [0, 0, 0, itemGap],
          lineHeight: bodyLineHeight,
        })),
        margin: [4, 1, 0, compact ? 2 : 4],
      });
    } else if (block.type === 'bullet-list' && Array.isArray(block.items) && block.items.length > 0) {
      stack.push({
        ul: block.items.map((item) => ({
          text: markdownToPdfTextRuns(item, { fontSize: bodySize, color: PALETTE.slateText }),
          margin: [0, 0, 0, itemGap],
          lineHeight: bodyLineHeight,
        })),
        margin: [4, 1, 0, compact ? 2 : 4],
      });
    }
  }

  if (stack.length === 0) return null;

  const isWarning = section.key === 'safety_warning' || section.variant === 'warning';
  const cardBg = isWarning ? PALETTE.warnBg : PALETTE.white;
  const borderCol = isWarning ? PALETTE.warnBorder : PALETTE.border;
  const headerBarColor = isWarning ? PALETTE.warnDark : accentColor;
  const headerBg = isWarning ? '#fef3c7' : PALETTE.primarySoft;

  return {
    margin: [0, 0, 0, compact ? 6.5 : 9],
    unbreakable,
    table: {
      widths: ['*'],
      headerRows: 1,
      body: [
        [
          {
            text: sanitizePdfText(section.title),
            bold: true,
            fontSize: compact ? 10.5 : 11.2,
            color: headerBarColor,
            fillColor: headerBg,
            margin: compact ? [9, 4.5, 9, 4.5] : [10, 5.5, 10, 5.5],
          },
        ],
        [
          {
            stack,
            fillColor: cardBg,
            margin: compact ? [9, 5.5, 9, 4.5] : [10, 7, 10, 5.5],
          },
        ],
      ],
    },
    layout: {
      hLineWidth: () => 0.75,
      vLineWidth: (i) => (i === 0 ? 3 : 0.75),
      hLineColor: () => borderCol,
      vLineColor: (i) => (i === 0 ? headerBarColor : borderCol),
    },
  };
}

function buildCoverPage(state, labels, timestampStr) {
  const coverRows = [];
  if (state.reportId) {
    coverRows.push([labels.metaReportId, state.reportId]);
  }
  coverRows.push(
    [labels.metaGeneratedAt, timestampStr],
    [labels.metaLanguage, labels.languageValue],
    [labels.metaArchitecture, labels.architectureValue],
    [
      labels.metaImagesCount,
      `${state.imagesProcessed} ${state.imagesProcessed === 1 ? (labels === PDF_LABELS.kn ? 'ಚಿತ್ರ' : 'Image') : (labels === PDF_LABELS.kn ? 'ಚಿತ್ರಗಳು' : 'Images')}`,
    ]
  );

  return [
    {
      canvas: [
        { type: 'rect', x: 0, y: 0, w: 511, h: 10, color: PALETTE.primaryDark },
        { type: 'rect', x: 0, y: 12, w: 511, h: 3, color: PALETTE.teal },
      ],
      margin: [0, 0, 0, 26],
    },
    {
      columns: [
        { svg: buildBotanicalEmblemSvg(), width: 64 },
        {
          width: '*',
          margin: [14, 2, 0, 0],
          stack: [
            {
              text: labels.projectIdLabel,
              bold: true,
              fontSize: 10.5,
              color: PALETTE.teal,
              margin: [0, 0, 0, 4],
            },
            {
              text: labels.systemName,
              bold: true,
              fontSize: 13.5,
              color: PALETTE.slateDark,
              lineHeight: 1.3,
            },
          ],
        },
      ],
      margin: [0, 0, 0, 28],
    },
    {
      table: {
        widths: ['*'],
        body: [
          [
            {
              fillColor: PALETTE.primarySoft,
              margin: [22, 26, 22, 26],
              stack: [
                {
                  text: labels.reportTitle,
                  bold: true,
                  fontSize: 22,
                  color: PALETTE.primaryDark,
                  lineHeight: 1.32,
                  margin: [0, 0, 0, 10],
                },
                {
                  text: labels.coverTagline,
                  fontSize: 11,
                  color: PALETTE.slateMuted,
                  lineHeight: 1.4,
                  margin: [0, 0, 0, 18],
                },
                {
                  canvas: [
                    { type: 'line', x1: 0, y1: 0, x2: 465, y2: 0, lineWidth: 1, lineColor: PALETTE.primary },
                  ],
                  margin: [0, 0, 0, 16],
                },
                {
                  columns: [
                    {
                      width: '*',
                      stack: [
                        { text: labels.fieldCrop, fontSize: 9, color: PALETTE.slateMuted },
                        {
                          text: state.cropName,
                          bold: true,
                          fontSize: 14,
                          color: PALETTE.slateDark,
                          margin: [0, 2, 0, 0],
                        },
                      ],
                    },
                    {
                      width: '*',
                      stack: [
                        { text: labels.fieldDisease, fontSize: 9, color: PALETTE.slateMuted },
                        {
                          text: state.diseaseName,
                          bold: true,
                          fontSize: 14,
                          color: state.isHealthy ? PALETTE.primary : PALETTE.dangerDark,
                          margin: [0, 2, 0, 0],
                        },
                      ],
                    },
                    {
                      width: 'auto',
                      stack: [
                        { text: labels.fieldConfidence, fontSize: 9, color: PALETTE.slateMuted },
                        {
                          text: state.confidenceFormatted,
                          bold: true,
                          fontSize: 14,
                          color: PALETTE.teal,
                          margin: [0, 2, 0, 0],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 1,
        vLineWidth: (i) => (i === 0 ? 5 : 1),
        hLineColor: () => '#bbf7d0',
        vLineColor: (i) => (i === 0 ? PALETTE.primaryDark : '#bbf7d0'),
      },
      margin: [0, 0, 0, 28],
    },
    {
      table: {
        widths: ['38%', '62%'],
        body: coverRows.map(([k, v], idx) => [
          {
            text: k,
            bold: true,
            fontSize: 10,
            color: PALETTE.slateMuted,
            fillColor: idx % 2 === 0 ? PALETTE.stripe : PALETTE.white,
            margin: [10, 8, 10, 8],
          },
          {
            text: v,
            bold: true,
            fontSize: 10,
            color: PALETTE.slateDark,
            fillColor: idx % 2 === 0 ? PALETTE.stripe : PALETTE.white,
            margin: [10, 8, 10, 8],
          },
        ]),
      },
      layout: {
        hLineWidth: () => 0.6,
        vLineWidth: () => 0.6,
        hLineColor: () => PALETTE.border,
        vLineColor: () => PALETTE.border,
      },
      margin: [0, 0, 0, 36],
    },
    {
      table: {
        widths: ['*'],
        body: [
          [
            {
              text: labels.coverFooterNote,
              fontSize: 9.2,
              color: PALETTE.slateMuted,
              lineHeight: 1.4,
              fillColor: PALETTE.tealSoft,
              margin: [12, 10, 12, 10],
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 0.75,
        vLineWidth: () => 0.75,
        hLineColor: () => '#99f6e4',
        vLineColor: () => '#99f6e4',
      },
    },
  ];
}

function buildDiagnosisSummaryPage(state, labels, lang, leafThumbnails) {
  const statusDisplay = state.isHealthy ? labels.statusHealthy : labels.statusDiseased;
  const decisionStage = localizeDecisionType(state.decision.decision, labels);
  const confBarWidth = state.confidencePct !== null ? Math.round((state.confidencePct / 100) * 180) : 0;

  const content = [
    { ...buildSectionBanner(labels.sec1Banner, labels.sec1Subtitle), pageBreak: 'before' },
    {
      unbreakable: true,
      margin: [0, 0, 0, 14],
      table: {
        widths: ['36%', '64%'],
        body: [
          [
            { text: labels.fieldCrop, bold: true, color: PALETTE.slateMuted, fillColor: PALETTE.stripe, margin: [10, 7, 10, 7] },
            { text: state.cropName, bold: true, fontSize: 11.5, color: PALETTE.slateDark, margin: [10, 7, 10, 7] },
          ],
          [
            { text: labels.fieldDisease, bold: true, color: PALETTE.slateMuted, fillColor: PALETTE.stripe, margin: [10, 7, 10, 7] },
            {
              text: state.diseaseName,
              bold: true,
              fontSize: 11.5,
              color: state.isHealthy ? PALETTE.primary : PALETTE.dangerDark,
              margin: [10, 7, 10, 7],
            },
          ],
          [
            { text: labels.fieldConfidence, bold: true, color: PALETTE.slateMuted, fillColor: PALETTE.stripe, margin: [10, 7, 10, 7] },
            {
              margin: [10, 7, 10, 7],
              stack: [
                {
                  text: state.confidenceFormatted,
                  bold: true,
                  fontSize: 11.5,
                  color: PALETTE.teal,
                  margin: [0, 0, 0, 4],
                },
                {
                  canvas: [
                    { type: 'rect', x: 0, y: 0, w: 180, h: 6, r: 3, color: PALETTE.borderSoft },
                    {
                      type: 'rect',
                      x: 0,
                      y: 0,
                      w: Math.max(2, confBarWidth),
                      h: 6,
                      r: 3,
                      color: state.isHealthy ? PALETTE.primary : PALETTE.teal,
                    },
                  ],
                },
              ],
            },
          ],
          [
            { text: labels.fieldPredictionStatus, bold: true, color: PALETTE.slateMuted, fillColor: PALETTE.stripe, margin: [10, 7, 10, 7] },
            {
              text: `${statusDisplay} (${decisionStage})`,
              bold: true,
              color: state.isHealthy ? PALETTE.primaryDark : PALETTE.dangerDark,
              margin: [10, 7, 10, 7],
            },
          ],
          [
            { text: labels.fieldUncertainty, bold: true, color: PALETTE.slateMuted, fillColor: PALETTE.stripe, margin: [10, 7, 10, 7] },
            { text: state.uncertaintyText, bold: true, color: PALETTE.slateText, margin: [10, 7, 10, 7] },
          ],
          [
            { text: labels.fieldImageCount, bold: true, color: PALETTE.slateMuted, fillColor: PALETTE.stripe, margin: [10, 7, 10, 7] },
            { text: String(state.imagesProcessed), bold: true, color: PALETTE.slateDark, margin: [10, 7, 10, 7] },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 0.7,
        vLineWidth: () => 0.7,
        hLineColor: () => PALETTE.border,
        vLineColor: () => PALETTE.border,
      },
    },
  ];

  // Diagnosis Summary & Rationale Panel (only render lines with actual data)
  const summaryStack = [];
  if (state.conclusionText) {
    summaryStack.push({
      text: [
        { text: `${labels.conclusionLabel}: `, bold: true, color: PALETTE.primaryDark },
        { text: state.conclusionText, color: PALETTE.slateText },
      ],
      margin: [0, 0, 0, 6],
    });
  }
  if (state.reasoningText) {
    summaryStack.push({
      text: [
        { text: `${labels.rationaleLabel}: `, bold: true, color: PALETTE.primaryDark },
        { text: state.reasoningText, color: PALETTE.slateText },
      ],
      margin: [0, 0, 0, 6],
    });
  }
  if (state.recommendationText) {
    summaryStack.push({
      text: [
        { text: `${labels.recommendationLabel}: `, bold: true, color: PALETTE.teal },
        { text: state.recommendationText, color: PALETTE.slateText },
      ],
    });
  }

  if (summaryStack.length > 0) {
    content.push({
      unbreakable: true,
      margin: [0, 0, 0, 14],
      table: {
        widths: ['*'],
        body: [
          [
            {
              text: labels.diagnosisSummaryHeading,
              bold: true,
              fontSize: 11,
              color: PALETTE.white,
              fillColor: PALETTE.primaryDark,
              margin: [10, 6, 10, 6],
            },
          ],
          [
            {
              stack: summaryStack,
              fillColor: PALETTE.primarySoft,
              margin: [10, 8, 10, 8],
              lineHeight: lang === 'kn' ? 1.48 : 1.35,
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 0.75,
        vLineWidth: () => 0.75,
        hLineColor: () => '#bbf7d0',
        vLineColor: () => '#bbf7d0',
      },
    });
  }

  // Leaf Photo Thumbnails (only when actual image data exists)
  const validThumbs = Array.isArray(leafThumbnails)
    ? leafThumbnails.filter((item) => item && item.dataUrl)
    : [];

  if (validThumbs.length > 0) {
    const thumbCells = validThumbs.slice(0, 3).map((thumb, idx) => {
      const evalEntry = state.perImageEvals[idx]?.quality;
      const qualText = evalEntry ? localizeQualityStatus(evalEntry.status, labels) : '';
      return {
        stack: [
          {
            image: thumb.dataUrl,
            fit: [148, 108],
            alignment: 'center',
            margin: [0, 0, 0, 5],
          },
          {
            text: `${labels.thumbnailCaptionPrefix} ${idx + 1}`,
            bold: true,
            fontSize: 9.2,
            alignment: 'center',
            color: PALETTE.slateDark,
          },
          qualText
            ? {
                text: qualText,
                fontSize: 8.5,
                alignment: 'center',
                color: PALETTE.primary,
                margin: [0, 1, 0, 0],
              }
            : { text: '' },
        ],
        fillColor: PALETTE.stripe,
        margin: [6, 8, 6, 8],
      };
    });

    while (thumbCells.length < 3) {
      thumbCells.push({ text: '', border: [false, false, false, false] });
    }

    content.push({
      unbreakable: true,
      margin: [0, 2, 0, 6],
      stack: [
        {
          text: labels.thumbnailsHeading,
          bold: true,
          fontSize: 11,
          color: PALETTE.primaryDark,
          margin: [0, 0, 0, 6],
        },
        {
          table: {
            widths: ['*', '*', '*'],
            body: [thumbCells],
          },
          layout: {
            hLineWidth: () => 0.6,
            vLineWidth: () => 0.6,
            hLineColor: () => PALETTE.borderSoft,
            vLineColor: () => PALETTE.borderSoft,
          },
        },
      ],
    });
  }

  return content;
}

function formatImageQualityDetails(perImageEvals, labels) {
  if (!perImageEvals || perImageEvals.length === 0) return labels.notReported;
  return perImageEvals
    .map((ev, idx) => {
      const q = ev.quality || {};
      const m = q.metrics || {};
      const parts = [];
      const blur = m.blur_score ?? m.blur_variance;
      if (typeof blur === 'number') parts.push(`${labels.metricBlur}: ${blur.toFixed(1)}`);
      if (typeof m.brightness === 'number') parts.push(`${labels.metricBrightness}: ${m.brightness.toFixed(1)}`);
      if (typeof m.contrast === 'number') parts.push(`${labels.metricContrast}: ${m.contrast.toFixed(1)}`);
      if (Array.isArray(m.resolution) && m.resolution.length === 2) {
        parts.push(`${labels.metricResolution}: ${m.resolution[0]}x${m.resolution[1]}`);
      }
      const prefix = perImageEvals.length > 1 ? `${labels.metricImage} ${idx + 1} — ` : '';
      return `${prefix}${parts.join(' | ') || labels.notReported}`;
    })
    .join('\n');
}

function formatFeatureDetails(perImageEvals, labels) {
  if (!perImageEvals || perImageEvals.length === 0) return labels.notReported;
  return perImageEvals
    .map((ev, idx) => {
      const f = ev.features || {};
      const c = f.color_statistics || {};
      const tex = f.texture_statistics || {};
      const parts = [];
      if (typeof f.leaf_coverage_ratio === 'number') {
        parts.push(`${labels.metricCoverage}: ${(f.leaf_coverage_ratio * 100).toFixed(1)}%`);
      }
      if (typeof f.estimated_lesion_area_pct === 'number') {
        parts.push(`${labels.metricLesion}: ${f.estimated_lesion_area_pct.toFixed(1)}%`);
      }
      if (typeof f.healthy_tissue_pct === 'number') {
        parts.push(`${labels.metricHealthy}: ${f.healthy_tissue_pct.toFixed(1)}%`);
      }
      if (typeof c.chlorosis_index === 'number') {
        parts.push(`${labels.metricChlorosis}: ${c.chlorosis_index.toFixed(2)}`);
      }
      const texContrast = tex.contrast_energy ?? tex.contrast;
      if (typeof texContrast === 'number') {
        parts.push(`${labels.metricTexContrast}: ${texContrast.toFixed(2)}`);
      }
      if (typeof tex.homogeneity === 'number') {
        parts.push(`${labels.metricTexHomog}: ${tex.homogeneity.toFixed(2)}`);
      }
      const prefix = perImageEvals.length > 1 ? `${labels.metricImage} ${idx + 1} — ` : '';
      return `${prefix}${parts.join(' | ') || labels.notReported}`;
    })
    .join('\n');
}

function buildSevenComponentPage(state, labels, lang, advisorySections) {
  const { perImageEvals, multiComp, primaryPrediction, decision, advisory } = state;

  // Component 1 status (deduplicate identical statuses across images)
  const c1Status =
    perImageEvals.length > 0
      ? [...new Set(perImageEvals.map((e) => localizeQualityStatus(e.quality?.status, labels)))].join(', ')
      : labels.notReported;

  // Component 2 status
  const c2Status =
    perImageEvals.some((e) => e.features) ? labels.featureAnalyzed : labels.notReported;

  // Component 3 details
  const c3Status = primaryPrediction.weights_loaded
    ? labels.modelWeightsLoaded
    : primaryPrediction.predicted_class
    ? labels.modelWeightsFallback
    : labels.notReported;

  const formatPredLabel = (p) => {
    const pvLabel = p.plantvillage_label || p.class_name;
    const isPrimary = pvLabel && decision.plantvillage_label && pvLabel === decision.plantvillage_label;
    const c = isPrimary ? state.cropName : localizeCropName(p.crop, lang);
    const d = isPrimary
      ? state.diseaseName
      : localizeDiseaseName(p.disease_name, p.is_healthy, lang);
    return `${c} - ${d} (${formatConfidencePercent(p.confidence)})`;
  };

  let c3Details = labels.notReported;
  if (perImageEvals.length > 0 && primaryPrediction.confidence !== undefined) {
    const topStr = `${labels.metricTopPred}: ${formatPredLabel(primaryPrediction)}`;
    if (perImageEvals.length > 1) {
      const perLines = perImageEvals.map((e, i) => `${labels.metricImage} ${i + 1}: ${formatPredLabel(e.prediction || {})}`);
      c3Details = `${topStr}\n${perLines.join(' | ')}`;
    } else {
      c3Details = topStr;
    }
  }

  // Component 4 details
  const c4Status = multiComp.status
    ? localizeAgreementStatus(multiComp.status, labels)
    : labels.notReported;

  const c4Parts = [];
  if (multiComp.agreement_ratio !== undefined) {
    c4Parts.push(`${labels.metricAgreementRatio}: ${(multiComp.agreement_ratio * 100).toFixed(1)}%`);
  }
  if (multiComp.mean_confidence !== undefined) {
    c4Parts.push(`${labels.metricMeanConf}: ${formatConfidencePercent(multiComp.mean_confidence)}`);
  }
  if (typeof multiComp.confidence_variance === 'number') {
    c4Parts.push(`${labels.metricVariance}: ${multiComp.confidence_variance.toFixed(4)}`);
  }
  if (lang === 'en' && multiComp.summary) {
    c4Parts.push(sanitizePdfText(multiComp.summary).replace(/([A-Za-z])_([A-Za-z])/g, '$1 $2'));
  }
  const c4Details = c4Parts.length > 0 ? c4Parts.join(' | ') : labels.notReported;

  // Component 5 details
  const c5Status = decision.decision
    ? `${localizeDecisionType(decision.decision, labels)} (${state.uncertaintyText})`
    : labels.notReported;
  const c5Details = [state.conclusionText, state.reasoningText].filter(Boolean).join(' ') || labels.notReported;

  // Component 6 details
  const c6Status = advisory && Object.keys(advisory).length > 0
    ? state.isHealthy
      ? labels.advisoryHealthy
      : labels.advisoryMatched
    : labels.notReported;
  const c6Parts = [];
  if (advisory.pathogen) {
    c6Parts.push(`${labels.metricPathogen}: ${sanitizePdfText(advisory.pathogen)}`);
  }
  if (advisory.source_institution) {
    c6Parts.push(`${labels.metricSource}: ${sanitizePdfText(advisory.source_institution)}`);
  }
  if (advisorySections.length > 0) {
    c6Parts.push(`${labels.metricSectionsCount}: ${advisorySections.length}`);
  }
  const c6Details = c6Parts.length > 0 ? c6Parts.join(' | ') : labels.notReported;

  // Component 7 details
  const c7Status = labels.translationActive;
  const c7Details = `${labels.metaLanguage}: ${labels.languageValue}`;

  const rows = [
    ['1', labels.components.c1Name, c1Status, formatImageQualityDetails(perImageEvals, labels)],
    ['2', labels.components.c2Name, c2Status, formatFeatureDetails(perImageEvals, labels)],
    ['3', labels.components.c3Name, c3Status, c3Details],
    ['4', labels.components.c4Name, c4Status, c4Details],
    ['5', labels.components.c5Name, c5Status, c5Details],
    ['6', labels.components.c6Name, c6Status, c6Details],
    ['7', labels.components.c7Name, c7Status, c7Details],
  ];

  const tableBody = [
    [
      { text: labels.colNo, bold: true, fontSize: 8.6, color: PALETTE.white, fillColor: PALETTE.primaryDark, alignment: 'center', margin: [3, 4, 3, 4] },
      { text: labels.colComponent, bold: true, fontSize: 8.6, color: PALETTE.white, fillColor: PALETTE.primaryDark, margin: [5, 4, 5, 4] },
      { text: labels.colStatus, bold: true, fontSize: 8.6, color: PALETTE.white, fillColor: PALETTE.primaryDark, margin: [5, 4, 5, 4] },
      { text: labels.colDetails, bold: true, fontSize: 8.6, color: PALETTE.white, fillColor: PALETTE.primaryDark, margin: [5, 4, 5, 4] },
    ],
    ...rows.map((r, idx) => {
      const bg = idx % 2 === 1 ? PALETTE.stripe : PALETTE.white;
      return [
        { text: r[0], bold: true, fontSize: 8.3, alignment: 'center', color: PALETTE.primaryDark, fillColor: bg, margin: [3, 3, 3, 3] },
        { text: r[1], bold: true, fontSize: 8.3, color: PALETTE.slateDark, fillColor: bg, margin: [4, 3, 4, 3] },
        { text: r[2], bold: true, fontSize: 8.0, color: PALETTE.teal, fillColor: bg, margin: [4, 3, 4, 3] },
        { text: r[3], fontSize: 8.0, color: PALETTE.slateText, fillColor: bg, lineHeight: lang === 'kn' ? 1.2 : 1.18, margin: [4, 3, 4, 3] },
      ];
    }),
  ];

  const content = [
    { ...buildSectionBanner(labels.sec2Banner, labels.sec2Subtitle, PALETTE.teal, 6), pageBreak: 'before' },
    {
      margin: [0, 0, 0, 7],
      table: {
        headerRows: 1,
        dontBreakRows: true,
        widths: [20, 108, 94, '*'],
        body: tableBody,
      },
      layout: {
        hLineWidth: () => 0.65,
        vLineWidth: () => 0.65,
        hLineColor: () => PALETTE.border,
        vLineColor: () => PALETTE.border,
      },
    },
  ];

  // Top-5 Probability Table if available
  if (state.top5.length > 0) {
    const top5Body = [
      [
        { text: labels.colRank, bold: true, fontSize: 8.4, color: PALETTE.white, fillColor: PALETTE.teal, alignment: 'center', margin: [4, 3.5, 4, 3.5] },
        { text: labels.colCandidate, bold: true, fontSize: 8.4, color: PALETTE.white, fillColor: PALETTE.teal, margin: [6, 3.5, 6, 3.5] },
        { text: labels.colProbability, bold: true, fontSize: 8.4, color: PALETTE.white, fillColor: PALETTE.teal, alignment: 'right', margin: [6, 3.5, 8, 3.5] },
      ],
      ...state.top5.slice(0, 5).map((cand, idx) => {
        const pct = normalizeConfidencePct(cand.confidence ?? 0) ?? 0;
        const pvCand = cand.plantvillage_label || cand.class_name;
        const isPrimary = pvCand && decision.plantvillage_label && pvCand === decision.plantvillage_label;
        const cName = isPrimary ? state.cropName : localizeCropName(cand.crop, lang);
        const dName = isPrimary
          ? state.diseaseName
          : localizeDiseaseName(cand.disease_name, cand.is_healthy, lang);
        const bg = idx === 0 ? PALETTE.primarySoft : idx % 2 === 1 ? PALETTE.stripe : PALETTE.white;
        return [
          { text: String(idx + 1), bold: idx === 0, fontSize: 8.2, alignment: 'center', color: PALETTE.slateDark, fillColor: bg, margin: [4, 2.5, 4, 2.5] },
          { text: `${cName} — ${dName}`, bold: idx === 0, fontSize: 8.2, color: PALETTE.slateDark, fillColor: bg, margin: [6, 2.5, 6, 2.5] },
          { text: `${pct.toFixed(2)}%`, bold: idx === 0, fontSize: 8.2, color: idx === 0 ? PALETTE.primaryDark : PALETTE.slateMuted, alignment: 'right', fillColor: bg, margin: [6, 2.5, 8, 2.5] },
        ];
      }),
    ];

    content.push({
      unbreakable: true,
      stack: [
        {
          text: labels.top5Heading,
          bold: true,
          fontSize: 9.6,
          color: PALETTE.teal,
          margin: [0, 0, 0, 3],
        },
        {
          table: {
            headerRows: 1,
            widths: [32, '*', 76],
            body: top5Body,
          },
          layout: {
            hLineWidth: () => 0.6,
            vLineWidth: () => 0.6,
            hLineColor: () => PALETTE.border,
            vLineColor: () => PALETTE.border,
          },
        },
      ],
    });
  }

  return content;
}

function buildDiseaseInfoPage(advisorySections, labels, lang) {
  const byKey = new Map(advisorySections.map((s) => [s.key, s]));
  const orderedKeys = ['overview', 'causes_pathogen', 'symptoms', 'spread'];
  const cards = orderedKeys
    .map((key) => byKey.get(key))
    .filter(Boolean)
    .map((sec) => buildSectionCard(sec, lang, PALETTE.primary))
    .filter(Boolean);

  if (cards.length === 0) return [];

  return [
    { ...buildSectionBanner(labels.sec3Banner, labels.sec3Subtitle, PALETTE.primary), pageBreak: 'before' },
    ...cards,
  ];
}

function buildAgriculturalAdvisoryPage(advisorySections, state, labels, lang) {
  const byKey = new Map(advisorySections.map((s) => [s.key, s]));
  const orderedKeys = ['management', 'organic', 'prevention', 'general'];
  const cards = orderedKeys
    .map((key) => byKey.get(key))
    .filter(Boolean)
    .map((sec) => buildSectionCard(sec, lang, PALETTE.primary))
    .filter(Boolean);

  // Add Practical Actions for Farmers highlighted card strictly from existing decision recommendation / actual actions
  if (state.recommendationText) {
    const practicalCard = buildSectionCard(
      {
        key: 'practical',
        title: labels.practicalHeading,
        variant: 'management',
        blocks: [
          {
            type: 'paragraph',
            text: `**${labels.practicalTitle}:** ${state.recommendationText}`,
          },
        ],
      },
      lang,
      PALETTE.teal
    );
    if (practicalCard) cards.push(practicalCard);
  }

  if (cards.length === 0) return [];

  return [
    { ...buildSectionBanner(labels.sec4Banner, labels.sec4Subtitle, PALETTE.primaryDark), pageBreak: 'before' },
    ...cards,
  ];
}

function buildExpertAndSafetyPage(advisorySections, state, labels, lang) {
  const byKey = new Map(advisorySections.map((s) => [s.key, s]));
  const blocks = [];

  // 1. KVK Expert Guidance from AdvisoryAgent
  const kvkSection = byKey.get('kvk');
  if (kvkSection) {
    const kvkCard = buildSectionCard(kvkSection, lang, PALETTE.teal, { compact: true, unbreakable: true });
    if (kvkCard) blocks.push(kvkCard);
  }

  // 2. When to contact an agricultural expert
  const contactItems = [];
  if (state.uncertaintyRaw === 'high' || state.uncertaintyRaw === 'moderate' || state.decision.needs_reupload) {
    contactItems.push(labels.whenToContactPoints.lowConfOrUncertain);
  }
  contactItems.push(
    labels.whenToContactPoints.rapidSpread,
    labels.whenToContactPoints.regulatedChemicals,
    labels.whenToContactPoints.sampleTips
  );

  const whenCard = buildSectionCard(
    {
      key: 'when_contact',
      title: labels.whenToContactHeading,
      blocks: [{ type: 'ordered-list', items: contactItems }],
    },
    lang,
    PALETTE.teal,
    { compact: true, unbreakable: true }
  );
  if (whenCard) blocks.push(whenCard);

  // 3. Important Safety Warnings (from AdvisoryAgent / Translation Layer)
  const safetySection = byKey.get('safety_warning');
  if (safetySection) {
    const safetyCard = buildSectionCard(safetySection, lang, PALETTE.warnDark, { compact: true, unbreakable: true });
    if (safetyCard) blocks.push(safetyCard);
  }

  // 4. Appropriate limitations of AI-based diagnosis
  const limitationsCard = buildSectionCard(
    {
      key: 'limitations',
      title: labels.aiLimitationsHeading,
      blocks: [{ type: 'bullet-list', items: labels.aiLimitationsPoints }],
    },
    lang,
    PALETTE.slateMuted,
    { compact: true, unbreakable: true }
  );
  if (limitationsCard) blocks.push(limitationsCard);

  // 5. Verified source attribution card when present
  const { advisory } = state;
  if (advisory.source_institution || advisory.source_title || advisory.date_accessed) {
    const sourceLines = [];
    if (advisory.source_institution) {
      sourceLines.push(`**${labels.sourceOrgLabel}:** ${sanitizePdfText(advisory.source_institution)}`);
    }
    if (advisory.source_title) {
      sourceLines.push(`**${labels.sourceDocLabel}:** ${sanitizePdfText(advisory.source_title)}`);
    }
    if (advisory.date_accessed) {
      sourceLines.push(`**${labels.sourceDateLabel}:** ${sanitizePdfText(advisory.date_accessed)}`);
    }
    const sourceCard = buildSectionCard(
      {
        key: 'source_attr',
        title: labels.sourceAttributionHeading,
        blocks: [{ type: 'bullet-list', items: sourceLines }],
      },
      lang,
      PALETTE.primaryDark,
      { compact: true, unbreakable: true }
    );
    if (sourceCard) blocks.push(sourceCard);
  }

  if (blocks.length === 0) return [];

  return [
    { ...buildSectionBanner(labels.sec5Banner, labels.sec5Subtitle, PALETTE.warnDark, 7), pageBreak: 'before' },
    ...blocks,
  ];
}

/**
 * Pure docDefinition builder shared by browser export and Node verification suites.
 */
export function buildPdfDocDefinition({
  analysisResult,
  language = 'en',
  leafThumbnails = [],
  generatedAt = new Date(),
}) {
  const lang = language === 'kn' ? 'kn' : 'en';
  const labels = PDF_LABELS[lang];
  const fontFamily = lang === 'kn' ? 'NotoSansKannada' : 'NotoSans';
  const timestampStr = formatReportTimestamp(generatedAt, lang);
  const state = extractActiveState(analysisResult, lang);

  const advisorySections = buildStructuredAdvisorySections(state.advisory, {
    language: lang,
    crop: state.cropName,
    disease: state.diseaseName,
  });

  const content = [
    ...buildCoverPage(state, labels, timestampStr),
    ...buildDiagnosisSummaryPage(state, labels, lang, leafThumbnails),
    ...buildSevenComponentPage(state, labels, lang, advisorySections),
    ...buildDiseaseInfoPage(advisorySections, labels, lang),
    ...buildAgriculturalAdvisoryPage(advisorySections, state, labels, lang),
    ...buildExpertAndSafetyPage(advisorySections, state, labels, lang),
  ];

  return {
    pageSize: 'A4',
    pageMargins: [42, 60, 42, 54],
    info: {
      title: `${labels.reportTitle} - ${state.cropName} (${state.diseaseName})`,
      author: 'PRJ-17 PlantAI',
      subject: `${state.cropName} - ${state.diseaseName}`,
      creator: 'PRJ-17 Multi-AI Plant Disease Prediction and Advisory System',
    },
    defaultStyle: {
      font: fontFamily,
      fontSize: 10,
      lineHeight: lang === 'kn' ? 1.46 : 1.32,
      color: PALETTE.slateText,
    },
    styles: {
      sectionTitle: {
        fontSize: 13.5,
        bold: true,
        lineHeight: 1.3,
      },
      sectionSubtitle: {
        fontSize: 9.2,
        color: PALETTE.slateMuted,
        lineHeight: 1.3,
      },
    },
    header(currentPage) {
      if (currentPage === 1) return null;
      return {
        margin: [42, 18, 42, 0],
        stack: [
          {
            columns: [
              {
                text: labels.headerTitle,
                bold: true,
                fontSize: 8.4,
                color: PALETTE.primaryDark,
                width: '*',
              },
              {
                text: `${state.cropName}  •  ${state.diseaseName}`,
                fontSize: 8.4,
                color: PALETTE.slateMuted,
                alignment: 'right',
                width: 'auto',
              },
            ],
          },
          {
            canvas: [
              { type: 'line', x1: 0, y1: 5, x2: 511, y2: 5, lineWidth: 0.7, lineColor: PALETTE.border },
            ],
          },
        ],
      };
    },
    footer(currentPage, pageCount) {
      if (currentPage === 1) return null;
      return {
        margin: [42, 8, 42, 0],
        stack: [
          {
            canvas: [
              { type: 'line', x1: 0, y1: 0, x2: 511, y2: 0, lineWidth: 0.7, lineColor: PALETTE.border },
            ],
          },
          {
            margin: [0, 6, 0, 0],
            columns: [
              {
                text: `${labels.footerGenerated}: ${timestampStr}  •  ${labels.footerLanguage}`,
                fontSize: 8,
                color: PALETTE.slateMuted,
                width: '*',
              },
              {
                text:
                  lang === 'kn'
                    ? `${labels.pageWord} ${currentPage} ${labels.ofWord} ${pageCount}`
                    : `${labels.pageWord} ${currentPage} ${labels.ofWord} ${pageCount}`,
                bold: true,
                fontSize: 8.4,
                color: PALETTE.primaryDark,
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
    if (typeof window === 'undefined' || typeof Image === 'undefined' || typeof document === 'undefined') {
      resolve(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxW = 420;
        const maxH = 320;
        const ratio = Math.min(maxW / (img.naturalWidth || maxW), maxH / (img.naturalHeight || maxH), 1);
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
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Converts uploaded browser image items ({ preview, file, name }) into safe JPEG data URLs for pdfkit.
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
    } else if (item.file && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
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
 * Generates and downloads a localized, multi-page agricultural PDF report in the browser.
 */
export async function downloadDiagnosisPdfReport({
  analysisResult,
  language = 'en',
  images = [],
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
    generatedAt,
  });

  const filename = buildPdfFilename(analysisResult, lang);
  await pdfMake.createPdf(docDefinition).download(filename);
  return filename;
}
