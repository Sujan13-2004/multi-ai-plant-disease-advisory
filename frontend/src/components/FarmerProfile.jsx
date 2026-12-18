import React from 'react';
import {
  LayoutDashboard,
  Microscope,
  History,
  Settings,
  LogOut,
  CheckCircle2,
  Info,
} from 'lucide-react';
import './FarmerProfile.css';
import { translations } from '../i18n/translations';
import { PageTransition } from './MotionPrimitives';

export default function FarmerProfile({
  user,
  onLogout,
  onNavigate,
  language = 'en',
}) {
  const t = translations[language] || translations.en;

  if (!user) {
    return (
      <PageTransition className="profile-page-container">
        <div className="profile-card empty-profile">
          <div className="profile-avatar-badge">👨‍🌾</div>
          <h2>{t.authRequiredDiagnosisNotice}</h2>
          <button
            type="button"
            className="profile-cta-btn"
            onClick={() => onNavigate('/login')}
          >
            {t.navLogin}
          </button>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="profile-page-container">
      <div className="profile-shell-wrap">
        <header className="profile-page-header">
          <h1>{t.navFarmerProfile}</h1>
          <p>{t.profileSubtitle}</p>
        </header>

        <div className="profile-card">
          <div className="profile-cover-banner profile-cover-glass">
            <div className="profile-cover-overlay" aria-hidden="true" />
          </div>
          <div className="profile-card-inner">
        <div className="profile-header">
          <div className="profile-avatar-badge">👨‍🌾</div>
          <h2 className="profile-title">{user.full_name}</h2>
          <span className="profile-status-pill">
            <CheckCircle2 size={14} /> {t.profileStatusActive}
          </span>
        </div>

        <div className="profile-details-list">
          <div className="profile-detail-row">
            <span className="detail-label">{t.profileRoleLabel}</span>
            <span className="detail-value">{t.profileRoleValue}</span>
          </div>

          <div className="profile-detail-row">
            <span className="detail-label">{t.profileNameLabel}</span>
            <span className="detail-value">{user.full_name}</span>
          </div>

          <div className="profile-detail-row">
            <span className="detail-label">{t.profileEmailLabel}</span>
            <span className="detail-value email-mono">{user.email}</span>
          </div>

          <div className="profile-detail-row">
            <span className="detail-label">{t.profileMobileLabel}</span>
            <span className="detail-value">{user.mobile_number}</span>
          </div>

          <div className="profile-detail-row">
            <span className="detail-label">{t.profileLanguageLabel}</span>
            <span className="detail-value lang-badge">
              {user.preferred_language === 'kn' ? 'ಕನ್ನಡ (kn)' : 'English (en)'}
            </span>
          </div>

          {user.created_at && (
            <div className="profile-detail-row">
              <span className="detail-label">{t.profileMemberSince}</span>
              <span className="detail-value">
                {new Date(user.created_at).toLocaleDateString(
                  language === 'kn' ? 'kn-IN' : 'en-US',
                  { year: 'numeric', month: 'short', day: 'numeric' }
                )}
              </span>
            </div>
          )}
        </div>

        <div className="profile-backend-note" role="note">
          <Info size={16} />
          <span>{t.settingsAccountNote}</span>
        </div>

        <div className="profile-actions">
          <button
            type="button"
            className="profile-cta-btn"
            onClick={() => onNavigate('/live-diagnosis')}
          >
            <Microscope size={16} />
            <span>{t.navLiveDiagnosis} →</span>
          </button>

          <button
            type="button"
            className="profile-secondary-btn"
            onClick={() => onNavigate('/dashboard')}
          >
            <LayoutDashboard size={16} />
            <span>{t.navDashboard} →</span>
          </button>

          <button
            type="button"
            className="profile-secondary-btn"
            onClick={() => onNavigate('/history')}
          >
            <History size={16} />
            <span>{t.historyTitle} →</span>
          </button>

          <button
            type="button"
            className="profile-secondary-btn"
            onClick={() => onNavigate('/settings')}
          >
            <Settings size={16} />
            <span>{t.navSettings} →</span>
          </button>

          <button
            type="button"
            className="profile-logout-btn"
            onClick={onLogout}
          >
            <LogOut size={16} />
            <span>{t.profileLogoutBtn}</span>
          </button>
        </div>
          </div>
      </div>
      </div>
    </PageTransition>
  );
}
