import { useState, useEffect, useRef } from 'react';
import { translations } from '../i18n/translations';
import { askAdvisoryQuestion } from '../services/api';
import {
  isSpeechRecognitionSupported,
  createSpeechRecognizer,
  playSpeech,
  isSpeechSynthesisSupported,
} from '../services/voiceAssistant';
import AdvisoryResponseRenderer from './AdvisoryResponseRenderer';
import { sanitizeMarkdownForSpeech } from '../utils/advisoryFormatter';
import './InteractiveQA.css';

/**
 * InteractiveQA Component:
 * Post-diagnosis context-aware conversational Q&A for authenticated farmers.
 * Supports English and authentic Kannada text and voice playback.
 */
export default function InteractiveQA({
  crop,
  disease,
  plantvillage_label,
  confidence,
  lang = 'en',
  token,
}) {
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [isRecordingQuestion, setIsRecordingQuestion] = useState(false);

  const t = translations[lang] || translations.en;
  const chatEndRef = useRef(null);
  const activePlayerRef = useRef(null);
  const recognizerRef = useRef(null);

  const isRecognitionAvailable = isSpeechRecognitionSupported();
  const isSynthesisAvailable = isSpeechSynthesisSupported();

  // Scroll chat to bottom on new message
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isLoading]);

  // Clean up speech synthesis when component unmounts or language changes
  useEffect(() => {
    return () => {
      if (activePlayerRef.current) {
        activePlayerRef.current.stop();
        activePlayerRef.current = null;
      }
      if (recognizerRef.current) {
        recognizerRef.current.abort();
        recognizerRef.current = null;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [lang]);

  const handleSend = async (questionToSend) => {
    const text = (questionToSend !== undefined ? questionToSend : question).trim();
    if (!text) {
      setErrorMessage(t.qaEmptyQuestionError);
      return;
    }

    setErrorMessage(null);
    const farmerMsgId = `f-${Date.now()}`;
    const farmerMsg = {
      id: farmerMsgId,
      sender: 'farmer',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatHistory((prev) => [...prev, farmerMsg]);
    setQuestion('');
    setIsLoading(true);

    try {
      const payload = {
        crop: crop || 'Tomato',
        disease: disease || 'Early Blight',
        plantvillage_label: plantvillage_label || null,
        confidence: typeof confidence === 'number' ? confidence : 95.0,
        question: text,
        language: lang,
      };

      const response = await askAdvisoryQuestion(payload, token);
      const aiMsgId = `ai-${Date.now()}`;
      const aiMsg = {
        id: aiMsgId,
        sender: 'ai',
        text: response.answer,
        topic: response.topic,
        language: response.language || lang,
        safety_notice: response.safety_notice,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setChatHistory((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.warn('Advisory Q&A error:', err);
      setErrorMessage(err.message || 'Failed to get answer from the Advisory Agent.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestedClick = (suggestedText) => {
    handleSend(suggestedText);
  };

  // Voice Dictation for Question Input
  const handleToggleVoiceDictation = () => {
    if (isRecordingQuestion) {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
      setIsRecordingQuestion(false);
      return;
    }

    if (!isRecognitionAvailable) {
      setErrorMessage(t.voiceNotSupportedMsg);
      return;
    }

    setErrorMessage(null);
    const rec = createSpeechRecognizer({
      lang,
      onStart: () => {
        setIsRecordingQuestion(true);
      },
      onResult: ({ transcript: recognizedText }) => {
        setQuestion(recognizedText);
      },
      onError: (ev) => {
        setIsRecordingQuestion(false);
        if (ev.error === 'not-allowed') {
          setErrorMessage(t.voicePermissionDeniedMsg);
        } else if (ev.error !== 'no-speech') {
          setErrorMessage(`${t.voiceGenericError || 'Error:'} ${ev.error}`);
        }
      },
      onEnd: () => {
        setIsRecordingQuestion(false);
      },
    });

    if (rec) {
      recognizerRef.current = rec;
      rec.start();
    }
  };

  // Text-to-Speech Playback for AI Answers
  const handleListenAnswer = (messageId, textToRead, messageLang = lang) => {
    if (!isSynthesisAvailable) {
      setErrorMessage(t.synthNotSupportedMsg);
      return;
    }

    if (speakingMessageId === messageId) {
      // Toggle stop
      if (activePlayerRef.current) {
        activePlayerRef.current.stop();
        activePlayerRef.current = null;
      }
      setSpeakingMessageId(null);
      return;
    }

    // Stop any other active speech
    if (activePlayerRef.current) {
      activePlayerRef.current.stop();
    }

    const activeLang = messageLang || lang;
    const cleanSpeechText = sanitizeMarkdownForSpeech(textToRead, activeLang);
    if (!cleanSpeechText) {
      return;
    }

    setSpeakingMessageId(messageId);
    const player = playSpeech({
      text: cleanSpeechText,
      lang: activeLang,
      onStart: () => {
        setSpeakingMessageId(messageId);
      },
      onEnd: () => {
        setSpeakingMessageId(null);
      },
      onError: () => {
        setSpeakingMessageId(null);
      },
    });

    activePlayerRef.current = player;
  };

  const suggestions = [
    t.qaSuggestion1,
    t.qaSuggestion2,
    t.qaSuggestion3,
    t.qaSuggestion4,
    t.qaSuggestion5,
    t.qaSuggestion6,
  ];

  return (
    <section className="qa-container">
      {/* Header with Context Badges */}
      <div className="qa-header">
        <div className="qa-title-row">
          <span className="qa-badge">💬 {t.qaSectionTitle}</span>
          <p className="qa-subtitle">{t.qaSectionSubtitle}</p>
        </div>

        <div className="qa-context-pill-group">
          <div className="context-pill">
            <span className="pill-label">{t.qaContextCropLabel}</span>
            <span className="pill-value highlight">{crop}</span>
          </div>
          <div className="context-pill">
            <span className="pill-label">{t.qaContextDiseaseLabel}</span>
            <span className="pill-value alert">{disease}</span>
          </div>
          {confidence && (
            <div className="context-pill">
              <span className="pill-label">{t.qaContextConfidenceLabel}</span>
              <span className="pill-value success">
                {typeof confidence === 'number' ? `${confidence.toFixed(1)}%` : confidence}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Suggested Questions Quick Chips */}
      <div className="qa-suggestions-bar">
        <span className="suggestions-title">{t.qaSuggestedQuestionsTitle}</span>
        <div className="suggestions-scroll">
          {suggestions.map((sug, idx) => (
            <button
              key={idx}
              type="button"
              className="suggestion-chip"
              onClick={() => handleSuggestedClick(sug)}
              disabled={isLoading}
            >
              {sug}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="qa-chat-box">
        {chatHistory.length === 0 && !isLoading && (
          <div className="qa-empty-state">
            <span className="empty-icon">🌱</span>
            <p>{t.qaEmptyChatPrompt}</p>
          </div>
        )}

        {chatHistory.map((msg) => (
          <div
            key={msg.id}
            className={`qa-message-row ${msg.sender === 'farmer' ? 'row-farmer' : 'row-ai'}`}
          >
            <div className={`qa-message-bubble ${msg.sender === 'farmer' ? 'bubble-farmer' : 'bubble-ai'}`}>
              <div className="bubble-header">
                <span className="bubble-sender">
                  {msg.sender === 'farmer' ? `👨‍🌾 ${t.qaFarmerBadge}` : `🌿 ${t.qaAiAgentBadge}`}
                </span>
                <span className="bubble-time">{msg.timestamp}</span>
              </div>

              <div className="bubble-body">
                {msg.sender === 'ai' ? (
                  <AdvisoryResponseRenderer
                    markdownText={msg.text}
                    crop={crop}
                    disease={disease}
                    language={msg.language || lang}
                    layout="stack"
                    showSafetyNotice={true}
                    safetyNoticeText={msg.safety_notice || ''}
                  />
                ) : (
                  <p>{msg.text}</p>
                )}
              </div>

              {/* AI Message Footer with Listen Control & Topic */}
              {msg.sender === 'ai' && (
                <div className="bubble-footer">
                  {msg.topic && (
                    <span className="topic-tag">
                      {t.qaTopicBadge} {msg.topic.replace(/_/g, ' ')}
                    </span>
                  )}

                  <button
                    type="button"
                    className={`btn-listen-answer ${speakingMessageId === msg.id ? 'active-speaking' : ''}`}
                    onClick={() => handleListenAnswer(msg.id, msg.text, msg.language || lang)}
                    title={speakingMessageId === msg.id ? t.qaStopListeningAnswerBtn : t.qaListenAnswerBtn}
                  >
                    {speakingMessageId === msg.id ? (
                      <>
                        <span className="speaking-wave"></span>
                        <span>{t.qaStopListeningAnswerBtn}</span>
                      </>
                    ) : (
                      <>
                        <span>🔊</span>
                        <span>{t.qaListenAnswerBtn}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="qa-message-row row-ai">
            <div className="qa-message-bubble bubble-ai loading-bubble">
              <span className="bubble-sender">🌿 {t.qaAiAgentBadge}</span>
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <p className="loading-text">{t.qaSendingBtn}</p>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="qa-error-alert" role="alert">
          <span>⚠️</span>
          <p>{errorMessage}</p>
        </div>
      )}

      {/* Input Controls Bar */}
      <div className="qa-input-bar">
        {isRecognitionAvailable && (
          <button
            type="button"
            className={`btn-mic-question ${isRecordingQuestion ? 'recording-active' : ''}`}
            onClick={handleToggleVoiceDictation}
            title={t.qaUseMicBtn}
          >
            {isRecordingQuestion ? '⏹' : '🎤'}
          </button>
        )}

        <input
          type="text"
          className="qa-text-input"
          placeholder={isRecordingQuestion ? t.listeningBadge : t.qaInputPlaceholder}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          maxLength={1000}
        />

        <button
          type="button"
          className="btn btn-primary btn-qa-send"
          onClick={() => handleSend()}
          disabled={isLoading || !question.trim()}
        >
          {isLoading ? (
            <span className="spinner-small"></span>
          ) : (
            <>
              <span>{t.qaSendBtn}</span>
              <span>➤</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
