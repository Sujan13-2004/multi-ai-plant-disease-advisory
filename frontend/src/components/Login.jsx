import React, { useState } from 'react';
import './Login.css';
import { translations } from '../i18n/translations';
import { loginFarmer } from '../services/api';

export default function Login({ onLoginSuccess, onNavigate, language = 'en', authNotice = '' }) {
  const t = translations[language] || translations.en;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      const data = await loginFarmer({ email: email.trim(), password });
      setSuccessMessage(t.loginSuccessMsg);
      setTimeout(() => {
        onLoginSuccess(data.access_token, data.user);
      }, 500);
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon-badge">👨‍🌾</div>
          <h2 className="auth-title">{t.loginTitle}</h2>
          <p className="auth-subtitle">{t.loginSubtitle}</p>
        </div>

        {authNotice && !errorMessage && !successMessage && (
          <div className="auth-alert auth-alert-warning" role="alert">
            <span className="auth-alert-icon">🔒</span>
            <span>{authNotice}</span>
          </div>
        )}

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
            <label className="form-label" htmlFor="login-email">
              {t.loginEmailLabel}
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.loginEmailPlaceholder}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              {t.loginPasswordLabel}
            </label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.loginPasswordPlaceholder}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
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
          </button>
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
    </div>
  );
}
