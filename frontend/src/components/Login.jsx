import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
  Info,
} from 'lucide-react';
import PlantAILogo from './PlantAILogo';
import './Login.css';
import { translations } from '../i18n/translations';
import { loginFarmer } from '../services/api';
import { PageTransition } from './MotionPrimitives';

export default function Login({
  onLoginSuccess,
  onNavigate,
  language = 'en',
  onLangChange,
  authNotice = '',
}) {
  const t = translations[language] || translations.en;

  const [email, setEmail] = useState(
    () => localStorage.getItem('plantai_remember_email') || ''
  );
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() =>
    Boolean(localStorage.getItem('plantai_remember_email'))
  );
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim()) {
      setErrorMessage(t.authErrorEmailRequired);
      return;
    }
    if (!password) {
      setErrorMessage(t.authErrorPasswordRequired);
      return;
    }

    setLoading(true);
    try {
      const cleanEmail = email.trim();
      const data = await loginFarmer({ email: cleanEmail, password });
      if (rememberMe) {
        localStorage.setItem('plantai_remember_email', cleanEmail);
      } else {
        localStorage.removeItem('plantai_remember_email');
      }
      setSuccessMessage(t.loginSuccessMsg);
      setTimeout(() => {
        onLoginSuccess(data.access_token, data.user);
      }, 380);
    } catch (err) {
      setErrorMessage(
        err.message || 'Authentication failed. Please verify credentials.'
      );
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
        className="auth-split-shell"
      >
        <aside className="auth-showcase-panel">
          <img
            src="/images/seedling-sprout.jpg"
            alt="Healthy young green seedling sprouting from fertile soil"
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

        <div className="auth-card">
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
            <h1 className="auth-title">{t.loginTitle}</h1>
            <p className="auth-subtitle">{t.loginSubtitle}</p>
          </div>

          <AnimatePresence>
            {authNotice && !errorMessage && !successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="auth-alert auth-alert-warning"
                role="alert"
              >
                <Lock size={16} />
                <span>{authNotice}</span>
              </motion.div>
            )}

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

            {showForgotInfo && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="auth-alert auth-alert-info"
                role="status"
              >
                <Info size={16} />
                <span>{t.loginForgotNotice}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                {t.loginEmailLabel}
              </label>
              <div className="auth-icon-input-wrap">
                <Mail size={16} className="auth-field-icon" aria-hidden="true" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  className="form-input with-left-icon"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.loginEmailPlaceholder}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                {t.loginPasswordLabel}
              </label>
              <div className="password-input-wrap">
                <Lock size={16} className="auth-field-icon" aria-hidden="true" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input with-left-icon"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.loginPasswordPlaceholder}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="password-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="auth-options-row">
              <label className="remember-check-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>{t.loginRememberMe}</span>
              </label>
              <button
                type="button"
                className="forgot-link-btn"
                onClick={() => setShowForgotInfo((prev) => !prev)}
              >
                {t.loginForgotPassword}
              </button>
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: loading ? 1 : 1.01 }}
              whileTap={{ scale: loading ? 1 : 0.985 }}
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <span className="btn-spinner-text">
                  <span className="spinner-dots" /> {t.loginLoadingBtn}
                </span>
              ) : (
                t.loginSubmitBtn
              )}
            </motion.button>
          </form>

          <div className="auth-footer">
            <span>{t.loginNoAccountPrompt} </span>
            <button
              type="button"
              className="auth-link-btn"
              onClick={() => onNavigate('/register')}
            >
              {t.loginRegisterLink}
            </button>
          </div>
        </div>
      </motion.div>
    </PageTransition>
  );
}
