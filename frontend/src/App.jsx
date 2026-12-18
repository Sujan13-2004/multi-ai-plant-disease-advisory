import React, { useState, useEffect, useCallback, useMemo, useRef, lazy, Suspense } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  Microscope,
  BookOpen,
  LayoutDashboard,
  Mic,
  Sun,
  Moon,
  Layers,
  ShieldCheck,
  Sprout,
  ArrowRight,
  ScanLine,
  Camera,
  Cpu,
  PlayCircle,
  Leaf,
  BarChart3,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import WorkspaceTopbar from './components/WorkspaceTopbar';
import PlantAILogo from './components/PlantAILogo';
import ErrorBoundary from './components/ErrorBoundary';
import ToastContainer from './components/ToastContainer';
import {
  PageTransition,
  ScrollRevealSection,
  SkeletonBlock,
} from './components/MotionPrimitives';
import {
  API_BASE_URL,
  getFarmerProfile,
  getDiagnosisHistory,
  getModelInfo,
  logoutFarmer,
} from './services/api';
import {
  translations,
  CROP_OPTIONS,
  CROP_DISEASES_MAP,
  localizeCropName,
  localizeDiseaseName,
} from './i18n/translations';
import './App.css';

// Lazy-loaded pages for optimal performance
const Phase2Dashboard = lazy(() => import('./components/Phase2Dashboard'));
const LiveDiagnosis = lazy(() => import('./components/LiveDiagnosis'));
const Login = lazy(() => import('./components/Login'));
const Register = lazy(() => import('./components/Register'));
const FarmerProfile = lazy(() => import('./components/FarmerProfile'));
const DiagnosisHistory = lazy(() => import('./components/DiagnosisHistory'));
const FarmerDashboard = lazy(() => import('./components/FarmerDashboard'));
const AdvisoryPage = lazy(() => import('./components/AdvisoryPage'));
const MyCropsPage = lazy(() => import('./components/MyCropsPage'));
const VoiceAssistantPage = lazy(() => import('./components/VoiceAssistantPage'));
const SettingsPage = lazy(() => import('./components/SettingsPage'));

const VALID_ROUTES = [
  '/',
  '/dashboard',
  '/live-diagnosis',
  '/history',
  '/crops',
  '/advisory',
  '/voice-assistant',
  '/profile',
  '/settings',
  '/login',
  '/register',
  '/phase-2-results',
];

const PROTECTED_ROUTES = [
  '/dashboard',
  '/live-diagnosis',
  '/history',
  '/crops',
  '/settings',
];

const PAGE_BACKGROUNDS = {
  '/dashboard': '/images/field-landscape.jpg',
  '/live-diagnosis': '/images/bg-live-diagnosis.jpg',
  '/history': '/images/gallery-precision-ag.jpg',
  '/crops': '/images/gallery-harvest-crate.jpg',
  '/advisory': '/images/bg-advisory-sunrise.jpg',
  '/voice-assistant': '/images/bg-voice-farm.jpg',
  '/profile': '/images/gallery-hands-seedling.jpg',
  '/settings': '/images/bg-settings-calm.jpg',
  '/phase-2-results': '/images/field-landscape.jpg',
};

const WORKSPACE_ROUTES = [
  '/dashboard',
  '/live-diagnosis',
  '/history',
  '/crops',
  '/advisory',
  '/voice-assistant',
  '/profile',
  '/settings',
];

function normalizeRoute(pathname) {
  return VALID_ROUTES.includes(pathname) ? pathname : '/';
}

function getStoredUser() {
  try {
    const raw = localStorage.getItem('plantai_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitialLang() {
  const stored = localStorage.getItem('plantai_lang');
  return stored === 'kn' ? 'kn' : 'en';
}

function getInitialThemePref() {
  // Ensure browsers with stale pre-redesign dark/system preferences reset to Light Mode once.
  if (!localStorage.getItem('plantai_theme_light_v4')) {
    localStorage.setItem('plantai_theme_light_v4', '1');
    localStorage.setItem('plantai_theme', 'light');
    return 'light';
  }
  const stored = localStorage.getItem('plantai_theme');
  if (stored === 'dark' || stored === 'light' || stored === 'system') {
    return stored;
  }
  return 'light';
}

function resolveThemeMode(pref) {
  if (pref === 'system') {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
    return 'light';
  }
  return pref === 'dark' ? 'dark' : 'light';
}

function getInitialReducedMotion() {
  return localStorage.getItem('plantai_reduced_motion') === 'true';
}

function getInitialNotifPrefs() {
  try {
    const raw = localStorage.getItem('plantai_notif_prefs');
    return raw ? JSON.parse(raw) : { diseaseAlerts: true, systemNotices: true };
  } catch {
    return { diseaseAlerts: true, systemNotices: true };
  }
}

function getRoutePageTitle(route, t) {
  switch (route) {
    case '/dashboard':
      return t.navDashboard;
    case '/live-diagnosis':
      return t.navLiveDiagnosis;
    case '/history':
      return t.historyTitle;
    case '/crops':
      return t.navMyCrops;
    case '/advisory':
      return t.navAdvisory;
    case '/voice-assistant':
      return t.navVoiceAssistant;
    case '/profile':
      return t.navFarmerProfile;
    case '/settings':
      return t.navSettings;
    case '/phase-2-results':
      return t.navPhase2;
    default:
      return t.navOverview;
  }
}

export default function App() {
  const [selectedLang, setSelectedLang] = useState(getInitialLang);
  const [themePref, setThemePref] = useState(getInitialThemePref);
  const [systemDark, setSystemDark] = useState(() =>
    resolveThemeMode('system') === 'dark'
  );
  const resolvedTheme =
    themePref === 'system' ? (systemDark ? 'dark' : 'light') : themePref;
  const [reducedMotion, setReducedMotion] = useState(getInitialReducedMotion);
  const [notifPrefs, setNotifPrefs] = useState(getInitialNotifPrefs);

  const [token, setToken] = useState(() => localStorage.getItem('plantai_token') || '');
  const [currentUser, setCurrentUser] = useState(getStoredUser);

  const [currentRoute, setCurrentRoute] = useState(() => {
    const initialPath = normalizeRoute(window.location.pathname);
    const hasToken = Boolean(localStorage.getItem('plantai_token'));
    if (PROTECTED_ROUTES.includes(initialPath) && !hasToken) {
      return '/login';
    }
    return initialPath;
  });

  const [authNotice, setAuthNotice] = useState(() => {
    const initialPath = normalizeRoute(window.location.pathname);
    const hasToken = Boolean(localStorage.getItem('plantai_token'));
    if (PROTECTED_ROUTES.includes(initialPath) && !hasToken) {
      const lang = getInitialLang();
      return (translations[lang] || translations.en).authRequiredDiagnosisNotice;
    }
    return '';
  });

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Toast Notifications
  const [toasts, setToasts] = useState([]);
  const toastCounterRef = useRef(0);

  const addToast = useCallback((message, variant = 'success') => {
    toastCounterRef.current += 1;
    const tid = `toast-${toastCounterRef.current}`;
    setToasts((prev) => [...prev.slice(-2), { id: tid, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== tid));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Cross-route handoff context
  const [diagnosisCropHint, setDiagnosisCropHint] = useState('Tomato');
  const [diagnosisInitialMode, setDiagnosisInitialMode] = useState('single');
  const [advisorySelection, setAdvisorySelection] = useState(null);
  const [liveDiagBg, setLiveDiagBg] = useState('/images/bg-live-diagnosis.jpg');

  // Live Telemetry (used by Dashboard, Settings, notifications, and hero metadata)
  const [healthStatus, setHealthStatus] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [recentHistoryForNotifs, setRecentHistoryForNotifs] = useState([]);

  const t = translations[selectedLang] || translations.en;
  const isKn = selectedLang === 'kn';

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    localStorage.setItem('plantai_theme', themePref);
  }, [resolvedTheme, themePref]);

  useEffect(() => {
    let active = true;
    async function initTelemetry() {
      try {
        const [hRes, mRes] = await Promise.allSettled([
          fetch(`${API_BASE_URL}/health`).then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          }),
          getModelInfo(),
        ]);
        if (!active) return;
        if (hRes.status === 'fulfilled') {
          setHealthStatus(hRes.value);
          setBackendOnline(true);
        } else {
          setHealthStatus({ status: 'offline' });
          setBackendOnline(false);
        }
        if (mRes.status === 'fulfilled') {
          setModelInfo(mRes.value);
        }
      } catch {
        if (active) setBackendOnline(false);
      }
    }
    void initTelemetry();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem('plantai_token');
    if (!storedToken) return undefined;

    let cancelled = false;
    async function verifySessionAndNotifs() {
      try {
        const [profile, hist] = await Promise.all([
          getFarmerProfile(storedToken),
          getDiagnosisHistory(5, 0, storedToken).catch(() => ({ items: [] })),
        ]);
        if (!cancelled) {
          setCurrentUser(profile);
          localStorage.setItem('plantai_user', JSON.stringify(profile));
          setRecentHistoryForNotifs(hist.items || []);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem('plantai_token');
          localStorage.removeItem('plantai_user');
          setToken('');
          setCurrentUser(null);
          setRecentHistoryForNotifs([]);
        }
      }
    }
    void verifySessionAndNotifs();
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    const pathNow = normalizeRoute(window.location.pathname);
    if (pathNow !== currentRoute) {
      window.history.replaceState({}, '', currentRoute);
    }
  }, [currentRoute]);

  useEffect(() => {
    const handlePopState = () => {
      const target = normalizeRoute(window.location.pathname);
      const hasToken = Boolean(localStorage.getItem('plantai_token'));
      if (PROTECTED_ROUTES.includes(target) && !hasToken) {
        const activeT = translations[getInitialLang()] || translations.en;
        setAuthNotice(activeT.authRequiredDiagnosisNotice);
        setCurrentRoute('/login');
        window.history.replaceState({}, '', '/login');
        return;
      }
      setCurrentRoute(target);
      setMobileSidebarOpen(false);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback(
    (path, bypassAuthCheck = false) => {
      const target = normalizeRoute(path);
      const hasToken = Boolean(token || localStorage.getItem('plantai_token'));

      if (!bypassAuthCheck && PROTECTED_ROUTES.includes(target) && !hasToken) {
        setAuthNotice(t.authRequiredDiagnosisNotice);
        window.history.pushState({}, '', '/login');
        setCurrentRoute('/login');
        setMobileSidebarOpen(false);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      if (target !== '/login') {
        setAuthNotice('');
      }
      window.history.pushState({}, '', target);
      setCurrentRoute(target);
      setMobileSidebarOpen(false);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [token, t.authRequiredDiagnosisNotice]
  );

  const handleLangChange = (lang) => {
    const normalized = lang === 'kn' ? 'kn' : 'en';
    setSelectedLang(normalized);
    localStorage.setItem('plantai_lang', normalized);
    addToast(
      normalized === 'kn'
        ? 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ'
        : 'Language set to English',
      'info'
    );
  };

  const handleToggleTheme = (nextTheme) => {
    const allowed = ['light', 'dark', 'system'];
    const targetPref =
      typeof nextTheme === 'string' && allowed.includes(nextTheme)
        ? nextTheme
        : resolvedTheme === 'dark'
        ? 'light'
        : 'dark';
    setThemePref(targetPref);
    addToast(
      targetPref === 'system'
        ? t.themeSystem
        : targetPref === 'dark'
        ? t.themeDark
        : t.themeLight,
      'info'
    );
  };

  const handleClearLocalPrefs = () => {
    localStorage.removeItem('plantai_remember_email');
    localStorage.removeItem('plantai_reduced_motion');
    localStorage.removeItem('plantai_notif_prefs');
    setReducedMotion(false);
    setNotifPrefs({ diseaseAlerts: true, systemNotices: true });
    setThemePref('light');
    addToast(t.toastPrefsCleared, 'success');
  };

  const handleToggleReducedMotion = (val) => {
    const next = Boolean(val);
    setReducedMotion(next);
    localStorage.setItem('plantai_reduced_motion', String(next));
  };

  const handleUpdateNotifPrefs = (nextPrefs) => {
    setNotifPrefs(nextPrefs);
    localStorage.setItem('plantai_notif_prefs', JSON.stringify(nextPrefs));
  };

  const handleLogin = (newToken, user) => {
    localStorage.setItem('plantai_token', newToken);
    localStorage.setItem('plantai_user', JSON.stringify(user));
    setToken(newToken);
    setCurrentUser(user);
    setAuthNotice('');
    if (user?.preferred_language === 'en' || user?.preferred_language === 'kn') {
      setSelectedLang(user.preferred_language);
      localStorage.setItem('plantai_lang', user.preferred_language);
    }
    addToast(t.loginSuccessMsg, 'success');
    navigateTo('/dashboard', true);
  };

  const handleLogout = () => {
    const activeToken = token || localStorage.getItem('plantai_token');
    if (activeToken) {
      void logoutFarmer(activeToken).catch(() => {});
    }
    localStorage.removeItem('plantai_token');
    localStorage.removeItem('plantai_user');
    setToken('');
    setCurrentUser(null);
    setRecentHistoryForNotifs([]);
    navigateTo('/login', true);
  };

  const handleStartCropScan = (crop, mode = 'single') => {
    setDiagnosisCropHint(crop || 'Tomato');
    setDiagnosisInitialMode(mode === 'compare' ? 'compare' : 'single');
    navigateTo('/live-diagnosis');
  };

  const scrollToHomeSection = (sectionId) => {
    const doScroll = () => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    };
    if (currentRoute !== '/') {
      navigateTo('/');
      setTimeout(doScroll, 180);
    } else {
      doScroll();
    }
  };

  const handleOpenCropAdvisory = (crop, diseaseKey = null) => {
    const firstDisease = diseaseKey || (CROP_DISEASES_MAP[crop] || ['healthy'])[0];
    setAdvisorySelection({ crop, disease: firstDisease });
    navigateTo('/advisory');
  };

  const notifications = useMemo(() => {
    const list = [];
    if (notifPrefs.diseaseAlerts) {
      recentHistoryForNotifs.slice(0, 4).forEach((rec) => {
        const isHealthy =
          rec.is_healthy ||
          rec.disease_name?.toLowerCase().includes('healthy') ||
          rec.prediction_result?.toLowerCase() === 'healthy';
        const pct =
          typeof rec.confidence === 'number'
            ? `${(rec.confidence <= 1.0 ? rec.confidence * 100 : rec.confidence).toFixed(1)}%`
            : '';
        list.push({
          id: `scan-${rec.id}`,
          variant: isHealthy ? 'info' : 'alert',
          title: `${localizeCropName(rec.crop_name, selectedLang)}: ${localizeDiseaseName(
            rec.disease_name,
            selectedLang
          )}`,
          subtitle: `${isHealthy ? t.navNotifHealthyScan : t.navNotifDiseaseAlert} ${
            pct ? `(${pct})` : ''
          }`,
          route: '/history',
        });
      });
    }
    if (notifPrefs.systemNotices && backendOnline) {
      list.push({
        id: 'sys-online',
        variant: 'info',
        title: t.backendOnline,
        subtitle: modelInfo?.num_classes
          ? `${modelInfo.model_name} • ${modelInfo.num_classes} Classes`
          : t.dashStatSystemSub,
        route: '/settings',
      });
    }
    return list;
  }, [
    notifPrefs,
    recentHistoryForNotifs,
    backendOnline,
    modelInfo,
    selectedLang,
    t.navNotifHealthyScan,
    t.navNotifDiseaseAlert,
    t.backendOnline,
    t.dashStatSystemSub,
  ]);

  const isAuthenticated = Boolean(token && currentUser);
  const isAuthRoute = currentRoute === '/login' || currentRoute === '/register';
  const useSaasShell = isAuthenticated && WORKSPACE_ROUTES.includes(currentRoute);

  const HOME_FEATURED_CROPS = [
    { crop: 'Tomato', photo: '/images/crop-tomato.jpg' },
    { crop: 'Potato', photo: '/images/crop-potato.jpg' },
    { crop: 'Corn', photo: '/images/crop-corn.jpg' },
    { crop: 'Grape', photo: '/images/crop-grape.jpg' },
    { crop: 'Pepper,_bell', photo: '/images/crop-pepper.jpg' },
    { crop: 'Apple', photo: '/images/crop-apple.jpg' },
  ];

  const HOME_GALLERY_ITEMS = [
    { src: '/images/gallery-hands-seedling.jpg', capKey: 'homeGalCap1' },
    { src: '/images/gallery-leaf-inspection.jpg', capKey: 'homeGalCap2' },
    { src: '/images/gallery-vegetable-rows.jpg', capKey: 'homeGalCap3' },
    { src: '/images/gallery-precision-ag.jpg', capKey: 'homeGalCap4' },
    { src: '/images/field-landscape.jpg', capKey: 'homeGalCap5' },
    { src: '/images/gallery-harvest-crate.jpg', capKey: 'homeGalCap6' },
  ];

  const renderHomeOverview = () => (
    <PageTransition className="home-fullbleed-page">
      {/* Section 1: Hero Banner (CSS background-image, no oversized img element) */}
      <section
        className="home-hero-band"
        style={{ '--hero-bg-url': "url('/images/hero-farm.jpg')" }}
      >
        <div className="home-hero-inner">
          <div className="home-hero-copy">
            <span className="home-hero-smart-pill">
              <Leaf size={14} />
              <span>{t.homeSmartAgBadge}</span>
            </span>
            <h1 className="home-hero-title">
              {t.homeHeroTitlePrefix}
              <span className="home-hero-lime-text">
                {t.homeHeroTitleHighlight}
              </span>
            </h1>
            <p className="home-hero-subtitle">{t.overviewSubtitle}</p>
            <div className="home-hero-actions">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="btn-hero-lime"
                onClick={() =>
                  navigateTo(isAuthenticated ? '/dashboard' : '/register')
                }
              >
                <span>
                  {isAuthenticated ? t.navDashboard : t.homeGetStartedBtn}
                </span>
                <ArrowRight size={17} />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="btn-hero-outline"
                onClick={() => scrollToHomeSection('home-features')}
              >
                <PlayCircle size={17} className="hero-outline-icon" />
                <span>{t.homeExploreFeaturesBtn}</span>
              </motion.button>
            </div>
          </div>

          <aside className="home-hero-side" aria-label={t.homeAiScanVisualLabel}>
            <div className="hero-scanner-frame hero-scanner-float">
              <img
                src="/images/leaf-diseased-scan.jpg"
                alt="Close-up diseased tomato leaf under AI inspection"
                className="hero-scanner-photo"
              />
              <div className="hero-scanner-brackets" aria-hidden="true" />
              <div className="hero-scanner-beam" aria-hidden="true" />
              <span className="hero-scanner-tag">
                <ScanLine size={13} /> {t.homeHeroDetectedTag} &bull;{' '}
                {modelInfo?.num_classes || 38} Classes
              </span>
            </div>
          </aside>
        </div>
      </section>

      {/* Section 2: Four Translucent Glass Feature Cards (clean spacing below hero) */}
      <section
        id="home-features"
        className="agri-section-band"
        style={{ '--section-bg-url': "url('/images/gallery-leaf-inspection.jpg')" }}
      >
        <div className="app-container">
          <ScrollRevealSection className="home-section-block">
            <div className="home-features-grid">
              <motion.button
                type="button"
                whileHover={{ y: -4 }}
                className="home-feature-card"
                onClick={() => handleStartCropScan('Tomato', 'single')}
              >
                <div className="hf-thumb-wrap">
                  <img
                    src="/images/gallery-leaf-inspection.jpg"
                    alt={t.homeFeat1Title}
                    loading="lazy"
                  />
                </div>
                <div className="hf-card-body">
                  <div className="hf-icon-box">
                    <Microscope size={20} />
                  </div>
                  <h3>{t.homeFeat1Title}</h3>
                  <p>{t.homeFeat1Desc}</p>
                </div>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -4 }}
                className="home-feature-card"
                onClick={() => navigateTo('/advisory')}
              >
                <div className="hf-thumb-wrap">
                  <img
                    src="/images/gallery-harvest-crate.jpg"
                    alt={t.homeFeat3Title}
                    loading="lazy"
                  />
                </div>
                <div className="hf-card-body">
                  <div className="hf-icon-box">
                    <BookOpen size={20} />
                  </div>
                  <h3>{t.homeFeat3Title}</h3>
                  <p>{t.homeFeat3Desc}</p>
                </div>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -4 }}
                className="home-feature-card"
                onClick={() => navigateTo('/voice-assistant')}
              >
                <div className="hf-thumb-wrap">
                  <img
                    src="/images/gallery-vegetable-rows.jpg"
                    alt={t.homeFeat4Title}
                    loading="lazy"
                  />
                </div>
                <div className="hf-card-body">
                  <div className="hf-icon-box">
                    <Mic size={20} />
                  </div>
                  <h3>{t.homeFeat4Title}</h3>
                  <p>{t.homeFeat4Desc}</p>
                </div>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -4 }}
                className="home-feature-card"
                onClick={() => handleStartCropScan('Tomato', 'compare')}
              >
                <div className="hf-thumb-wrap">
                  <img
                    src="/images/leaf-diseased-scan.jpg"
                    alt={t.homeFeat2Title}
                    loading="lazy"
                  />
                </div>
                <div className="hf-card-body">
                  <div className="hf-icon-box">
                    <Layers size={20} />
                  </div>
                  <h3>{t.homeFeat2Title}</h3>
                  <p>{t.homeFeat2Desc}</p>
                </div>
              </motion.button>
            </div>
          </ScrollRevealSection>
        </div>
      </section>

      {/* Section 3: How PlantAI Works Workflow Band */}
      <section
        id="home-about"
        className="agri-section-band"
        style={{ '--section-bg-url': "url('/images/gallery-precision-ag.jpg')" }}
      >
        <div className="app-container">
          <ScrollRevealSection className="home-how-glass-panel">
            <div className="home-how-panel-head">
              <span className="home-how-leaf-badge" aria-hidden="true">
                <Leaf size={22} />
              </span>
              <div className="home-how-head-copy">
                <h2>{t.homeHowTitle}</h2>
                <p>{t.homeHowSub}</p>
              </div>
            </div>

            <div className="home-how-flow-row">
              <div className="home-how-pill">
                <span className="hhp-icon" aria-hidden="true">
                  <Camera size={21} />
                </span>
                <div className="hhp-copy">
                  <strong>{t.homeHowStep1Short}</strong>
                  <span>{t.homeHowStep1Sub}</span>
                </div>
              </div>

              <ArrowRight size={20} className="home-how-arrow" aria-hidden="true" />

              <div className="home-how-pill">
                <span className="hhp-icon" aria-hidden="true">
                  <Cpu size={21} />
                </span>
                <div className="hhp-copy">
                  <strong>{t.homeHowStep2Short}</strong>
                  <span>{t.homeHowStep2Sub}</span>
                </div>
              </div>

              <ArrowRight size={20} className="home-how-arrow" aria-hidden="true" />

              <div className="home-how-pill">
                <span className="hhp-icon" aria-hidden="true">
                  <Sprout size={21} />
                </span>
                <div className="hhp-copy">
                  <strong>{t.homeHowStep3Short}</strong>
                  <span>{t.homeHowStep3Sub}</span>
                </div>
              </div>

              <ArrowRight size={20} className="home-how-arrow" aria-hidden="true" />

              <div className="home-how-pill">
                <span className="hhp-icon" aria-hidden="true">
                  <BarChart3 size={21} />
                </span>
                <div className="hhp-copy">
                  <strong>{t.homeHowStep4Short}</strong>
                  <span>{t.homeHowStep4Sub}</span>
                </div>
              </div>
            </div>
          </ScrollRevealSection>
        </div>
      </section>

      {/* Approved 7 Components + Greenhouse Scouting & Farmer Benefits */}
      <section
        className="agri-section-band"
        style={{ '--section-bg-url': "url('/images/agronomist-greenhouse.jpg')" }}
      >
      <div className="app-container">
      <ScrollRevealSection className="home-section-block">
        <div className="components-bar" aria-label={t.homeFeaturesTitle}>
          <span className="component-pill">{t.pillComp1}</span>
          <span className="component-pill">{t.pillComp2}</span>
          <span className="component-pill">{t.pillComp3}</span>
          <span className="component-pill">{t.pillComp4}</span>
          <span className="component-pill">{t.pillComp5}</span>
          <span className="component-pill">{t.pillComp6}</span>
          <span className="component-pill">{t.pillComp7}</span>
        </div>

        {/* Farmers Benefits + Real Greenhouse Agricultural Scouting Split */}
        <div className="home-benefits-split">
          <div className="home-scouting-photo-card">
            <img
              src="/images/agronomist-greenhouse.jpg"
              alt="Healthy green crops inside modern cultivation greenhouse"
            />
            <div className="home-scouting-overlay" aria-hidden="true" />
            <div className="home-scouting-caption">
              <h3>{t.homeScoutingBannerTitle}</h3>
              <p>{t.homeScoutingBannerDesc}</p>
            </div>
          </div>

          <div className="home-benefits-stack">
            <div className="home-benefit-card">
              <h3>
                <ShieldCheck size={16} /> {t.homeBen1Title}
              </h3>
              <p>{t.homeBen1Desc}</p>
            </div>
            <div className="home-benefit-card">
              <h3>
                <ShieldCheck size={16} /> {t.homeBen2Title}
              </h3>
              <p>{t.homeBen2Desc}</p>
            </div>
            <div className="home-benefit-card">
              <h3>
                <ShieldCheck size={16} /> {t.homeBen3Title}
              </h3>
              <p>{t.homeBen3Desc}</p>
            </div>
          </div>
        </div>
      </ScrollRevealSection>
      </div>
      </section>

      {/* Supported 14 Crops Section with Visual Crop Cards */}
      <section
        className="agri-section-band"
        style={{ '--section-bg-url': "url('/images/gallery-vegetable-rows.jpg')" }}
      >
      <div className="app-container">
      <ScrollRevealSection id="home-crops" className="home-section-block">
        <div className="agri-band-head">
          <h2 className="home-section-heading">{t.homeCropsTitle}</h2>
          <p className="home-section-sub">{t.homeCropsSub}</p>
        </div>

        <div className="home-crop-photo-grid">
          {HOME_FEATURED_CROPS.map((item) => {
            const count = (CROP_DISEASES_MAP[item.crop] || []).length;
            return (
              <motion.button
                key={item.crop}
                type="button"
                whileHover={{ y: -3 }}
                className="home-crop-photo-card"
                onClick={() => handleOpenCropAdvisory(item.crop)}
              >
                <img src={item.photo} alt={localizeCropName(item.crop, selectedLang)} />
                <div className="hcp-meta">
                  <strong>{localizeCropName(item.crop, selectedLang)}</strong>
                  <span>
                    {count} {t.myCropsMonitoredConditions}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="home-crops-grid">
          {CROP_OPTIONS.map((crop) => (
            <button
              key={crop.value}
              type="button"
              className="home-crop-pill"
              onClick={() => handleOpenCropAdvisory(crop.value)}
            >
              <Sprout size={14} />
              <span>{isKn ? crop.labelKn : crop.labelEn}</span>
            </button>
          ))}
        </div>
      </ScrollRevealSection>
      </div>
      </section>

      <section
        className="agri-section-band"
        style={{ '--section-bg-url': "url('/images/leaf-macro.jpg')" }}
      >
      <div className="app-container home-body-container">
      {/* Agricultural Photography Gallery */}
      <ScrollRevealSection id="home-gallery" className="home-section-block">
        <div className="agri-band-head">
          <h2 className="home-section-heading">{t.homeGalleryTitle}</h2>
          <p className="home-section-sub">{t.homeGallerySub}</p>
        </div>

        <div className="home-agri-gallery-grid">
          {HOME_GALLERY_ITEMS.map((item) => (
            <motion.figure
              key={item.src}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.22 }}
              className="home-gallery-card"
            >
              <img src={item.src} alt={t[item.capKey]} loading="lazy" />
              <figcaption className="home-gallery-caption">
                <span>{t[item.capKey]}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </ScrollRevealSection>
      </div>
      </section>
    </PageTransition>
  );

  const renderPageContent = () => {
    switch (currentRoute) {
      case '/dashboard':
        return (
          <FarmerDashboard
            currentUser={currentUser}
            token={token}
            language={selectedLang}
            backendOnline={backendOnline}
            healthStatus={healthStatus}
            modelInfo={modelInfo}
            notifications={notifications}
            onNavigate={navigateTo}
          />
        );
      case '/live-diagnosis':
        return (
          <LiveDiagnosis
            key={currentUser?.id ? `live-${currentUser.id}` : 'live-guest'}
            globalLang={selectedLang}
            onNavigate={navigateTo}
            currentUser={currentUser}
            token={token}
            initialCropHint={diagnosisCropHint}
            initialMode={diagnosisInitialMode}
            onBackdropChange={setLiveDiagBg}
          />
        );
      case '/history':
        return (
          <DiagnosisHistory
            key={currentUser?.id ? `history-${currentUser.id}` : 'history-guest'}
            token={token}
            currentUser={currentUser}
            language={selectedLang}
            onNavigate={navigateTo}
            onNotify={addToast}
          />
        );
      case '/crops':
        return (
          <MyCropsPage
            token={token}
            language={selectedLang}
            onStartCropScan={handleStartCropScan}
            onOpenCropAdvisory={handleOpenCropAdvisory}
          />
        );
      case '/advisory':
        return (
          <AdvisoryPage
            language={selectedLang}
            token={token}
            onNavigate={navigateTo}
            initialSelection={advisorySelection}
          />
        );
      case '/voice-assistant':
        return (
          <VoiceAssistantPage
            language={selectedLang}
            onLangChange={handleLangChange}
            token={token}
            onStartCropScan={handleStartCropScan}
            onNavigate={navigateTo}
          />
        );
      case '/profile':
        return (
          <FarmerProfile
            key={currentUser?.id ? `profile-${currentUser.id}` : 'profile-guest'}
            user={currentUser}
            onLogout={handleLogout}
            onNavigate={navigateTo}
            language={selectedLang}
          />
        );
      case '/settings':
        return (
          <SettingsPage
            language={selectedLang}
            onLangChange={handleLangChange}
            theme={themePref}
            resolvedTheme={resolvedTheme}
            onThemeChange={handleToggleTheme}
            reducedMotion={reducedMotion}
            onToggleReducedMotion={handleToggleReducedMotion}
            notifPrefs={notifPrefs}
            onUpdateNotifPrefs={handleUpdateNotifPrefs}
            currentUser={currentUser}
            backendOnline={backendOnline}
            healthStatus={healthStatus}
            modelInfo={modelInfo}
            onNavigate={navigateTo}
            onClearLocalPrefs={handleClearLocalPrefs}
            onLogout={handleLogout}
          />
        );
      case '/login':
        return (
          <Login
            onLoginSuccess={handleLogin}
            onNavigate={navigateTo}
            language={selectedLang}
            onLangChange={handleLangChange}
            authNotice={authNotice}
          />
        );
      case '/register':
        return (
          <Register
            onRegisterSuccess={() => navigateTo('/login', true)}
            onNavigate={navigateTo}
            language={selectedLang}
            onLangChange={handleLangChange}
          />
        );
      case '/phase-2-results':
        return <Phase2Dashboard />;
      default:
        return renderHomeOverview();
    }
  };

  const suspenseFallback = (
    <div className="route-suspense-fallback">
      <SkeletonBlock rows={4} height={72} />
    </div>
  );

  const activePageBg =
    currentRoute === '/live-diagnosis'
      ? liveDiagBg
      : PAGE_BACKGROUNDS[currentRoute] || '/images/field-landscape.jpg';

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {useSaasShell ? (
        <div className="saas-workspace">
          <Sidebar
            currentRoute={currentRoute}
            onNavigate={navigateTo}
            currentUser={currentUser}
            onLogout={handleLogout}
            language={selectedLang}
            isOpenMobile={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          />

          <div
            className="saas-main-column agri-backdrop-shell"
            style={{ '--page-bg-url': `url('${activePageBg}')` }}
          >
            <WorkspaceTopbar
              currentUser={currentUser}
              language={selectedLang}
              onLangChange={handleLangChange}
              theme={resolvedTheme}
              onToggleTheme={() => handleToggleTheme()}
              notifications={notifications}
              onOpenMobileMenu={() => setMobileSidebarOpen(true)}
              onToggleDesktopCollapse={() => setSidebarCollapsed((c) => !c)}
              onNavigate={navigateTo}
              onOpenAdvisoryItem={handleOpenCropAdvisory}
              onLogout={handleLogout}
            />

            <main className="saas-content-area" key={currentRoute}>
              <ErrorBoundary language={selectedLang} onReset={() => navigateTo('/dashboard')}>
                <Suspense fallback={suspenseFallback}>
                  {renderPageContent()}
                </Suspense>
              </ErrorBoundary>
              <footer className="footer">
                <p>{t.footerText}</p>
              </footer>
            </main>
          </div>
        </div>
      ) : isAuthRoute ? (
        <div className="auth-standalone-shell" key={currentRoute}>
          <ErrorBoundary language={selectedLang} onReset={() => navigateTo('/')}>
            <Suspense fallback={suspenseFallback}>
              {renderPageContent()}
            </Suspense>
          </ErrorBoundary>
        </div>
      ) : (
        <div className="app-shell">
          <header className="public-navbar-wrap">
            <nav className="public-navbar" aria-label="Main navigation">
              <button
                type="button"
                className="brand-mark"
                onClick={() => navigateTo('/')}
                aria-label={t.navBrand}
              >
                <PlantAILogo
                  variant="horizontal"
                  size="sm"
                  tone="on-dark"
                  showBadge={false}
                />
              </button>

              <div className="nav-links">
                <button
                  type="button"
                  className={`nav-link ${currentRoute === '/' ? 'active' : ''}`}
                  onClick={() => navigateTo('/')}
                >
                  {t.navOverview}
                </button>

                <button
                  type="button"
                  className="nav-link"
                  onClick={() => scrollToHomeSection('home-features')}
                >
                  {t.navFeatures}
                </button>

                <button
                  type="button"
                  className="nav-link"
                  onClick={() => scrollToHomeSection('home-about')}
                >
                  {t.navAbout}
                </button>

                <button
                  type="button"
                  className="nav-link"
                  onClick={() => scrollToHomeSection('home-crops')}
                >
                  {t.navCrops}
                </button>

                <button
                  type="button"
                  className={`nav-link ${currentRoute === '/advisory' ? 'active' : ''}`}
                  onClick={() => navigateTo('/advisory')}
                >
                  {t.navAdvisory}
                </button>

                <button
                  type="button"
                  className="public-theme-btn"
                  onClick={() => handleToggleTheme()}
                  title={resolvedTheme === 'dark' ? t.themeLight : t.themeDark}
                  aria-label={resolvedTheme === 'dark' ? t.themeLight : t.themeDark}
                >
                  {resolvedTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                </button>

                <div
                  className="nav-lang-group"
                  role="group"
                  aria-label={t.selectLanguage}
                >
                  <button
                    type="button"
                    className={`nav-lang-btn ${selectedLang === 'en' ? 'active' : ''}`}
                    onClick={() => handleLangChange('en')}
                  >
                    {t.langEnglish}
                  </button>
                  <button
                    type="button"
                    className={`nav-lang-btn ${selectedLang === 'kn' ? 'active' : ''}`}
                    onClick={() => handleLangChange('kn')}
                  >
                    {t.langKannada}
                  </button>
                </div>

                {isAuthenticated ? (
                  <div className="nav-user-group">
                    <button
                      type="button"
                      className="nav-user-btn"
                      onClick={() => navigateTo('/dashboard')}
                    >
                      <LayoutDashboard size={15} />
                      <span>{t.navDashboard}</span>
                    </button>
                    <button
                      type="button"
                      className="nav-logout-btn"
                      onClick={handleLogout}
                    >
                      {t.navLogout}
                    </button>
                  </div>
                ) : (
                  <div className="nav-auth-group">
                    <button
                      type="button"
                      className="nav-auth-btn"
                      onClick={() => navigateTo('/login')}
                    >
                      {t.navLogin}
                    </button>
                    <button
                      type="button"
                      className="nav-auth-btn nav-register-btn"
                      onClick={() => navigateTo('/register')}
                    >
                      {t.navRegister}
                    </button>
                  </div>
                )}
              </div>
            </nav>
          </header>

          {currentRoute === '/' ? (
            <main key={currentRoute} className="public-main-home">
              <ErrorBoundary language={selectedLang} onReset={() => navigateTo('/')}>
                <Suspense fallback={suspenseFallback}>
                  {renderPageContent()}
                </Suspense>
              </ErrorBoundary>
            </main>
          ) : (
            <main
              key={currentRoute}
              className={`agri-backdrop-shell hero-scrim ${currentRoute === '/advisory' ? 'public-advisory-shell' : ''}`}
              style={{ '--page-bg-url': `url('${activePageBg}')` }}
            >
              <div className="public-main-contained">
                <ErrorBoundary language={selectedLang} onReset={() => navigateTo('/')}>
                  <Suspense fallback={suspenseFallback}>
                    {renderPageContent()}
                  </Suspense>
                </ErrorBoundary>
              </div>
            </main>
          )}
        </div>
      )}
    </MotionConfig>
  );
}
