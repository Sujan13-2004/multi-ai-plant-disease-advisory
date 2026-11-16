import assert from 'node:assert';
import {
  CROP_VOICE_KEYWORDS,
  matchCropFromTranscript,
  buildAdvisorySpeechText,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
} from './src/services/voiceAssistant.js';
import { translations } from './src/i18n/translations.js';

console.log('--- Testing Multilingual Voice Assistance Module ---');

// Test 1: Capability checks in node environment (should return boolean without throwing)
assert.strictEqual(typeof isSpeechRecognitionSupported(), 'boolean');
assert.strictEqual(typeof isSpeechSynthesisSupported(), 'boolean');
console.log('✓ Capability checks verified.');

// Test 2: English Crop Keyword Matching
const testCasesEn = [
  { transcript: 'I want to check my tomato plant leaves', expected: 'Tomato' },
  { transcript: 'potatoes have dark patches', expected: 'Potato' },
  { transcript: 'maize field has yellow streaks', expected: 'Corn' },
  { transcript: 'bell pepper has spotted leaves', expected: 'Pepper' },
  { transcript: 'grape leaf has white powder', expected: 'Grape' },
  { transcript: 'apples have rust marks', expected: 'Apple' },
  { transcript: 'rice paddy blast spots', expected: 'Rice' },
];

for (const { transcript, expected } of testCasesEn) {
  const matched = matchCropFromTranscript(transcript);
  assert.strictEqual(matched, expected, `Failed to match English crop from: "${transcript}"`);
}
console.log('✓ English crop keyword matching verified (7/7 passed).');

// Test 3: Kannada Crop Keyword Matching
const testCasesKn = [
  { transcript: 'ನನ್ನ ಟೊಮೆಟೊ ಗಿಡದಲ್ಲಿ ರೋಗ ಲಕ್ಷಣ ಕಾಣಿಸಿದೆ', expected: 'Tomato' },
  { transcript: 'ಆಲೂಗಡ್ಡೆ ಬೆಳೆಯ ಎಲೆಗಳು ಒಣಗುತ್ತಿವೆ', expected: 'Potato' },
  { transcript: 'ಮೆಕ್ಕೆಜೋಳ ಬೆಳೆಗೆ ಕೀಟ ಬಾಧೆ ಬಂದಿದೆ', expected: 'Corn' },
  { transcript: 'ದ್ರಾಕ್ಷಿ ಹಣ್ಣಿನ ಎಲೆಗಳಲ್ಲಿ ಕಲೆಗಳು', expected: 'Grape' },
  { transcript: 'ಸೇಬು ಮರದ ಎಲೆಗಳು ಕಪ್ಪಾಗಿವೆ', expected: 'Apple' },
  { transcript: 'ಮೆಣಸಿನಕಾಯಿ ಗಿಡದಲ್ಲಿ ನುಸಿ ಬಾಧೆ', expected: 'Pepper' },
  { transcript: 'ಭತ್ತದ ಗದ್ದೆಯಲ್ಲಿ ಎಲೆ ರೋಗ', expected: 'Rice' },
];

for (const { transcript, expected } of testCasesKn) {
  const matched = matchCropFromTranscript(transcript);
  assert.strictEqual(matched, expected, `Failed to match Kannada crop from: "${transcript}"`);
}
console.log('✓ Kannada crop keyword matching verified (7/7 passed).');

// Test 4: Advisory Speech Text Construction (English)
const sampleAdvisory = {
  crop: 'Tomato',
  disease: 'Early Blight',
  confidence: '96.5',
  reasoning: 'Concentric rings with chlorotic halos identified across 2 leaf photographs.',
  symptoms: ['Dark brown concentric rings on lower leaves', 'Yellow chlorotic margins'],
  cultural_management: ['Prune diseased lower foliage', 'Use drip irrigation'],
  organic_biological_methods: ['Apply Trichoderma bio-fungicide', 'Neem oil foliar spray'],
  preventative_measures: ['Practice 2-3 year crop rotation', 'Plant certified resistant seeds'],
  expert_guidance: 'Consult your local Krishi Vigyan Kendra (KVK) if symptoms spread.',
  safety_notice: 'Strict safety protocol: This system does not generate unsupported chemical dosages.',
};

const speechTextEn = buildAdvisorySpeechText(sampleAdvisory, 'en');
assert.ok(speechTextEn.includes('Tomato'));
assert.ok(speechTextEn.includes('Early Blight'));
assert.ok(speechTextEn.includes('96.5 percent'));
assert.ok(speechTextEn.includes('Dark brown concentric rings'));
assert.ok(speechTextEn.includes('Prune diseased lower foliage'));
assert.ok(speechTextEn.includes('Trichoderma'));
assert.ok(speechTextEn.includes('Krishi Vigyan Kendra'));
console.log('✓ English advisory speech text verified.');

// Test 5: Advisory Speech Text Construction (Kannada)
const sampleAdvisoryKn = {
  crop: 'ಟೊಮೆಟೊ',
  disease: 'ಮುಂಚಿನ ಕಳೆ ರೋಗ',
  confidence: '೯೬.೫',
  reasoning: 'ಎರಡು ಎಲೆಯ ಚಿತ್ರಗಳಲ್ಲಿ ಉಂಗುರಾಕಾರದ ಕಲೆಗಳು ಮತ್ತು ಹಳದಿ ವಲಯ ಗುರುತಿಸಲಾಗಿದೆ.',
  symptoms: ['ಎಲೆಗಳ ಮೇಲೆ ಕಪ್ಪು ಉಂಗುರದಂತಹ ಚುಕ್ಕೆಗಳು', 'ಕಲೆಗಳ ಸುತ್ತಲೂ ಹಳದಿ ಬಣ್ಣದ ವಲಯ'],
  cultural_management: ['ಸೋಂಕಿತ ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ಕಿತ್ತು ನಾಶಪಡಿಸಿ', 'ಹನಿ ನೀರಾವರಿ ಬಳಸಿ'],
  organic_biological_methods: ['ಟ್ರೈಕೋಡರ್ಮಾ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕ ಬಳಸಿ', 'ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಣೆ'],
  preventative_measures: ['೨ ರಿಂದ ೩ ವರ್ಷಗಳ ಕಾಲ ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ', 'ರೋಗಮುಕ್ತ ಬೀಜಗಳನ್ನು ಬಳಸಿ'],
  expert_guidance: 'ರೋಗ ಲಕ್ಷಣಗಳು ತೀವ್ರಗೊಂಡರೆ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರವನ್ನು ಸಂಪರ್ಕಿಸಿ.',
  safety_notice: 'ಎಚ್ಚರಿಕೆ: ಈ ವ್ಯವಸ್ಥೆಯು ಯಾವುದೇ ಅನುಮೋದಿತವಲ್ಲದ ಕೀಟನಾಶಕಗಳ ಪ್ರಮಾಣವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ.',
};

const speechTextKn = buildAdvisorySpeechText(sampleAdvisoryKn, 'kn');
assert.ok(speechTextKn.includes('ಟೊಮೆಟೊ'));
assert.ok(speechTextKn.includes('ಮುಂಚಿನ ಕಳೆ ರೋಗ'));
assert.ok(speechTextKn.includes('೯೬.೫'));
assert.ok(speechTextKn.includes('ಕಪ್ಪು ಉಂಗುರದಂತಹ ಚುಕ್ಕೆಗಳು'));
assert.ok(speechTextKn.includes('ಟ್ರೈಕೋಡರ್ಮಾ'));
assert.ok(speechTextKn.includes('ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ'));
console.log('✓ Kannada advisory speech text verified.');

// Test 6: Bilingual Translation Key Symmetry
const requiredKeys = [
  'voiceAssistantTitle',
  'voiceInputSectionTitle',
  'voiceInputPrompt',
  'btnStartSpeaking',
  'btnStopListening',
  'listeningBadge',
  'cropDetectedMsg',
  'recognizedSpeechTitle',
  'recognizedSpeechPlaceholder',
  'voiceOutputSectionTitle',
  'btnReadResults',
  'btnPause',
  'btnResume',
  'btnReplay',
  'btnStopSpeech',
  'audioPlayingState',
  'audioPausedState',
  'audioFinishedState',
  'audioLanguageBadge',
  'voiceNotSupportedTitle',
  'voiceNotSupportedMsg',
  'synthNotSupportedMsg',
  'voicePermissionDeniedMsg',
  'voiceNoSpeechMsg',
];

for (const key of requiredKeys) {
  assert.ok(translations.en[key], `Missing English key: ${key}`);
  assert.ok(translations.kn[key], `Missing Kannada key: ${key}`);
}
console.log(`✓ Bilingual translation dictionary key symmetry verified (${requiredKeys.length}/${requiredKeys.length} keys).`);

console.log('ALL VOICE ASSISTANT TESTS PASSED SUCCESSFULLY!');
