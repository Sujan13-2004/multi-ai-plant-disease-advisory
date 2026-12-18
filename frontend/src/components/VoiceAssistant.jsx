import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Mic,
  Square,
  Volume2,
  Pause,
  Play,
  RotateCcw,
  AlertTriangle,
  Info,
  Sprout,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  createSpeechRecognizer,
  playSpeech,
  buildAdvisorySpeechText,
} from '../services/voiceAssistant';
import './VoiceAssistant.css';

/**
 * VoiceInput Component:
 * Provides speech-to-text recognition in Kannada and English with animated waveform feedback.
 */
export function VoiceInput({
  lang = 'en',
  onCropDetected,
  onTranscriptChange,
  disabled = false,
  largeMode = false,
}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [detectedCrop, setDetectedCrop] = useState(null);
  const [errorNotice, setErrorNotice] = useState(null);
  const recognizerRef = useRef(null);

  const t = translations[lang] || translations.en;
  const isSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      if (recognizerRef.current) {
        recognizerRef.current.abort();
        recognizerRef.current = null;
      }
    };
  }, [lang]);

  const handleStartSpeaking = () => {
    if (!isSupported) {
      setErrorNotice(t.voiceNotSupportedMsg);
      return;
    }

    setErrorNotice(null);
    setDetectedCrop(null);

    const rec = createSpeechRecognizer({
      lang,
      onStart: () => {
        setIsListening(true);
      },
      onResult: ({ transcript: text, detectedCrop: crop }) => {
        setTranscript(text);
        if (onTranscriptChange) onTranscriptChange(text);

        if (crop) {
          setDetectedCrop(crop);
          if (onCropDetected) onCropDetected(crop);
        }
      },
      onError: (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          setErrorNotice(t.voicePermissionDeniedMsg);
        } else if (event.error === 'no-speech') {
          setErrorNotice(t.voiceNoSpeechMsg);
        } else {
          setErrorNotice(`${t.voiceGenericError || 'Error:'} ${event.error}`);
        }
      },
      onEnd: () => {
        setIsListening(false);
      },
    });

    if (rec) {
      recognizerRef.current = rec;
      rec.start();
    }
  };

  const handleStopListening = () => {
    if (recognizerRef.current) {
      recognizerRef.current.stop();
    }
    setIsListening(false);
  };

  return (
    <div className={`voice-input-card ${largeMode ? 'voice-large-mode' : ''}`}>
      <div className="voice-input-header">
        <div className="voice-title-group">
          <span className="voice-badge">
            <Mic size={14} /> {t.voiceInputSectionTitle}
          </span>
          <p className="voice-prompt-text">{t.voiceInputPrompt}</p>
        </div>

        <div className="voice-controls-group">
          {!isListening ? (
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="btn-voice-start"
              onClick={handleStartSpeaking}
              disabled={disabled || !isSupported}
              title={t.btnStartSpeaking}
            >
              <Mic size={16} />
              <span>{t.btnStartSpeaking}</span>
            </motion.button>
          ) : (
            <motion.button
              type="button"
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 1.1, repeat: Infinity }}
              className="btn-voice-stop"
              onClick={handleStopListening}
              title={t.btnStopListening}
            >
              <Square size={15} />
              <span>{t.btnStopListening}</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Listening Status & Animated Waveform */}
      {isListening && (
        <div className="voice-active-bar" role="status" aria-live="polite">
          <span className="listening-indicator">
            <span className="recording-dot" />
            <span>{t.listeningBadge}</span>
          </span>
          <div className="audio-wave-animation">
            <span className="wave-bar" />
            <span className="wave-bar" />
            <span className="wave-bar" />
            <span className="wave-bar" />
            <span className="wave-bar" />
            <span className="wave-bar" />
            <span className="wave-bar" />
          </div>
        </div>
      )}

      {!isSupported && (
        <div className="voice-warning-alert" role="alert">
          <Info size={17} />
          <div>
            <strong>{t.voiceNotSupportedTitle}</strong>
            <p>{t.voiceNotSupportedMsg}</p>
          </div>
        </div>
      )}

      {errorNotice && (
        <div className="voice-error-alert" role="alert">
          <AlertTriangle size={17} />
          <p>{errorNotice}</p>
        </div>
      )}

      {transcript && (
        <div className="voice-transcript-box">
          <span className="transcript-label">{t.recognizedSpeechTitle}</span>
          <p className="transcript-content">&ldquo;{transcript}&rdquo;</p>
          {detectedCrop && (
            <div className="crop-detected-badge">
              <Sprout size={15} />
              <span>
                {t.cropDetectedMsg} <strong>{detectedCrop}</strong>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * VoiceOutput Component:
 * Provides text-to-speech playback in English and Kannada.
 */
export function VoiceOutput({ lang = 'en', advisoryData }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [errorNotice, setErrorNotice] = useState(null);
  const playerRef = useRef(null);

  const t = translations[lang] || translations.en;
  const isSupported = isSpeechSynthesisSupported();

  useEffect(() => {
    return () => {
      if (playerRef.current) {
        playerRef.current.stop();
        playerRef.current = null;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [lang]);

  const handleReadResults = () => {
    if (!isSupported) {
      setErrorNotice(t.synthNotSupportedMsg);
      return;
    }

    setErrorNotice(null);
    setIsFinished(false);

    const speechText = buildAdvisorySpeechText(advisoryData, lang);
    if (!speechText) return;

    const player = playSpeech({
      text: speechText,
      lang,
      onStart: () => {
        setIsPlaying(true);
        setIsPaused(false);
        setIsFinished(false);
      },
      onPause: () => {
        setIsPaused(true);
      },
      onResume: () => {
        setIsPaused(false);
      },
      onEnd: () => {
        setIsPlaying(false);
        setIsPaused(false);
        setIsFinished(true);
      },
      onError: () => {
        setIsPlaying(false);
        setIsPaused(false);
      },
    });

    playerRef.current = player;
  };

  const handlePause = () => {
    if (playerRef.current) playerRef.current.pause();
  };

  const handleResume = () => {
    if (playerRef.current) playerRef.current.resume();
  };

  const handleReplay = () => {
    setIsFinished(false);
    if (playerRef.current) {
      playerRef.current.replay();
    } else {
      handleReadResults();
    }
  };

  const handleStop = () => {
    if (playerRef.current) playerRef.current.stop();
    setIsPlaying(false);
    setIsPaused(false);
    setIsFinished(false);
  };

  return (
    <div className="voice-output-card">
      <div className="voice-output-top">
        <div className="voice-title-container">
          <span className="voice-badge">
            <Volume2 size={14} /> {t.voiceOutputSectionTitle}
          </span>
          <span className="voice-lang-tag">
            {lang === 'kn' ? 'ಕನ್ನಡ ಧ್ವನಿ' : 'English Voice'}
          </span>
        </div>

        <div className="voice-status-pill">
          {isPlaying && !isPaused && (
            <span className="status-live">
              <Volume2 size={14} className="pulsing-speaker" />
              <span>{t.audioPlayingState}</span>
            </span>
          )}
          {isPaused && (
            <span className="status-paused">
              <Pause size={14} />
              <span>{t.audioPausedState}</span>
            </span>
          )}
          {isFinished && (
            <span className="status-finished">
              <span>✓ {t.audioFinishedState}</span>
            </span>
          )}
          {!isPlaying && !isPaused && !isFinished && (
            <span className="status-idle">{t.audioLanguageBadge}</span>
          )}
        </div>
      </div>

      <div className="voice-audio-controls">
        {!isPlaying ? (
          <button
            type="button"
            className="btn-audio-primary"
            onClick={handleReadResults}
            disabled={!isSupported}
          >
            <Volume2 size={16} />
            <span>{t.btnReadResults}</span>
          </button>
        ) : isPaused ? (
          <button
            type="button"
            className="btn-audio-primary"
            onClick={handleResume}
          >
            <Play size={16} />
            <span>{t.btnResume}</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn-audio-warning"
            onClick={handlePause}
          >
            <Pause size={16} />
            <span>{t.btnPause}</span>
          </button>
        )}

        <button
          type="button"
          className="btn-audio-secondary"
          onClick={handleReplay}
          disabled={!isSupported}
        >
          <RotateCcw size={15} />
          <span>{t.btnReplay}</span>
        </button>

        {(isPlaying || isPaused) && (
          <button
            type="button"
            className="btn-audio-danger"
            onClick={handleStop}
          >
            <Square size={15} />
            <span>{t.btnStopSpeech}</span>
          </button>
        )}
      </div>

      {isPlaying && !isPaused && (
        <div className="audio-live-waveform">
          <span className="wave-tick" />
          <span className="wave-tick" />
          <span className="wave-tick" />
          <span className="wave-tick" />
          <span className="wave-tick" />
          <span className="wave-tick" />
          <span className="wave-tick" />
          <span className="wave-tick" />
        </div>
      )}

      {!isSupported && (
        <div className="voice-warning-alert" role="alert">
          <Info size={16} />
          <p>{t.synthNotSupportedMsg}</p>
        </div>
      )}

      {errorNotice && (
        <div className="voice-error-alert" role="alert">
          <AlertTriangle size={16} />
          <p>{errorNotice}</p>
        </div>
      )}
    </div>
  );
}
