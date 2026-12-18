/**
 * Voice Assistance Service for PRJ-17 Multi-AI Plant Disease Advisory.
 * Provides:
 * 1. Web Speech Recognition (Speech-to-Text in Kannada 'kn-IN' and English 'en-IN'/'en-US').
 * 2. Web Speech Synthesis (Text-to-Speech in Kannada and English with Play, Pause, Replay, Stop).
 * 3. Spoken crop keyword matching to auto-select crop types.
 * 4. Fallback detection for unsupported browsers or denied permissions.
 */

import { stripRawMarkdownSymbols } from '../utils/advisoryFormatter.js';

// Supported browser crop voice keywords in both English and Kannada
export const CROP_VOICE_KEYWORDS = {
  Tomato: ['tomato', 'tomatoes', 'ಟೊಮೆಟೊ', 'ಟೊಮ್ಯಾಟೊ', 'ತೊಮೆಟೊ'],
  Potato: ['potato', 'potatoes', 'ಆಲೂಗಡ್ಡೆ', 'ಆಲೂ'],
  Corn: ['corn', 'maize', 'ಮೆಕ್ಕೆಜೋಳ', 'ಜೋಳ'],
  Grape: ['grape', 'grapes', 'ದ್ರಾಕ್ಷಿ'],
  Apple: ['apple', 'apples', 'ಸೇಬು'],
  Pepper: ['pepper', 'bell pepper', 'capsicum', 'ಮೆಣಸಿನಕಾಯಿ', 'ಕ್ಯಾಪ್ಸಿಕಂ'],
  Rice: ['rice', 'paddy', 'ಭತ್ತ', 'ಅಕ್ಕಿ'],
  Cotton: ['cotton', 'ಹತ್ತಿ'],
  Orange: ['orange', 'oranges', 'ಕಿತ್ತಳೆ'],
  Peach: ['peach', 'peaches', 'ಪೀಚ್'],
  Strawberry: ['strawberry', 'strawberries', 'ಸ್ಟ್ರಾಬೆರಿ'],
  Cherry: ['cherry', 'cherries', 'ಚೆರ್ರಿ'],
  Soybean: ['soybean', 'soya', 'ಸೋಯಾಬೀನ್', 'ಸೋಯಾ'],
  Squash: ['squash', 'ಕುಂಬಳಕಾಯಿ'],
};

/**
 * Returns true when a spoken or typed question contains meaningful textual content
 * (at least 2 non-whitespace characters including at least one letter or digit).
 */
export function hasMeaningfulQuestionText(raw) {
  const cleaned = String(raw || '').trim();
  if (cleaned.length < 2) return false;
  return /[\p{L}\p{N}]/u.test(cleaned);
}

/**
 * Checks if browser supports Speech Recognition.
 */
export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/**
 * Checks if browser supports Speech Synthesis (Text-to-Speech).
 */
export function isSpeechSynthesisSupported() {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

/**
 * Matches spoken transcript against known crop keywords.
 * Returns canonical crop name (e.g. 'Tomato') or null if not matched.
 */
export function matchCropFromTranscript(transcript) {
  if (!transcript || typeof transcript !== 'string') return null;
  const lower = transcript.toLowerCase();
  for (const [crop, keywords] of Object.entries(CROP_VOICE_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) {
        return crop;
      }
    }
  }
  return null;
}

/**
 * Helper to get available voices with cached fallback.
 */
export function getAvailableVoices() {
  if (!isSpeechSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices() || [];
}

/**
 * Finds the best voice for the target language.
 */
export function getBestVoice(lang = 'en') {
  const voices = getAvailableVoices();
  if (!voices || voices.length === 0) return null;

  if (lang === 'kn') {
    // Prefer Kannada voice (kn-IN); return null if unavailable so browser honors utterance.lang
    const knVoice = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith('kn') ||
        v.name.toLowerCase().includes('kannada')
    );
    return knVoice || null;
  }

  // English: prefer Indian English (en-IN), then any English (en-US, en-GB, etc.)
  if (lang === 'en') {
    const enInVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en-in'));
    if (enInVoice) return enInVoice;
    const enVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    return enVoice || null;
  }

  return null;
}

/**
 * Constructs the natural speech transcript from diagnostic and advisory results.
 */
export function buildAdvisorySpeechText(data, lang = 'en') {
  if (!data) return '';
  const isKn = lang === 'kn';

  const crop = stripRawMarkdownSymbols(data.crop || (isKn ? 'ಬೆಳೆ' : 'Crop'));
  const disease = stripRawMarkdownSymbols(data.disease || (isKn ? 'ರೋಗ' : 'Disease'));
  const confidence = data.confidence !== undefined ? data.confidence : '95';
  const reasoning = stripRawMarkdownSymbols(data.reasoning || '');
  const causes = Array.isArray(data.causes_and_conditions)
    ? data.causes_and_conditions.map(stripRawMarkdownSymbols).filter(Boolean).join('. ')
    : stripRawMarkdownSymbols(data.causes_and_conditions || '');
  const spread = Array.isArray(data.spread_and_transmission)
    ? data.spread_and_transmission.map(stripRawMarkdownSymbols).filter(Boolean).join('. ')
    : stripRawMarkdownSymbols(data.spread_and_transmission || '');
  const symptoms = Array.isArray(data.symptoms)
    ? data.symptoms.map(stripRawMarkdownSymbols).filter(Boolean).join('. ')
    : '';
  const cultural = Array.isArray(data.cultural_management)
    ? data.cultural_management.map(stripRawMarkdownSymbols).filter(Boolean).join('. ')
    : '';
  const organic = Array.isArray(data.organic_biological_methods)
    ? data.organic_biological_methods.map(stripRawMarkdownSymbols).filter(Boolean).join('. ')
    : '';
  const preventative = Array.isArray(data.preventative_measures)
    ? data.preventative_measures.map(stripRawMarkdownSymbols).filter(Boolean).join('. ')
    : '';
  const kvk = stripRawMarkdownSymbols(
    data.expert_guidance || data.expert_consultation_guidance || ''
  );
  const safety = stripRawMarkdownSymbols(
    data.safety_notice || data.safety_notice_localized || ''
  );

  if (isKn) {
    const parts = [
      `ಸಸ್ಯ ರೋಗನಿರ್ಣಯದ ಫಲಿತಾಂಶ: ${crop} ಬೆಳೆಯಲ್ಲಿ ${disease}.`,
      `ವಿಶ್ವಾಸಾರ್ಹತೆಯ ಮಟ್ಟ: ಶೇಕಡಾ ${confidence}.`,
      reasoning ? `ವಿಶ್ಲೇಷಣಾ ವಿವರ: ${reasoning}.` : '',
      causes ? `ರೋಗದ ಕಾರಣ ಮತ್ತು ರೋಗಾಣು: ${causes}.` : '',
      spread ? `ರೋಗ ಹರಡುವಿಕೆ ವಿಧಾನಗಳು: ${spread}.` : '',
      symptoms ? `ಗುರುತಿಸಲಾದ ರೋಗ ಲಕ್ಷಣಗಳು: ${symptoms}.` : '',
      cultural ? `ಕೃಷಿ ಮತ್ತು ಕ್ಷೇತ್ರ ನಿರ್ವಹಣಾ ಕ್ರಮಗಳು: ${cultural}.` : '',
      organic ? `ಸಾವಯವ ಮತ್ತು ಜೈವಿಕ ನಿಯಂತ್ರಣ ಕ್ರಮಗಳು: ${organic}.` : '',
      preventative ? `ಮುನ್ನೆಚ್ಚರಿಕೆ ಮತ್ತು ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳು: ${preventative}.` : '',
      kvk ? `ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ: ${kvk}.` : '',
      safety ? `ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ: ${safety}.` : '',
    ];
    return parts.filter(Boolean).join(' ');
  }

  const parts = [
    `Plant disease diagnosis result: ${crop}, identified with ${disease}.`,
    `Confidence score: ${confidence} percent.`,
    reasoning ? `Diagnostic reasoning: ${reasoning}.` : '',
    causes ? `Causes and pathogen: ${causes}.` : '',
    spread ? `Spread and transmission: ${spread}.` : '',
    symptoms ? `Identified pathological symptoms: ${symptoms}.` : '',
    cultural ? `Cultural and field management practices: ${cultural}.` : '',
    organic ? `Organic and biological control methods: ${organic}.` : '',
    preventative ? `Preventative and prophylactic measures: ${preventative}.` : '',
    kvk ? `Agricultural expert guidance: ${kvk}.` : '',
    safety ? `Safety dosage notice: ${safety}.` : '',
  ];
  return parts.filter(Boolean).join(' ');
}

/**
 * Creates and manages a SpeechRecognition session.
 */
export function createSpeechRecognizer({
  lang = 'en',
  onResult,
  onStart,
  onEnd,
  onError,
}) {
  if (!isSpeechRecognitionSupported()) {
    return null;
  }

  const SpeechRecognitionClass =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognizer = new SpeechRecognitionClass();

  // Configure parameters
  recognizer.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
  recognizer.continuous = false;
  recognizer.interimResults = true;
  recognizer.maxAlternatives = 1;

  recognizer.onstart = () => {
    if (onStart) onStart();
  };

  recognizer.onresult = (event) => {
    let finalTranscript = '';
    let interimTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      const piece = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += piece;
      } else {
        interimTranscript += piece;
      }
    }

    const currentText = finalTranscript || interimTranscript;
    const detectedCrop = matchCropFromTranscript(currentText);

    if (onResult) {
      onResult({
        transcript: currentText,
        isFinal: Boolean(finalTranscript),
        detectedCrop,
      });
    }
  };

  recognizer.onerror = (event) => {
    if (onError) onError(event);
  };

  recognizer.onend = () => {
    if (onEnd) onEnd();
  };

  return {
    start: () => {
      try {
        recognizer.start();
      } catch (err) {
        console.warn('SpeechRecognition start failed or already active:', err);
      }
    },
    stop: () => {
      try {
        recognizer.stop();
      } catch (err) {
        console.warn('SpeechRecognition stop failed:', err);
      }
    },
    abort: () => {
      try {
        recognizer.abort();
      } catch (err) {
        console.warn('SpeechRecognition abort failed:', err);
      }
    },
  };
}

/**
 * Splits text into sentence chunks to prevent browser speech synthesis timeouts.
 */
function splitIntoSentences(text) {
  if (!text) return [];
  // Split on periods, exclamation marks, or question marks followed by whitespace
  const raw = text.split(/(?<=[.!?])\s+/);
  return raw.filter((s) => s.trim().length > 0);
}

/**
 * Speaks the text aloud using browser SpeechSynthesis with queueing, pause, and replay support.
 */
export function playSpeech({
  text,
  lang = 'en',
  onStart,
  onEnd,
  onPause,
  onResume,
  onError,
}) {
  if (!isSpeechSynthesisSupported()) {
    if (onError) onError(new Error('SpeechSynthesis not supported'));
    return null;
  }

  const synth = window.speechSynthesis;
  // Cancel any existing active speech
  synth.cancel();

  const cleanedText = stripRawMarkdownSymbols(text);
  const sentences = splitIntoSentences(cleanedText);
  if (sentences.length === 0) {
    if (onEnd) onEnd();
    return null;
  }

  let currentIndex = 0;
  let isStopped = false;
  const bestVoice = getBestVoice(lang);

  const speakNext = () => {
    if (isStopped || currentIndex >= sentences.length) {
      if (onEnd) onEnd();
      return;
    }

    const sentence = sentences[currentIndex];
    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
    utterance.rate = 0.95; // comfortable rate for farmers
    utterance.pitch = 1.0;

    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    utterance.onstart = () => {
      if (currentIndex === 0 && onStart) {
        onStart();
      }
    };

    utterance.onend = () => {
      currentIndex += 1;
      speakNext();
    };

    utterance.onerror = (e) => {
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        console.warn('Speech synthesis utterance error:', e);
        if (onError) onError(e);
      }
      currentIndex += 1;
      speakNext();
    };

    synth.speak(utterance);
  };

  // Start speaking the first sentence
  speakNext();

  return {
    pause: () => {
      if (synth.speaking && !synth.paused) {
        synth.pause();
        if (onPause) onPause();
      }
    },
    resume: () => {
      if (synth.paused) {
        synth.resume();
        if (onResume) onResume();
      }
    },
    stop: () => {
      isStopped = true;
      synth.cancel();
      if (onEnd) onEnd();
    },
    replay: () => {
      isStopped = false;
      currentIndex = 0;
      synth.cancel();
      speakNext();
    },
  };
}
