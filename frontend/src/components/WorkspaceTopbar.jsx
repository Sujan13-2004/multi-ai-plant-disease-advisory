import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  User,
  Settings,
  LayoutDashboard,
  Home,
  LogOut,
  Sprout,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  translations,
  PLANTVILLAGE_CATALOG,
  localizeCropName,
  localizeDiseaseName,
} from '../i18n/translations';
import './WorkspaceTopbar.css';

export default function WorkspaceTopbar({
  currentUser,
  language = 'en',
  onLangChange,
  theme = 'light',
  onToggleTheme,
  notifications = [],
  onOpenMobileMenu,
  onToggleDesktopCollapse,
  onNavigate,
  onOpenAdvisoryItem,
  onLogout,
}) {
  const t = translations[language] || translations.en;
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutside = (ev) => {
      if (searchRef.current && !searchRef.current.contains(ev.target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(ev.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(ev.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navPages = [
    { path: '/dashboard', label: t.navDashboard },
    { path: '/live-diagnosis', label: t.navLiveDiagnosis },
    { path: '/history', label: t.navHistory },
    { path: '/crops', label: t.navMyCrops },
    { path: '/voice-assistant', label: t.navVoiceAssistant },
    { path: '/advisory', label: t.navAdvisory },
    { path: '/profile', label: t.navFarmerProfile },
    { path: '/settings', label: t.navSettings },
  ];

  const q = searchQuery.trim().toLowerCase();
  const matchedPages = q
    ? navPages.filter((p) => p.label.toLowerCase().includes(q))
    : [];
  const matchedClasses = q
    ? PLANTVILLAGE_CATALOG.filter((item) => {
        const cEn = item.crop.toLowerCase();
        const cKn = localizeCropName(item.crop, 'kn').toLowerCase();
        const dEn = item.diseaseKey.replace(/_/g, ' ').toLowerCase();
        const dKn = localizeDiseaseName(item.diseaseKey, 'kn', item.id).toLowerCase();
        return (
          cEn.includes(q) ||
          cKn.includes(q) ||
          dEn.includes(q) ||
          dKn.includes(q)
        );
      }).slice(0, 6)
    : [];

  const initials = (currentUser?.full_name || 'F')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleHamburger = () => {
    if (window.innerWidth <= 960) {
      if (onOpenMobileMenu) onOpenMobileMenu();
    } else if (onToggleDesktopCollapse) {
      onToggleDesktopCollapse();
    } else if (onOpenMobileMenu) {
      onOpenMobileMenu();
    }
  };

  return (
    <header className="saas-topbar">
      <div className="saas-topbar-left">
        <button
          type="button"
          className="topbar-hamburger-btn"
          onClick={handleHamburger}
          aria-label={t.navMenuToggle}
          title={t.navMenuToggle}
        >
          <Menu size={19} />
        </button>

        {/* Global Quick Search */}
        <div className="topbar-search-wrap" ref={searchRef}>
          <div className="topbar-search-input-box">
            <Search size={15} className="topbar-search-icon" aria-hidden="true" />
            <input
              type="search"
              id="global-workspace-search"
              name="globalSearch"
              className="topbar-search-input"
              placeholder={t.navSearchPlaceholder}
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              aria-label={t.navSearchPlaceholder}
            />
            {searchQuery && (
              <button
                type="button"
                className="topbar-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <AnimatePresence>
            {searchOpen && q.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.15 }}
                className="topbar-dropdown search-results-dropdown"
                role="listbox"
              >
                {matchedPages.map((pg) => (
                  <button
                    key={pg.path}
                    type="button"
                    className="search-result-row"
                    onClick={() => {
                      onNavigate(pg.path);
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                  >
                    <LayoutDashboard size={15} />
                    <span>{pg.label}</span>
                    <span className="result-kind-tag">Page</span>
                  </button>
                ))}

                {matchedClasses.map((cls) => (
                  <button
                    key={cls.id}
                    type="button"
                    className="search-result-row"
                    onClick={() => {
                      if (onOpenAdvisoryItem) {
                        onOpenAdvisoryItem(cls.crop, cls.diseaseKey);
                      } else {
                        onNavigate('/advisory');
                      }
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                  >
                    <BookOpen size={15} />
                    <span>
                      {localizeCropName(cls.crop, language)} —{' '}
                      {localizeDiseaseName(cls.diseaseKey, language, cls.id)}
                    </span>
                    <span className="result-kind-tag">Advisory</span>
                  </button>
                ))}

                {matchedPages.length === 0 && matchedClasses.length === 0 && (
                  <div className="dropdown-empty-msg">
                    <Sprout size={16} />
                    <span>{t.navSearchEmpty}</span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="saas-topbar-right">
        {/* EN / KN Language Switcher */}
        <div className="nav-lang-group" role="group" aria-label={t.selectLanguage}>
          <button
            type="button"
            className={`nav-lang-btn ${language === 'en' ? 'active' : ''}`}
            onClick={() => onLangChange('en')}
          >
            {t.langEnglish}
          </button>
          <button
            type="button"
            className={`nav-lang-btn ${language === 'kn' ? 'active' : ''}`}
            onClick={() => onLangChange('kn')}
          >
            {t.langKannada}
          </button>
        </div>

        {/* Light / Dark Toggle */}
        <button
          type="button"
          className="topbar-icon-btn"
          onClick={onToggleTheme}
          title={theme === 'dark' ? t.themeLight : t.themeDark}
          aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifications */}
        <div className="topbar-dropdown-anchor" ref={notifRef}>
          <button
            type="button"
            className="topbar-icon-btn"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label={t.navNotifications}
            aria-expanded={notifOpen}
          >
            <Bell size={17} />
            {notifications.length > 0 && (
              <span className="notif-count-badge">{notifications.length}</span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="topbar-dropdown notif-dropdown"
              >
                <div className="dropdown-header-row">
                  <strong>{t.navNotifications}</strong>
                  <span className="notif-header-pill">{notifications.length}</span>
                </div>
                {notifications.length === 0 ? (
                  <p className="dropdown-empty-msg">{t.navNotifEmpty}</p>
                ) : (
                  <div className="notif-items-list">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        className={`notif-item-row notif-${n.variant || 'info'}`}
                        onClick={() => {
                          onNavigate(n.route || '/history');
                          setNotifOpen(false);
                        }}
                      >
                        <span className="notif-row-icon">
                          {n.variant === 'alert' ? (
                            <AlertTriangle size={15} />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}
                        </span>
                        <span className="notif-row-copy">
                          <strong>{n.title}</strong>
                          <span>{n.subtitle}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Farmer Profile Dropdown */}
        <div className="topbar-dropdown-anchor" ref={profileRef}>
          <button
            type="button"
            className="topbar-profile-trigger"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
          >
            <span className="topbar-avatar-mini">{initials}</span>
            <span className="topbar-user-meta">
              <strong className="topbar-user-name">
                {currentUser?.full_name || 'Farmer'}
              </strong>
              <span className="topbar-user-role">PlantAI Farmer</span>
            </span>
            <ChevronDown size={15} />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="topbar-dropdown profile-dropdown"
              >
                <div className="profile-dropdown-head">
                  <strong>{currentUser?.full_name}</strong>
                  <span>{currentUser?.email}</span>
                </div>
                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() => {
                    onNavigate('/profile');
                    setProfileOpen(false);
                  }}
                >
                  <User size={15} />
                  <span>{t.navFarmerProfile}</span>
                </button>
                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() => {
                    onNavigate('/settings');
                    setProfileOpen(false);
                  }}
                >
                  <Settings size={15} />
                  <span>{t.navSettings}</span>
                </button>
                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() => {
                    onNavigate('/');
                    setProfileOpen(false);
                  }}
                >
                  <Home size={15} />
                  <span>{t.navOverview}</span>
                </button>
                <div className="profile-menu-divider" />
                <button
                  type="button"
                  className="profile-menu-item danger"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                >
                  <LogOut size={15} />
                  <span>{t.navLogout}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
