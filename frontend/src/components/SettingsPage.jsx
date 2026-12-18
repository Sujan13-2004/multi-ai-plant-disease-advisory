import React from 'react';
import {
  Sun,
  Moon,
  Monitor,
  Languages,
  Bell,
  ShieldCheck,
  Cpu,
  CheckCircle2,
  Info,
  RotateCcw,
  LogOut,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { PageTransition } from './MotionPrimitives';
import './SettingsPage.css';

export default function SettingsPage({
  language = 'en',
  onLangChange,
  theme = 'light',
  onThemeChange,
  reducedMotion = false,
  onToggleReducedMotion,
  notifPrefs = { diseaseAlerts: true, systemNotices: true },
  onUpdateNotifPrefs,
  currentUser,
  backendOnline = false,
  healthStatus,
  modelInfo,
  onNavigate,
  onClearLocalPrefs,
  onLogout,
}) {
  const t = translations[language] || translations.en;

  return (
    <PageTransition className="settings-page-root">
      <header className="settings-page-header">
        <h1>{t.settingsTitle}</h1>
        <p>{t.settingsSubtitle}</p>
      </header>

      <div className="settings-grid">
        {/* Appearance & Accessibility */}
        <section className="settings-card">
          <div className="settings-card-head">
            <Sun size={19} />
            <h2>{t.settingsAppearance}</h2>
          </div>

          <div className="theme-choice-grid three-cols">
            <button
              type="button"
              className={`theme-choice-btn ${theme === 'light' ? 'active' : ''}`}
              onClick={() => onThemeChange('light')}
            >
              <Sun size={17} />
              <span>{t.themeLight}</span>
            </button>
            <button
              type="button"
              className={`theme-choice-btn ${theme === 'dark' ? 'active' : ''}`}
              onClick={() => onThemeChange('dark')}
            >
              <Moon size={17} />
              <span>{t.themeDark}</span>
            </button>
            <button
              type="button"
              className={`theme-choice-btn ${theme === 'system' ? 'active' : ''}`}
              onClick={() => onThemeChange('system')}
            >
              <Monitor size={17} />
              <span>{t.themeSystem}</span>
            </button>
          </div>

          <label className="settings-toggle-row">
            <div>
              <strong>{t.settingsMotionLabel}</strong>
              <span>{t.settingsMotionDesc}</span>
            </div>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => onToggleReducedMotion(e.target.checked)}
            />
          </label>
        </section>

        {/* Language Preference */}
        <section className="settings-card">
          <div className="settings-card-head">
            <Languages size={19} />
            <h2>{t.settingsLanguageSection}</h2>
          </div>

          <div className="theme-choice-grid">
            <button
              type="button"
              className={`theme-choice-btn ${language === 'en' ? 'active' : ''}`}
              onClick={() => onLangChange('en')}
            >
              <span>{t.langEnglish}</span>
            </button>
            <button
              type="button"
              className={`theme-choice-btn ${language === 'kn' ? 'active' : ''}`}
              onClick={() => onLangChange('kn')}
            >
              <span>{t.langKannada}</span>
            </button>
          </div>

          <p className="settings-help-note">
            <CheckCircle2 size={15} />{' '}
            {healthStatus?.details?.languages_supported
              ? healthStatus.details.languages_supported.join(' • ')
              : 'English (en) • Kannada (kn)'}
          </p>
        </section>

        {/* Notification Preferences */}
        <section className="settings-card">
          <div className="settings-card-head">
            <Bell size={19} />
            <h2>{t.settingsNotifications}</h2>
          </div>

          <label className="settings-toggle-row">
            <div>
              <strong>{t.settingsNotifDiseaseLabel}</strong>
              <span>{t.settingsNotifDiseaseDesc}</span>
            </div>
            <input
              type="checkbox"
              checked={Boolean(notifPrefs.diseaseAlerts)}
              onChange={(e) =>
                onUpdateNotifPrefs({
                  ...notifPrefs,
                  diseaseAlerts: e.target.checked,
                })
              }
            />
          </label>

          <label className="settings-toggle-row">
            <div>
              <strong>{t.settingsNotifSystemLabel}</strong>
              <span>{t.settingsNotifSystemDesc}</span>
            </div>
            <input
              type="checkbox"
              checked={Boolean(notifPrefs.systemNotices)}
              onChange={(e) =>
                onUpdateNotifPrefs({
                  ...notifPrefs,
                  systemNotices: e.target.checked,
                })
              }
            />
          </label>
        </section>

        {/* Data, Privacy & Account Security */}
        <section className="settings-card">
          <div className="settings-card-head">
            <ShieldCheck size={19} />
            <h2>{t.settingsPrivacyTitle}</h2>
          </div>

          <div className="settings-account-readonly">
            <div>
              <span>{t.profileNameLabel}:</span>
              <strong>{currentUser?.full_name || '—'}</strong>
            </div>
            <div>
              <span>{t.profileEmailLabel}:</span>
              <strong>{currentUser?.email || '—'}</strong>
            </div>
            <div>
              <span>{t.profileMobileLabel}:</span>
              <strong>{currentUser?.mobile_number || '—'}</strong>
            </div>
          </div>

          <div className="settings-info-alert" role="note">
            <Info size={17} />
            <p>{t.settingsPrivacyDesc} {t.settingsAccountNote}</p>
          </div>

          <div className="settings-action-btns">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('/profile')}
            >
              {t.navFarmerProfile} →
            </button>
            {onClearLocalPrefs && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClearLocalPrefs}
              >
                <RotateCcw size={15} />
                <span>{t.settingsClearPrefsBtn}</span>
              </button>
            )}
            {onLogout && (
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={onLogout}
              >
                <LogOut size={15} />
                <span>{t.settingsSignOutAllBtn}</span>
              </button>
            )}
          </div>
        </section>

        {/* Backend & Model Telemetry */}
        <section className="settings-card full-span">
          <div className="settings-card-head">
            <Cpu size={19} />
            <h2>{t.settingsSystemTelemetry}</h2>
          </div>

          <div className="settings-telemetry-grid">
            <div className="tel-box">
              <span>{t.statusLabel}</span>
              <strong>{backendOnline ? t.backendOnline : t.backendOffline}</strong>
            </div>
            <div className="tel-box">
              <span>{t.modelStatusTitle}</span>
              <strong>{modelInfo?.model_name || 'EfficientNet-B0'}</strong>
            </div>
            <div className="tel-box">
              <span>Classes / Parameters</span>
              <strong>
                {modelInfo
                  ? `${modelInfo.num_classes} Classes • ${modelInfo.parameters?.toLocaleString()} Params`
                  : '38 Classes'}
              </strong>
            </div>
            <div className="tel-box">
              <span>Device / Weights</span>
              <strong>
                {modelInfo
                  ? `${modelInfo.device?.toUpperCase()} • ${
                      modelInfo.weights_loaded ? 'Loaded' : 'Fallback'
                    }`
                  : 'CPU'}
              </strong>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
