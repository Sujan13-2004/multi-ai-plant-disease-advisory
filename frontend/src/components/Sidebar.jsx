import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Microscope,
  History,
  Sprout,
  BookOpen,
  Mic,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import PlantAILogo from './PlantAILogo';
import { translations } from '../i18n/translations';
import './Sidebar.css';

export default function Sidebar({
  currentRoute,
  onNavigate,
  currentUser,
  onLogout,
  language = 'en',
  isOpenMobile = false,
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
}) {
  const t = translations[language] || translations.en;

  // Exact Section 2 navigation order matching the reference design
  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: t.navDashboard },
    { path: '/live-diagnosis', icon: Microscope, label: t.navLiveDiagnosis },
    { path: '/history', icon: History, label: t.navHistory },
    { path: '/crops', icon: Sprout, label: t.navMyCrops },
    { path: '/voice-assistant', icon: Mic, label: t.navVoiceAssistant },
    { path: '/advisory', icon: BookOpen, label: t.navAdvisory },
    { path: '/profile', icon: User, label: t.navFarmerProfile },
    { path: '/settings', icon: Settings, label: t.navSettings },
  ];

  const handleNavClick = (path) => {
    onNavigate(path);
    if (onCloseMobile) onCloseMobile();
  };

  const initials = (currentUser?.full_name || 'F')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <>
      <AnimatePresence>
        {isOpenMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="sidebar-backdrop"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <aside
        className={`plant-sidebar ${isOpenMobile ? 'sidebar-open' : ''} ${
          isCollapsed ? 'sidebar-collapsed' : ''
        }`}
        aria-label="Primary Sidebar Navigation"
      >
        <div className="sidebar-brand-header">
          <button
            type="button"
            className="sidebar-brand-btn"
            onClick={() => handleNavClick('/')}
            title={t.navOverview}
            aria-label={t.navBrand}
          >
            <PlantAILogo
              variant={isCollapsed ? 'icon' : 'horizontal'}
              size="sm"
              tone="on-dark"
              showBadge={false}
            />
          </button>

          {onToggleCollapse && (
            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={onToggleCollapse}
              title={isCollapsed ? t.navExpandSidebar : t.navCollapseSidebar}
              aria-label={isCollapsed ? t.navExpandSidebar : t.navCollapseSidebar}
            >
              {isCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
          )}

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-nav-section">
          <nav className="sidebar-nav-list">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = currentRoute === item.path;

              return (
                <motion.button
                  key={item.path}
                  type="button"
                  whileHover={isCollapsed ? undefined : { x: 2 }}
                  whileTap={{ scale: 0.985 }}
                  className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.label}
                  title={isCollapsed ? item.label : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebarActivePill"
                      className="sidebar-active-bg"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="sidebar-nav-icon" aria-hidden="true">
                    <IconComponent size={18} strokeWidth={isActive ? 2.3 : 1.9} />
                  </span>
                  {!isCollapsed && (
                    <span className="sidebar-nav-label">{item.label}</span>
                  )}
                </motion.button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          {currentUser && !isCollapsed && (
            <button
              type="button"
              className="sidebar-user-card"
              onClick={() => handleNavClick('/profile')}
              title={`${currentUser.full_name} (${currentUser.email})`}
            >
              <span className="sidebar-avatar">{initials}</span>
              <span className="sidebar-user-meta">
                <strong className="sidebar-user-name">{currentUser.full_name}</strong>
                <span className="sidebar-user-email">{currentUser.email}</span>
              </span>
            </button>
          )}

          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={() => {
              if (onCloseMobile) onCloseMobile();
              onLogout();
            }}
            title={isCollapsed ? t.navLogout : undefined}
            aria-label={t.navLogout}
          >
            <LogOut size={17} />
            {!isCollapsed && <span>{t.navLogout}</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
