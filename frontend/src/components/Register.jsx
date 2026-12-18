import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Lock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import PlantAILogo from './PlantAILogo';
import './Login.css';
import './Register.css';
import { translations } from '../i18n/translations';
import {
  registerFarmer,
  sendRegistrationOtp,
  verifyRegistrationOtp,
} from '../services/api';
import { PageTransition } from './MotionPrimitives';

const INDIAN_MOBILE_REGEX = /^[6-9][0-9]{9}$/;

function extractNationalDigits(raw) {
  return String(raw || '').replace(/\D/g, '').slice(0, 10);
}

function mapOtpErrorMessage(err, t) {
  switch (err?.code) {
    case 'invalid_mobile':
      return t.otpErrInvalidMobile;
    case 'invalid_otp':
      return t.otpErrInvalidCode;
    case 'otp_expired':
    case 'session_invalid':
    case 'session_used':
      return t.otpErrExpired;
    case 'too_many_attempts':
      return t.otpErrTooManyAttempts;
    case 'cooldown_active':
      return err.retryAfterSeconds
        ? `${t.otpErrCooldown} (${err.retryAfterSeconds}s)`
        : t.otpErrCooldown;
    case 'twilio_not_configured':
    case 'twilio_auth_failed':
    case 'dev_provider_disabled_in_production':
    case 'sms_provider_not_configured':
    case 'unsupported_otp_provider':
      return t.otpErrNotConfigured;
    case 'twilio_verify_service_not_found':
      return t.otpErrVerifyServiceNotFound;
    case 'trial_unverified_number':
      return t.otpErrTrialUnverified;
    case 'phone_mismatch':
      return t.otpErrPhoneMismatch;
    case 'mobile_not_verified':
      return t.otpErrNotVerified;
    case 'sms_delivery_failed':
      return t.otpErrDeliveryFailed;
    default: {
      const msg = String(err?.message || '').toLowerCase();
      if (
        msg.includes('failed to fetch') ||
        msg.includes('networkerror') ||
        msg.includes('load failed') ||
        msg.includes('err_connection_refused')
      ) {
        return t.otpErrBackendUnreachable;
      }
      return err?.message || t.otpErrDeliveryFailed;
    }
  }
}

function evaluatePasswordStrength(pw, t) {
  if (!pw) return { score: 0, label: '', color: '#dce9df', pct: 0 };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, label: t.strengthWeak, color: '#ef4444', pct: 25 };
  if (score === 2) return { score: 2, label: t.strengthFair, color: '#f59e0b', pct: 50 };
  if (score === 3) return { score: 3, label: t.strengthGood, color: '#16a34a', pct: 75 };
  return { score: 4, label: t.strengthStrong, color: '#087a45', pct: 100 };
}

export default function Register({
  onRegisterSuccess,
  onNavigate,
  language = 'en',
  onLangChange,
}) {
  const t = translations[language] || translations.en;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [prefLang, setPrefLang] = useState(language);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Server-authoritative OTP state (dev TEST MODE or optional Twilio Verify SMS)
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [isMobileVerified, setIsMobileVerified] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState('');
  const [verificationSessionToken, setVerificationSessionToken] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpMode, setOtpMode] = useState(''); // '' | 'test' | 'sms'
  const [devTestOtp, setDevTestOtp] = useState('');
  const [otpFeedback, setOtpFeedback] = useState(null); // { type: 'success' | 'error', text: string }

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const strength = useMemo(
    () => evaluatePasswordStrength(password, t),
    [password, t]
  );

  const normalizedDigits = extractNationalDigits(mobileNumber);
  const isMobileValid = INDIAN_MOBILE_REGEX.test(normalizedDigits);
  const currentE164 = isMobileValid ? `+91${normalizedDigits}` : '';
  const isCurrentMobileVerified =
    isMobileVerified && Boolean(verificationSessionToken) && verifiedPhone === currentE164;

  const isFormValidForRegister =
    fullName.trim().length >= 2 &&
    email.trim().includes('@') &&
    isCurrentMobileVerified &&
    password.length >= 6 &&
    password === confirmPassword;

  const resetOtpVerification = () => {
    setOtpCode('');
    setOtpSent(false);
    setIsMobileVerified(false);
    setVerifiedPhone('');
    setVerificationSessionToken('');
    setOtpMode('');
    setDevTestOtp('');
    setOtpFeedback(null);
  };

  const handleMobileChange = (rawVal) => {
    const digits = extractNationalDigits(rawVal);
    setMobileNumber(digits);
    const nextE164 = INDIAN_MOBILE_REGEX.test(digits) ? `+91${digits}` : '';
    if (verifiedPhone && nextE164 !== verifiedPhone) {
      resetOtpVerification();
    } else if (otpSent && !isMobileVerified && nextE164 !== currentE164) {
      setOtpCode('');
      setOtpSent(false);
      setVerificationSessionToken('');
      setOtpMode('');
      setDevTestOtp('');
      setOtpFeedback(null);
    }
  };

  const handleSendOtp = async () => {
    setErrorMessage('');
    setOtpFeedback(null);
    if (!isMobileValid) {
      setOtpFeedback({ type: 'error', text: t.otpErrInvalidMobile });
      return;
    }
    if (resendCooldown > 0) {
      setOtpFeedback({
        type: 'error',
        text: `${t.otpErrCooldown} (${resendCooldown}s)`,
      });
      return;
    }

    setSendingOtp(true);
    try {
      const res = await sendRegistrationOtp(
        currentE164,
        otpSent && !isMobileVerified ? verificationSessionToken : null
      );
      const isTestMode = res.mode === 'test' || res.sms_sent === false;
      setVerificationSessionToken(res.verification_session_token || '');
      setOtpSent(true);
      setIsMobileVerified(false);
      setVerifiedPhone('');
      setOtpCode('');
      setOtpMode(isTestMode ? 'test' : 'sms');
      setDevTestOtp(isTestMode && res.dev_otp ? String(res.dev_otp) : '');
      setResendCooldown(res.resend_cooldown_seconds || 60);
      setOtpFeedback({
        type: 'success',
        text: isTestMode ? t.otpTestModeHint : t.otpSentSuccessMsg,
      });
    } catch (err) {
      if (err.retryAfterSeconds) {
        setResendCooldown(err.retryAfterSeconds);
      }
      setOtpFeedback({ type: 'error', text: mapOtpErrorMessage(err, t) });
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setErrorMessage('');
    setOtpFeedback(null);
    if (!isMobileValid) {
      setOtpFeedback({ type: 'error', text: t.otpErrInvalidMobile });
      return;
    }
    const cleanOtp = otpCode.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setOtpFeedback({ type: 'error', text: t.otpErrInvalidCode });
      return;
    }
    if (!verificationSessionToken) {
      setOtpFeedback({ type: 'error', text: t.otpErrExpired });
      return;
    }

    setVerifyingOtp(true);
    try {
      const res = await verifyRegistrationOtp({
        mobile_number: currentE164,
        otp_code: cleanOtp,
        verification_session_token: verificationSessionToken,
      });
      if (res.verified) {
        setIsMobileVerified(true);
        setVerifiedPhone(res.mobile_number || currentE164);
        setVerificationSessionToken(
          res.verification_session_token || verificationSessionToken
        );
        setOtpCode('');
        setDevTestOtp('');
        setOtpFeedback({ type: 'success', text: t.otpVerifiedSuccessMsg });
      }
    } catch (err) {
      if (
        err.code === 'otp_expired' ||
        err.code === 'session_invalid' ||
        err.code === 'session_used' ||
        err.code === 'phone_mismatch'
      ) {
        setOtpSent(false);
        setVerificationSessionToken('');
        setDevTestOtp('');
        setOtpMode('');
      }
      setOtpFeedback({ type: 'error', text: mapOtpErrorMessage(err, t) });
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!fullName.trim()) {
      setErrorMessage(t.authErrorNameRequired);
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage(t.authErrorEmailRequired);
      return;
    }
    if (!isMobileValid) {
      setErrorMessage(t.otpErrInvalidMobile);
      return;
    }
    if (!isCurrentMobileVerified) {
      setErrorMessage(t.otpErrNotVerified);
      return;
    }
    if (!password || password.length < 6) {
      setErrorMessage(
        language === 'kn'
          ? 'ಗುಪ್ತಪದ ಕನಿಷ್ಠ ೬ ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು.'
          : 'Password must be at least 6 characters.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage(t.authErrorPasswordMismatch);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile_number: currentE164,
        password,
        confirm_password: confirmPassword,
        preferred_language: prefLang,
        verification_session_token: verificationSessionToken,
      };

      const result = await registerFarmer(payload);
      setSuccessMessage(t.registerSuccessMsg);

      if (onLangChange && prefLang !== language) {
        onLangChange(prefLang);
      }

      setTimeout(() => {
        if (onRegisterSuccess) {
          onRegisterSuccess(result);
        } else {
          onNavigate('/login');
        }
      }, 900);
    } catch (err) {
      if (err.code === 'mobile_not_verified') {
        resetOtpVerification();
      }
      setErrorMessage(mapOtpErrorMessage(err, t));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition className="auth-page-container">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="auth-split-shell register-shell"
      >
        <aside className="auth-showcase-panel">
          <img
            src="/images/farmer-register.jpg"
            alt="Farmer holding smartphone in a bright green crop field"
            className="auth-showcase-photo"
          />
          <button
            type="button"
            className="auth-floating-brand"
            onClick={() => onNavigate('/')}
            aria-label="PlantAI Home"
          >
            <PlantAILogo
              variant="horizontal"
              size="sm"
              tone="light"
              showBadge={false}
            />
          </button>
        </aside>

        <div className="auth-card register-card">
          <div className="auth-card-top-bar auth-utils-end">
            <div className="auth-card-utils">
              {onLangChange && (
                <div className="auth-mini-lang" role="group" aria-label={t.selectLanguage}>
                  <button
                    type="button"
                    className={language === 'en' ? 'active' : ''}
                    onClick={() => onLangChange('en')}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    className={language === 'kn' ? 'active' : ''}
                    onClick={() => onLangChange('kn')}
                  >
                    ಕನ್ನಡ
                  </button>
                </div>
              )}
              <button
                type="button"
                className="auth-back-home"
                onClick={() => onNavigate('/')}
                title={t.backToHome}
                aria-label={t.backToHome}
              >
                <ArrowLeft size={14} />
                <span>{t.navOverview}</span>
              </button>
            </div>
          </div>

          <div className="auth-header">
            <h1 className="auth-title">{t.registerTitle}</h1>
            <p className="auth-subtitle">{t.registerSubtitle}</p>
          </div>

          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="auth-alert auth-alert-error"
                role="alert"
              >
                <AlertTriangle size={16} />
                <span>{errorMessage}</span>
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="auth-alert auth-alert-success"
                role="status"
              >
                <CheckCircle2 size={16} />
                <span>{successMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-row-two">
              <div className="form-group">
                <label className="form-label" htmlFor="register-name">
                  {t.registerFullNameLabel} *
                </label>
                <div className="auth-icon-input-wrap">
                  <User size={16} className="auth-field-icon" aria-hidden="true" />
                  <input
                    id="register-name"
                    name="fullName"
                    type="text"
                    className="form-input with-left-icon"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.registerFullNamePlaceholder}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="register-email">
                  {t.registerEmailLabel} *
                </label>
                <div className="auth-icon-input-wrap">
                  <Mail size={16} className="auth-field-icon" aria-hidden="true" />
                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    className="form-input with-left-icon"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.registerEmailPlaceholder}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <div className="otp-label-row">
                <label className="form-label" htmlFor="register-mobile">
                  {t.registerMobileLabel} *
                </label>
                {isCurrentMobileVerified && (
                  <span className="otp-verified-inline" role="status">
                    <CheckCircle2 size={14} />
                    <span>{t.otpVerifiedBadge}</span>
                  </span>
                )}
              </div>

              <div className="otp-phone-row">
                <div className="otp-phone-input-group">
                  <span className="otp-country-prefix" aria-hidden="true">
                    <Phone size={14} /> +91
                  </span>
                  <input
                    id="register-mobile"
                    name="mobileNumber"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className="form-input otp-phone-field"
                    value={mobileNumber}
                    onChange={(e) => handleMobileChange(e.target.value)}
                    placeholder={t.registerMobilePlaceholder}
                    autoComplete="tel-national"
                    readOnly={isCurrentMobileVerified}
                    required
                  />
                </div>

                {isCurrentMobileVerified ? (
                  <button
                    type="button"
                    className="otp-action-btn otp-change-btn"
                    onClick={resetOtpVerification}
                  >
                    {t.otpChangeNumberBtn}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="otp-action-btn"
                    onClick={handleSendOtp}
                    disabled={sendingOtp || !isMobileValid || resendCooldown > 0}
                  >
                    {sendingOtp
                      ? t.otpSendingBtn
                      : resendCooldown > 0
                      ? `${t.otpResendBtn} (${resendCooldown}s)`
                      : otpSent
                      ? t.otpResendBtn
                      : t.otpSendBtn}
                  </button>
                )}
              </div>

              <AnimatePresence>
                {otpSent && !isCurrentMobileVerified && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="otp-verify-panel"
                  >
                    {otpMode === 'test' && (
                      <div className="otp-test-banner" role="note">
                        <span className="otp-test-badge">{t.otpTestModeBadge}</span>
                        {devTestOtp ? (
                          <div className="otp-dev-code-box">
                            <span className="otp-dev-code-label">{t.otpTestCodeLabel}</span>
                            <code className="otp-dev-code">{devTestOtp}</code>
                            <button
                              type="button"
                              className="otp-dev-fill-btn"
                              onClick={() => setOtpCode(devTestOtp)}
                            >
                              {t.otpUseCodeBtn}
                            </button>
                          </div>
                        ) : (
                          <span className="otp-test-manual-hint">{t.otpTestManualHint}</span>
                        )}
                      </div>
                    )}
                    <label className="form-label otp-sub-label" htmlFor="register-otp-code">
                      {t.otpInputLabel}
                    </label>
                    <div className="otp-code-row">
                      <div className="auth-icon-input-wrap otp-code-wrap">
                        <ShieldCheck size={16} className="auth-field-icon" aria-hidden="true" />
                        <input
                          id="register-otp-code"
                          name="otpCode"
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={6}
                          className="form-input with-left-icon otp-code-input"
                          value={otpCode}
                          onChange={(e) =>
                            setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          placeholder={t.otpInputPlaceholder}
                        />
                      </div>
                      <button
                        type="button"
                        className="otp-action-btn otp-verify-btn"
                        onClick={handleVerifyOtp}
                        disabled={verifyingOtp || otpCode.length !== 6}
                      >
                        {verifyingOtp ? t.otpVerifyingBtn : t.otpVerifyBtn}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {otpFeedback ? (
                <p
                  className={`otp-feedback-msg ${otpFeedback.type}`}
                  role={otpFeedback.type === 'error' ? 'alert' : 'status'}
                >
                  {otpFeedback.type === 'error' ? (
                    <AlertTriangle size={13} />
                  ) : (
                    <CheckCircle2 size={13} />
                  )}
                  <span>{otpFeedback.text}</span>
                </p>
              ) : (
                !isCurrentMobileVerified && (
                  <p className="otp-helper-hint">{t.otpVerifyHint}</p>
                )
              )}
            </div>

            <div className="form-row-two">
              <div className="form-group">
                <label className="form-label" htmlFor="register-password">
                  {t.registerPasswordLabel} *
                </label>
                <div className="password-input-wrap">
                  <Lock size={16} className="auth-field-icon" aria-hidden="true" />
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input with-left-icon"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.registerPasswordPlaceholder}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="password-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="register-confirm-password">
                  {t.registerConfirmPasswordLabel} *
                </label>
                <div className="auth-icon-input-wrap">
                  <Lock size={16} className="auth-field-icon" aria-hidden="true" />
                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input with-left-icon"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t.registerConfirmPasswordPlaceholder}
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>
            </div>

            {password.length > 0 && (
              <div className="pw-strength-box" aria-live="polite">
                <div className="pw-strength-track">
                  <motion.div
                    className="pw-strength-fill"
                    animate={{ width: `${strength.pct}%` }}
                    transition={{ duration: 0.25 }}
                    style={{ backgroundColor: strength.color }}
                  />
                </div>
                <span className="pw-strength-text" style={{ color: strength.color }}>
                  {t.registerStrengthLabel} <strong>{strength.label}</strong>
                </span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">{t.registerLanguageLabel}</label>
              <div className="lang-radio-group">
                <label className={`lang-radio-pill ${prefLang === 'en' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="prefLang"
                    value="en"
                    checked={prefLang === 'en'}
                    onChange={() => setPrefLang('en')}
                  />
                  <span>{t.registerLanguageEn}</span>
                </label>
                <label className={`lang-radio-pill ${prefLang === 'kn' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="prefLang"
                    value="kn"
                    checked={prefLang === 'kn'}
                    onChange={() => setPrefLang('kn')}
                  />
                  <span>{t.registerLanguageKn}</span>
                </label>
              </div>
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: loading || !isFormValidForRegister ? 1 : 1.01 }}
              whileTap={{ scale: loading || !isFormValidForRegister ? 1 : 0.985 }}
              className="auth-submit-btn"
              disabled={loading || !isFormValidForRegister}
            >
              {loading ? (
                <span className="btn-spinner-text">
                  <span className="spinner-dots" /> {t.registerLoadingBtn}
                </span>
              ) : (
                t.registerSubmitBtn
              )}
            </motion.button>
          </form>

          <div className="auth-footer">
            <span>{t.registerHasAccountPrompt} </span>
            <button
              type="button"
              className="auth-link-btn"
              onClick={() => onNavigate('/login')}
            >
              {t.registerLoginLink}
            </button>
          </div>
        </div>
      </motion.div>
    </PageTransition>
  );
}
