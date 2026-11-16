import React from 'react';
import './FarmerProfile.css';
import { translations } from '../i18n/translations';

export default function FarmerProfile({ user, onLogout, onNavigate, language = 'en' }) {
  const t = translations[language] || translations.en;

  if (!user) {
    return (
      <div className="auth-page-container">
        <div className="auth-card profile-empty-card">
          <p>{language === 'kn' ? 'ದಯವಿಟ್ಟು ಮೊದಲು ಲಾಗಿನ್ ಮಾಡಿ.' : 'Please log in to view your profile.'}</p>
          <button
            type="button"
            className="auth-submit-btn"
            onClick={() => onNavigate('/login')}
          >
            {t.navLogin}
          </button>
        </div>
      </div>
    );
  }

  const isKn = (user.preferred_language || language) === 'kn';

  return (
    <div className="auth-page-container">
      <div className="auth-card profile-card">
        <div className="profile-header">
          <div className="profile-avatar">👨‍🌾</div>
          <div className="profile-status-pill">
            <span className="pulse-dot" /> {t.profileStatusActive}
          </div>
          <h2 className="auth-title">{user.full_name}</h2>
          <p className="auth-subtitle">{t.profileLoggedInAs} • PRJ-17</p>
        </div>

        <div className="profile-details-grid">
          <div className="profile-detail-item">
            <span className="profile-detail-label">{t.profileNameLabel}</span>
            <span className="profile-detail-value">{user.full_name}</span>
          </div>

          <div className="profile-detail-item">
            <span className="profile-detail-label">{t.profileEmailLabel}</span>
            <span className="profile-detail-value email-mono">{user.email}</span>
          </div>

          <div className="profile-detail-item">
            <span className="profile-detail-label">{t.profileMobileLabel}</span>
            <span className="profile-detail-value">{user.mobile_number || 'N/A'}</span>
          </div>

          <div className="profile-detail-item">
            <span className="profile-detail-label">{t.profileLanguageLabel}</span>
            <span className="profile-detail-value lang-badge">
              {isKn ? '🇮🇳 ಕನ್ನಡ (kn)' : '🇬🇧 English (en)'}
            </span>
          </div>
        </div>

        <div className="profile-actions">
          <button
            type="button"
            className="profile-cta-btn"
            onClick={() => onNavigate('/live-diagnosis')}
          >
            🍃 {t.navLiveDiagnosis} →
          </button>

          <button
            type="button"
            className="profile-cta-btn"
            style={{
              background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
            }}
            onClick={() => onNavigate('/history')}
          >
            📜 {t.historyTitle} →
          </button>

          <button
            type="button"
            className="profile-logout-btn"
            onClick={onLogout}
          >
            🚪 {t.profileLogoutBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
