import { useState, useEffect, useRef } from 'react';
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
 * Provides speech-to-text recognition in Kannada and English.
 * Allows farmers to dictate crop names or symptoms, automatically recognizing crops.
 */
export function VoiceInput({
  lang = 'en',
  onCropDetected,
  onTranscriptChange,
  disabled = false,
}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [detectedCrop, setDetectedCrop] = useState(null);
  const [errorNotice, setErrorNotice] = useState(null);
  const recognizerRef = useRef(null);

  const t = translations[lang] || translations.en;
  const isSupported = isSpeechRecognitionSupported();

  // Cancel recognition if unmounting or if language changes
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
      onResult: ({ transcript: text, isFinal, detectedCrop: crop }) => {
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
    <div className="voice-input-card">
      <div className="voice-input-header">
        <div className="voice-title-group">
          <span className="voice-badge">🎤 {t.voiceInputSectionTitle}</span>
          <p className="voice-prompt-text">{t.voiceInputPrompt}</p>
        </div>

        <div className="voice-controls-group">
          {!isListening ? (
            <button
              type="button"
              className="btn btn-voice-start"
              onClick={handleStartSpeaking}
              disabled={disabled || !isSupported}
              title={t.btnStartSpeaking}
            >
              <span className="btn-icon">🎤</span>
              <span>{t.btnStartSpeaking}</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-voice-stop"
              onClick={handleStopListening}
              title={t.btnStopListening}
            >
              <span className="btn-icon pulse-red">⏹</span>
              <span>{t.btnStopListening}</span>
            </button>
          )}
        </div>
      </div>

      {/* Listening Status & Wave */}
      {isListening && (
        <div className="voice-active-bar" role="status" aria-live="polite">
          <span className="listening-indicator">
            <span className="recording-dot"></span>
            <span>{t.listeningBadge}</span>
          </span>
          <div className="audio-wave-animation">
            <span className="wave-bar"></span>
            <span className="wave-bar"></span>
            <span className="wave-bar"></span>
            <span className="wave-bar"></span>
            <span className="wave-bar"></span>
          </div>
        </div>
      )}

      {/* Browser Support Notice */}
      {!isSupported && (
        <div className="voice-warning-alert" role="alert">
          <span className="alert-icon">ℹ️</span>
          <div>
            <strong>{t.voiceNotSupportedTitle}</strong>
            <p>{t.voiceNotSupportedMsg}</p>
          </div>
        </div>
      )}

      {/* Error Notice */}
      {errorNotice && (
        <div className="voice-error-alert" role="alert">
          <span className="alert-icon">⚠️</span>
          <p>{errorNotice}</p>
        </div>
      )}

      {/* Transcript Box */}
      {transcript && (
        <div className="voice-transcript-box">
          <span className="transcript-label">{t.recognizedSpeechTitle}</span>
          <p className="transcript-content">"{transcript}"</p>
          {detectedCrop && (
            <div className="crop-detected-badge">
              <span>🌾</span>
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
 * Provides speech-to-text audio synthesis for agricultural disease advisory.
 * Controls: Read Results, Pause, Resume, Replay, Stop.
 */
export function VoiceOutput({ lang = 'en', advisoryData }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [errorNotice, setErrorNotice] = useState(null);
  const playerRef = useRef(null);

  const t = translations[lang] || translations.en;
  const isSupported = isSpeechSynthesisSupported();

  // Cancel playback if unmounting or language changes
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
    if (!speechText) {
      return;
    }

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
      onError: (err) => {
        console.warn('Speech synthesis error:', err);
        setIsPlaying(false);
        setIsPaused(false);
      },
    });

    playerRef.current = player;
  };

  const handlePause = () => {
    if (playerRef.current) {
      playerRef.current.pause();
    }
  };

  const handleResume = () => {
    if (playerRef.current) {
      playerRef.current.resume();
    }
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
    if (playerRef.current) {
      playerRef.current.stop();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setIsFinished(false);
  };

  return (
    <div className="voice-output-card">
      <div className="voice-output-top">
        <div className="voice-title-container">
          <span className="voice-badge">🔊 {t.voiceOutputSectionTitle}</span>
          <span className="voice-lang-tag">
            {lang === 'kn' ? 'ಕನ್ನಡ ಧ್ವನಿ' : 'English Voice'}
          </span>
        </div>

        {/* Status Indicator */}
        <div className="voice-status-pill">
          {isPlaying && !isPaused && (
            <span className="status-live">
              <span className="pulsing-speaker">🔊</span>
              <span>{t.audioPlayingState}</span>
            </span>
          )}
          {isPaused && (
            <span className="status-paused">
              <span>⏸</span>
              <span>{t.audioPausedState}</span>
            </span>
          )}
          {isFinished && (
            <span className="status-finished">
              <span>✓</span>
              <span>{t.audioFinishedState}</span>
            </span>
          )}
          {!isPlaying && !isPaused && !isFinished && (
            <span className="status-idle">{t.audioLanguageBadge}</span>
          )}
        </div>
      </div>

      {/* Control Buttons */}
      <div className="voice-audio-controls">
        {!isPlaying ? (
          <button
            type="button"
            className="btn btn-audio-primary"
            onClick={handleReadResults}
            disabled={!isSupported}
          >
            <span>🔊</span>
            <span>{t.btnReadResults}</span>
          </button>
        ) : isPaused ? (
          <button
            type="button"
            className="btn btn-audio-primary"
            onClick={handleResume}
          >
            <span>▶️</span>
            <span>{t.btnResume}</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-audio-warning"
            onClick={handlePause}
          >
            <span>⏸</span>
            <span>{t.btnPause}</span>
          </button>
        )}

        <button
          type="button"
          className="btn btn-audio-secondary"
          onClick={handleReplay}
          disabled={!isSupported}
        >
          <span>🔁</span>
          <span>{t.btnReplay}</span>
        </button>

        {(isPlaying || isPaused) && (
          <button
            type="button"
            className="btn btn-audio-danger"
            onClick={handleStop}
          >
            <span>⏹</span>
            <span>{t.btnStopSpeech}</span>
          </button>
        )}
      </div>

      {/* Wave animation during speech */}
      {isPlaying && !isPaused && (
        <div className="audio-live-waveform">
          <span className="wave-tick"></span>
          <span className="wave-tick"></span>
          <span className="wave-tick"></span>
          <span className="wave-tick"></span>
          <span className="wave-tick"></span>
          <span className="wave-tick"></span>
          <span className="wave-tick"></span>
          <span className="wave-tick"></span>
        </div>
      )}

      {/* Browser Support Alert */}
      {!isSupported && (
        <div className="voice-warning-alert" role="alert">
          <span className="alert-icon">ℹ️</span>
          <p>{t.synthNotSupportedMsg}</p>
        </div>
      )}

      {errorNotice && (
        <div className="voice-error-alert" role="alert">
          <span className="alert-icon">⚠️</span>
          <p>{errorNotice}</p>
        </div>
      )}
    </div>
  );
}
