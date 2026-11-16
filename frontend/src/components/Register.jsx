import React, { useState } from 'react';
import './Register.css';
import { translations } from '../i18n/translations';
import { registerFarmer } from '../services/api';

export default function Register({ onRegisterSuccess, onNavigate, language = 'en', onLangChange }) {
  const t = translations[language] || translations.en;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [prefLang, setPrefLang] = useState(language);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // Client-side validations
    if (!fullName.trim()) {
      setErrorMessage(t.authErrorNameRequired);
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage(t.authErrorEmailRequired);
      return;
    }
    const cleanMobile = mobileNumber.replace(/[\s\-()]/g, '');
    if (cleanMobile.length < 10) {
      setErrorMessage(t.authErrorMobileRequired);
      return;
    }
    if (!password || password.length < 6) {
      setErrorMessage(language === 'kn' ? 'ಗುಪ್ತಪದ ಕನಿಷ್ಠ ೬ ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು.' : 'Password must be at least 6 characters.');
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
        mobile_number: cleanMobile,
        password,
        confirm_password: confirmPassword,
        preferred_language: prefLang,
      };

      const result = await registerFarmer(payload);
      setSuccessMessage(t.registerSuccessMsg);

      // If user selected a language different from global, sync it
      if (onLangChange && prefLang !== language) {
        onLangChange(prefLang);
      }

      setTimeout(() => {
        if (onRegisterSuccess) {
          onRegisterSuccess(result);
        } else {
          onNavigate('/login');
        }
      }, 1200);
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card register-card">
        <div className="auth-header">
          <div className="auth-icon-badge">🌱</div>
          <h2 className="auth-title">{t.registerTitle}</h2>
          <p className="auth-subtitle">{t.registerSubtitle}</p>
        </div>

        {errorMessage && (
          <div className="auth-alert auth-alert-error" role="alert">
            <span className="auth-alert-icon">⚠️</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="auth-alert auth-alert-success" role="status">
            <span className="auth-alert-icon">✅</span>
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">
              {t.registerFullNameLabel} *
            </label>
            <input
              id="register-name"
              type="text"
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t.registerFullNamePlaceholder}
              autoComplete="name"
              required
            />
          </div>

          <div className="form-row-two">
            <div className="form-group">
              <label className="form-label" htmlFor="register-email">
                {t.registerEmailLabel} *
              </label>
              <input
                id="register-email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.registerEmailPlaceholder}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-mobile">
                {t.registerMobileLabel} *
              </label>
              <input
                id="register-mobile"
                type="tel"
                className="form-input"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder={t.registerMobilePlaceholder}
                autoComplete="tel"
                required
              />
            </div>
          </div>

          <div className="form-row-two">
            <div className="form-group">
              <label className="form-label" htmlFor="register-password">
                {t.registerPasswordLabel} *
              </label>
              <input
                id="register-password"
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.registerPasswordPlaceholder}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-confirm-password">
                {t.registerConfirmPasswordLabel} *
              </label>
              <input
                id="register-confirm-password"
                type="password"
                className="form-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t.registerConfirmPasswordPlaceholder}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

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
                <span>🇬🇧 {t.registerLanguageEn}</span>
              </label>
              <label className={`lang-radio-pill ${prefLang === 'kn' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="prefLang"
                  value="kn"
                  checked={prefLang === 'kn'}
                  onChange={() => setPrefLang('kn')}
                />
                <span>🇮🇳 {t.registerLanguageKn}</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="btn-spinner-text">
                <span className="spinner-dots" /> {t.registerLoadingBtn}
              </span>
            ) : (
              t.registerSubmitBtn
            )}
          </button>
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
    </div>
  );
}
