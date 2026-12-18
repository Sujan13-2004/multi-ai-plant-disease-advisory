import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Mic,
  Square,
  Sprout,
  Microscope,
  AlertTriangle,
  Info,
  Languages,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import {
  translations,
  CROP_OPTIONS,
  CROP_DISEASES_MAP,
  localizeCropName,
  localizeDiseaseName,
} from '../i18n/translations';
import {
  isSpeechRecognitionSupported,
  createSpeechRecognizer,
  matchCropFromTranscript,
  hasMeaningfulQuestionText,
} from '../services/voiceAssistant';
import InteractiveQA from './InteractiveQA';
import { PageTransition } from './MotionPrimitives';
import './VoiceAssistantPage.css';

export default function VoiceAssistantPage({
  language = 'en',
  onLangChange,
  token = '',
  onStartCropScan,
  onNavigate,
}) {
  const t = translations[language] || translations.en;
  const isKn = language === 'kn';
  const isSupported = isSpeechRecognitionSupported();

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [detectedCrop, setDetectedCrop] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [selectedDisease, setSelectedDisease] = useState('Early_blight');
  const [isQaLoading, setIsQaLoading] = useState(false);

  const recognizerRef = useRef(null);
  const qaSectionRef = useRef(null);
  const qaComponentRef = useRef(null);
  const transcriptInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognizerRef.current) {
        recognizerRef.current.abort();
        recognizerRef.current = null;
      }
    };
  }, [language]);

  const applyTranscriptAndDetectCrop = (nextText, explicitCropMatch = null) => {
    setTranscript(nextText);
    const cropHint = explicitCropMatch || matchCropFromTranscript(nextText);
    if (cropHint) {
      const canonicalCrop = cropHint === 'Pepper' ? 'Pepper,_bell' : cropHint;
      setDetectedCrop(canonicalCrop);
      if (CROP_DISEASES_MAP[canonicalCrop]) {
        setSelectedCrop(canonicalCrop);
        const curDiseases = CROP_DISEASES_MAP[canonicalCrop];
        setSelectedDisease((prev) =>
          curDiseases.includes(prev) ? prev : curDiseases[0]
        );
      }
    } else if (!nextText.trim()) {
      setDetectedCrop('');
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      if (recognizerRef.current) recognizerRef.current.stop();
      setIsListening(false);
      return;
    }

    if (!isSupported) {
      setVoiceError(t.voiceNotSupportedMsg);
      return;
    }

    setVoiceError('');

    const rec = createSpeechRecognizer({
      lang: language,
      onStart: () => setIsListening(true),
      onResult: ({ transcript: txt, detectedCrop: matchCrop }) => {
        // Populate editable transcript without auto-submitting
        applyTranscriptAndDetectCrop(txt, matchCrop);
      },
      onError: (ev) => {
        setIsListening(false);
        if (ev.error === 'not-allowed' || ev.error === 'permission-denied') {
          setVoiceError(t.voicePermissionDeniedMsg);
        } else if (ev.error === 'no-speech') {
          setVoiceError(t.voiceNoSpeechMsg);
        } else {
          setVoiceError(`Speech Error: ${ev.error}`);
        }
      },
      onEnd: () => setIsListening(false),
    });

    if (rec) {
      recognizerRef.current = rec;
      rec.start();
    }
  };

  const handleSendTranscript = () => {
    const cleanText = transcript.trim();
    if (!hasMeaningfulQuestionText(cleanText) || isQaLoading) {
      return;
    }

    if (isListening && recognizerRef.current) {
      recognizerRef.current.stop();
      setIsListening(false);
    }

    if (!token) {
      setVoiceError(t.voiceErrorAuthNotice);
      if (qaSectionRef.current) {
        qaSectionRef.current.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    setVoiceError('');
    setTranscript('');
    setDetectedCrop('');
    if (qaComponentRef.current) {
      void qaComponentRef.current.submitQuestion(cleanText);
    }
    if (qaSectionRef.current) {
      qaSectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleTranscriptKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendTranscript();
    }
  };

  const handleClearTranscript = () => {
    setTranscript('');
    setDetectedCrop('');
    setVoiceError('');
    if (transcriptInputRef.current) {
      transcriptInputRef.current.focus();
    }
  };

  const diseaseList = CROP_DISEASES_MAP[selectedCrop] || ['healthy'];

  const samplePrompts = [
    t.qaSuggestion1,
    t.qaSuggestion2,
    t.qaSuggestion3,
    t.qaSuggestionMonitor,
  ];

  return (
    <PageTransition className="voice-page-root">
      {/* Light Page Header Matching Reference Panel 9 */}
      <header className="voice-page-header">
        <div className="voice-hero-copy">
          <h1>{t.navVoiceAssistant}</h1>
          <p>{t.voicePageSubtitle}</p>
        </div>

        <div className="voice-lang-card">
          <span>
            <Languages size={15} /> {t.selectLanguage}
          </span>
          <div className="voice-lang-pills">
            <button
              type="button"
              className={language === 'en' ? 'active' : ''}
              onClick={() => onLangChange('en')}
            >
              {t.langEnglish}
            </button>
            <button
              type="button"
              className={language === 'kn' ? 'active' : ''}
              onClick={() => onLangChange('kn')}
            >
              {t.langKannada}
            </button>
          </div>
        </div>
      </header>

      {/* Panel 9 Reference Centerpiece: Microphone Flanked by Dual Waveforms */}
      <section className="voice-hub-card">
        <div className="voice-mic-stage">
          <div className="voice-symmetrical-row">
            <div
              className={`voice-side-wave ${isListening ? 'active' : ''}`}
              aria-hidden="true"
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={`l-${i}`}
                  className="sym-bar"
                  style={{
                    height: `${18 + ((i * 11) % 34)}px`,
                    animationDelay: `${i * 0.08}s`,
                  }}
                />
              ))}
            </div>

            <div className={`mic-pulse-container ${isListening ? 'listening' : ''}`}>
              {isListening && (
                <>
                  <motion.span
                    className="mic-ring r1"
                    animate={{ scale: [1, 1.48], opacity: [0.65, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                  />
                  <motion.span
                    className="mic-ring r2"
                    animate={{ scale: [1, 1.8], opacity: [0.45, 0] }}
                    transition={{
                      duration: 1.4,
                      delay: 0.4,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                </>
              )}

              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                className={`voice-huge-mic-btn ${isListening ? 'active' : ''}`}
                onClick={handleToggleMic}
                aria-label={isListening ? t.btnStopListening : t.btnStartSpeaking}
              >
                {isListening ? <Square size={30} /> : <Mic size={36} />}
              </motion.button>
            </div>

            <div
              className={`voice-side-wave ${isListening ? 'active' : ''}`}
              aria-hidden="true"
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={`r-${i}`}
                  className="sym-bar"
                  style={{
                    height: `${20 + (((11 - i) * 13) % 34)}px`,
                    animationDelay: `${i * 0.09}s`,
                  }}
                />
              ))}
            </div>
          </div>

          <h2 className="voice-stage-status">
            {isListening ? t.listeningBadge : t.voiceDictateForDiagnosis}
          </h2>
          <p className="voice-stage-hint">{t.voiceInputPrompt}</p>

          {!isSupported && (
            <div className="voice-page-alert warn" role="alert">
              <Info size={17} />
              <span>
                {t.voiceNotSupportedMsg} ({t.voicePermissionGuide})
              </span>
            </div>
          )}

          {voiceError && (
            <div className="voice-page-alert error" role="alert">
              <AlertTriangle size={17} />
              <span>{voiceError}</span>
            </div>
          )}

          <div className="voice-stage-transcript">
            <div className="vst-header-row">
              <label htmlFor="voice-transcript-input" className="vst-label">
                {t.recognizedSpeechTitle}
              </label>
              {transcript && (
                <button
                  type="button"
                  className="vst-clear-btn"
                  onClick={handleClearTranscript}
                >
                  <X size={13} />
                  <span>{t.voiceClearTranscriptBtn}</span>
                </button>
              )}
            </div>

            <textarea
              id="voice-transcript-input"
              ref={transcriptInputRef}
              className="vst-textarea"
              rows={2}
              value={transcript}
              onChange={(e) => applyTranscriptAndDetectCrop(e.target.value)}
              onKeyDown={handleTranscriptKeyDown}
              placeholder={
                isListening ? t.listeningBadge : t.voiceTranscriptInputPlaceholder
              }
              maxLength={1000}
            />

            {detectedCrop && (
              <div className="vst-crop-row">
                <span className="vst-crop-badge">
                  <Sprout size={15} /> {t.cropDetectedMsg}{' '}
                  <strong>{localizeCropName(detectedCrop, language)}</strong>
                </span>
                <button
                  type="button"
                  className="btn btn-secondary vst-scan-btn"
                  onClick={() => onStartCropScan(detectedCrop)}
                >
                  <Microscope size={15} />
                  <span>{t.voiceLaunchDiagnosisForCrop}</span>
                </button>
              </div>
            )}

            <div className="vst-actions-row">
              <span className="vst-edit-hint">{t.voiceTranscriptEditHint}</span>
              <button
                type="button"
                className="btn btn-primary vst-send-btn"
                onClick={handleSendTranscript}
                disabled={isQaLoading || !hasMeaningfulQuestionText(transcript)}
              >
                {isQaLoading ? (
                  <>
                    <span className="spinner-small" aria-hidden="true" />
                    <span>{t.qaSendingBtn}</span>
                  </>
                ) : (
                  <>
                    <span>{t.qaSendBtn}</span>
                    <Send size={15} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Reference Prompt Preview Cards */}
          <div className="voice-prompt-cards-row">
            {samplePrompts.map((promptText, idx) => (
              <button
                key={idx}
                type="button"
                className="voice-prompt-sample-card"
                onClick={() => {
                  setVoiceError('');
                  applyTranscriptAndDetectCrop(promptText);
                  if (transcriptInputRef.current) {
                    transcriptInputRef.current.focus();
                  }
                }}
              >
                <MessageSquare size={14} />
                <span>&ldquo;{promptText}&rdquo;</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Crop & Disease Q&A */}
      <section className="voice-context-card" ref={qaSectionRef}>
        <div className="voice-context-head">
          <h2>{t.voiceAskAgentBtn}</h2>
          <div className="voice-context-selects">
            <select
              aria-label={t.advSelectCrop}
              value={selectedCrop}
              onChange={(e) => {
                const c = e.target.value;
                setSelectedCrop(c);
                setSelectedDisease((CROP_DISEASES_MAP[c] || ['healthy'])[0]);
              }}
            >
              {CROP_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {isKn ? c.labelKn : c.labelEn}
                </option>
              ))}
            </select>

            <select
              aria-label={t.advSelectCondition}
              value={selectedDisease}
              onChange={(e) => setSelectedDisease(e.target.value)}
            >
              {diseaseList.map((disKey) => (
                <option key={disKey} value={disKey}>
                  {localizeDiseaseName(
                    disKey,
                    language,
                    `${selectedCrop}___${disKey}`
                  )}
                </option>
              ))}
            </select>
          </div>
        </div>

        {token ? (
          <InteractiveQA
            ref={qaComponentRef}
            crop={localizeCropName(selectedCrop, language)}
            disease={localizeDiseaseName(
              selectedDisease,
              language,
              `${selectedCrop}___${selectedDisease}`
            )}
            plantvillage_label={`${selectedCrop}___${selectedDisease}`}
            confidence={95}
            lang={language}
            token={token}
            onLoadingChange={setIsQaLoading}
          />
        ) : (
          <div className="voice-login-prompt">
            <p>{t.voiceLoginRequiredQa}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('/login')}
            >
              {t.navLogin}
            </button>
          </div>
        )}
      </section>
    </PageTransition>
  );
}
