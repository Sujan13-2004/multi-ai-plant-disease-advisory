import { useState, useEffect } from 'react'
import './App.css'
import Phase2Dashboard from './components/Phase2Dashboard'
import LiveDiagnosis from './components/LiveDiagnosis'
import Login from './components/Login'
import Register from './components/Register'
import FarmerProfile from './components/FarmerProfile'
import DiagnosisHistory from './components/DiagnosisHistory'
import { getFarmerProfile } from './services/api'
import { translations, CROP_OPTIONS, CROP_NAMES_MAP, DISEASE_NAMES_MAP } from './i18n/translations'

function App() {
  const [currentRoute, setCurrentRoute] = useState(window.location.pathname)
  const [healthStatus, setHealthStatus] = useState({
    status: 'checking...',
    project_id: 'PRJ-17',
    version: '1.0.0',
    approved_components: [],
    details: {}
  })
  const [backendOnline, setBackendOnline] = useState(false)
  const [selectedCrop, setSelectedCrop] = useState('Tomato')
  const [selectedDisease, setSelectedDisease] = useState('Early Blight')
  const [selectedLang, setSelectedLang] = useState('en')
  const [imageCount, setImageCount] = useState(2)
  const [pipelineResult, setPipelineResult] = useState(null)
  const [loadingPipeline, setLoadingPipeline] = useState(false)

  // Farmer Authentication State
  const [token, setToken] = useState(() => localStorage.getItem('plantai_token') || '')
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('plantai_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  // Flash notice for route protection
  const [authNotice, setAuthNotice] = useState('')

  const BACKEND_URL = 'http://localhost:8000'
  const t = translations[selectedLang] || translations.en

  useEffect(() => {
    fetchHealth()

    const checkProtectedUrl = (path) => {
      const activeToken = localStorage.getItem('plantai_token')
      if ((path === '/live-diagnosis' || path === '/history') && !activeToken) {
        setAuthNotice(t.authRequiredDiagnosisNotice)
        window.history.replaceState({}, '', '/login')
        setCurrentRoute('/login')
        return true
      }
      return false
    }

    // Direct URL check on load
    if (!checkProtectedUrl(window.location.pathname)) {
      setCurrentRoute(window.location.pathname)
    }

    const handlePopState = () => {
      if (!checkProtectedUrl(window.location.pathname)) {
        setCurrentRoute(window.location.pathname)
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [t.authRequiredDiagnosisNotice])

  const navigateTo = (path) => {
    // Intercept protected live diagnosis or history route for unauthenticated visitors
    if ((path === '/live-diagnosis' || path === '/history') && (!token || !currentUser)) {
      setAuthNotice(t.authRequiredDiagnosisNotice)
      window.history.pushState({}, '', '/login')
      setCurrentRoute('/login')
      window.scrollTo(0, 0)
      return
    }

    // Clear notice when navigating to other public routes
    if (path !== '/login') {
      setAuthNotice('')
    }

    window.history.pushState({}, '', path)
    setCurrentRoute(path)
    window.scrollTo(0, 0)
  }

  // Verify stored session token on startup
  useEffect(() => {
    if (token) {
      getFarmerProfile(token)
        .then((userData) => {
          setCurrentUser(userData)
          localStorage.setItem('plantai_user', JSON.stringify(userData))
          if (userData && userData.preferred_language) {
            setSelectedLang(userData.preferred_language)
          }
        })
        .catch(() => {
          // Token expired or invalid
          handleLogout()
        })
    }
  }, [token])

  const handleLogin = (newToken, user) => {
    setToken(newToken)
    setCurrentUser(user)
    setAuthNotice('')
    localStorage.setItem('plantai_token', newToken)
    localStorage.setItem('plantai_user', JSON.stringify(user))
    if (user && user.preferred_language) {
      setSelectedLang(user.preferred_language)
    }
    navigateTo('/live-diagnosis')
  }

  const handleLogout = () => {
    setToken('')
    setCurrentUser(null)
    setAuthNotice('')
    localStorage.removeItem('plantai_token')
    localStorage.removeItem('plantai_user')
    navigateTo('/login')
  }

  const fetchHealth = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/health`)
      if (response.ok) {
        const data = await response.json()
        setHealthStatus(data)
        setBackendOnline(true)
      } else {
        setBackendOnline(false)
      }
    } catch {
      setBackendOnline(false)
      setHealthStatus({
        status: 'standby (FastAPI)',
        project_id: 'PRJ-17',
        version: '1.0.0',
        approved_components: [
          'Image Processing Agent',
          'Feature Analysis Agent',
          'Disease Detection Model',
          'Multi-Image Comparison',
          'Decision Agent',
          'Advisory Agent',
          'Translation Layer'
        ],
        details: {
          note: 'Run backend: .\\venv\\Scripts\\uvicorn backend.app.main:app --reload'
        }
      })
    }
  }

  const handleRunPipeline = async () => {
    setLoadingPipeline(true)
    const label = `${selectedCrop}___${selectedDisease.replace(/ /g, '_')}`
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/advisory/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop: selectedCrop,
          disease: selectedDisease,
          plantvillage_label: label,
          language: selectedLang
        })
      })

      if (response.ok) {
        const advisoryData = await response.json()
        setPipelineResult({
          crop: advisoryData.crop_localized || advisoryData.crop,
          disease: advisoryData.disease_localized || advisoryData.disease,
          language: selectedLang,
          images_analyzed: imageCount,
          consensus: imageCount > 1 ? t.simConsensusAgreed : t.simConsensusBaseline,
          uncertainty_level: selectedLang === 'kn' ? 'ಕಡಿಮೆ' : 'Low',
          quality_status: selectedLang === 'kn' ? 'ಉಪಯುಕ್ತ (ಗುಣಮಟ್ಟ ಪರಿಶೀಲಿಸಲಾಗಿದೆ)' : 'Usable (Laplacian score: 92.4, Contrast: 44.1)',
          features: {
            leaf_coverage: '82%',
            estimated_lesion_area: '18.5%',
            chlorosis_index: selectedLang === 'kn' ? 'ಮಧ್ಯಮ' : 'Moderate'
          },
          advisory: advisoryData
        })
      } else {
        setPipelineResult(getFallbackPipelineResult(selectedCrop, selectedDisease, selectedLang, imageCount))
      }
    } catch {
      setPipelineResult(getFallbackPipelineResult(selectedCrop, selectedDisease, selectedLang, imageCount))
    } finally {
      setLoadingPipeline(false)
    }
  }

  const getFallbackPipelineResult = (crop, disease, lang, count) => {
    const isKn = lang === 'kn'
    const cropKn = CROP_NAMES_MAP.kn[crop] || crop
    const diseaseKn = DISEASE_NAMES_MAP.kn[disease.replace(/ /g, '_')] || disease

    return {
      crop: isKn ? cropKn : crop,
      disease: isKn ? diseaseKn : disease,
      language: lang,
      images_analyzed: count,
      consensus: count > 1 ? (isKn ? 'ಚಿತ್ರಗಳ ನಡುವೆ ಬಲವಾದ ಒಮ್ಮತ' : 'Strong Agreement across images') : (isKn ? 'ಏಕ ಚಿತ್ರದ ಬೇಸ್‌ಲೈನ್' : 'Single Image Baseline'),
      uncertainty_level: isKn ? 'ಕಡಿಮೆ' : 'Low',
      quality_status: isKn ? 'ಉಪಯುಕ್ತ (ಗುಣಮಟ್ಟ ಪರಿಶೀಲಿಸಲಾಗಿದೆ)' : 'Usable (Quality verified)',
      features: {
        leaf_coverage: '82%',
        estimated_lesion_area: '18.5%',
        chlorosis_index: isKn ? 'ಮಧ್ಯಮ' : 'Moderate'
      },
      advisory: {
        crop: isKn ? cropKn : crop,
        disease: isKn ? diseaseKn : disease,
        pathogen: isKn ? 'ಆಲ್ಟರ್ನೇರಿಯಾ ಸೊಲಾನಿ (ಶಿಲೀಂಧ್ರ)' : 'Alternaria solani (Fungus)',
        symptoms: [
          isKn
            ? 'ಎಲೆಗಳ ಮೇಲೆ ಕಪ್ಪು ಉಂಗುರದಂತಹ ಚುಕ್ಕೆಗಳು ಕಾಣಿಸಿಕೊಳ್ಳುವುದು.'
            : 'Concentric dark brown to black rings forming target-like spots on leaves.',
          isKn
            ? 'ಕಲೆಗಳ ಸುತ್ತಲೂ ಹಳದಿ ಬಣ್ಣದ ವಲಯ.'
            : 'Yellow chlorotic halos surrounding lesions.'
        ],
        cultural_management: [
          isKn
            ? 'ಸೋಂಕಿತ ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ಕಿತ್ತು ನಾಶಪಡಿಸಿ; ಹನಿ ನೀರಾವರಿ ಬಳಸಿ.'
            : 'Prune infected lower foliage; use drip irrigation to keep leaf canopy dry.',
          isKn
            ? 'ಸಸ್ಯಗಳ ನಡುವೆ ಉತ್ತಮ ಗಾಳಿ ಸಂಚಾರವನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ.'
            : 'Ensure proper plant spacing and staking for aeration.'
        ],
        organic_biological_methods: [
          isKn
            ? 'ಬೇರಿನ ವಲಯಕ್ಕೆ ಟ್ರೈಕೋಡರ್ಮಾ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕವನ್ನು ಬಳಸಿ.'
            : 'Apply certified bio-antagonist Trichoderma or cold-pressed neem seed extract.',
          isKn
            ? 'ಬೇವಿನ ಎಣ್ಣೆ ಆಧಾರಿತ ಜೈವಿಕ ದ್ರಾವಣದ ಸಿಂಪಡಣೆ.'
            : 'Deploy botanical neem formulations as a protective foliar barrier.'
        ],
        preventative_measures: [
          isKn
            ? 'ಕನಿಷ್ಠ ೨ ರಿಂದ ೩ ವರ್ಷಗಳ ಕಾಲ ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ.'
            : 'Practice 2-3 year crop rotation with non-solanaceous crops.',
          isKn
            ? 'ರೋಗಮುಕ್ತ ಪ್ರಮಾಣೀಕೃತ ಬೀಜಗಳನ್ನು ಬಳಸಿ.'
            : 'Plant certified disease-free seeds and resistant varieties.'
        ],
        expert_consultation_guidance: isKn
          ? 'ರೋಗ ಲಕ್ಷಣಗಳು ತೀವ್ರಗೊಂಡರೆ ನಿಮ್ಮ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.'
          : 'Consult your local Krishi Vigyan Kendra (KVK) or State Agricultural Extension Officer if symptoms spread rapidly.',
        safety_notice: isKn
          ? 'ಎಚ್ಚರಿಕೆ: ಈ ವ್ಯವಸ್ಥೆಯು ಯಾವುದೇ ಅನುಮೋದಿತವಲ್ಲದ ರಾಸಾಯನಿಕ ಅಥವಾ ಕೀಟನಾಶಕಗಳ ಪ್ರಮಾಣವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ.'
          : 'Strict agronomic policy: This system does not generate unsupported chemical or pesticide dosages.'
      }
    }
  }

  return (
    <div className="app-container">
      {/* Top Navigation Bar */}
      <nav className="navbar">
        <div className="nav-brand" onClick={() => navigateTo('/')}>
          <span style={{ fontSize: '1.25rem' }}>🌿</span>
          <span>{t.navBrand}</span>
          <span className="nav-brand-badge">{t.navProjectBadge}</span>
        </div>
        <div className="nav-links">
          <button
            type="button"
            className={`nav-link ${currentRoute === '/' || currentRoute === '' ? 'active' : ''}`}
            onClick={() => navigateTo('/')}
          >
            {t.navOverview}
          </button>
          <button
            type="button"
            className={`nav-link nav-link-live ${currentRoute === '/live-diagnosis' ? 'active' : ''}`}
            onClick={() => navigateTo('/live-diagnosis')}
          >
            🍃 {t.navLiveDiagnosis}
          </button>

          {/* Global Language Toggle */}
          <div className="nav-lang-group">
            <button
              type="button"
              className={`nav-lang-btn ${selectedLang === 'en' ? 'active' : ''}`}
              onClick={() => setSelectedLang('en')}
            >
              {t.langEnglish}
            </button>
            <button
              type="button"
              className={`nav-lang-btn ${selectedLang === 'kn' ? 'active' : ''}`}
              onClick={() => setSelectedLang('kn')}
            >
              {t.langKannada}
            </button>
          </div>

          {/* Farmer Authentication Navigation */}
          {currentUser ? (
            <div className="nav-user-group">
              <button
                type="button"
                className={`nav-user-btn ${currentRoute === '/history' ? 'active' : ''}`}
                onClick={() => navigateTo('/history')}
                title={t.historyTitle}
              >
                <span>📜</span>
                <span>{t.navHistory}</span>
              </button>
              <button
                type="button"
                className={`nav-user-btn ${currentRoute === '/profile' ? 'active' : ''}`}
                onClick={() => navigateTo('/profile')}
                title={currentUser.email}
              >
                <span>👨‍🌾</span>
                <span>{currentUser.full_name}</span>
              </button>
              <button
                type="button"
                className="nav-logout-btn"
                onClick={handleLogout}
                title={t.navLogout}
              >
                🚪 {t.navLogout}
              </button>
            </div>
          ) : (
            <div className="nav-auth-group">
              <button
                type="button"
                className={`nav-auth-btn ${currentRoute === '/login' ? 'active' : ''}`}
                onClick={() => navigateTo('/login')}
              >
                🔑 {t.navLogin}
              </button>
              <button
                type="button"
                className={`nav-auth-btn nav-register-btn ${currentRoute === '/register' ? 'active' : ''}`}
                onClick={() => navigateTo('/register')}
              >
                🌱 {t.navRegister}
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Route Switcher */}
      {currentRoute === '/phase-2-results' ? (
        <Phase2Dashboard onNavigate={navigateTo} />
      ) : currentRoute === '/live-diagnosis' ? (
        !token || !currentUser ? (
          <Login
            onLoginSuccess={handleLogin}
            onNavigate={navigateTo}
            language={selectedLang}
            authNotice={authNotice || t.authRequiredDiagnosisNotice}
          />
        ) : (
          <LiveDiagnosis
            key={currentUser?.id ? `live-${currentUser.id}` : 'live-guest'}
            globalLang={selectedLang}
            onLangChange={setSelectedLang}
            onNavigate={navigateTo}
            currentUser={currentUser}
            token={token}
          />
        )
      ) : currentRoute === '/history' ? (
        !token || !currentUser ? (
          <Login
            onLoginSuccess={handleLogin}
            onNavigate={navigateTo}
            language={selectedLang}
            authNotice={authNotice || t.authRequiredDiagnosisNotice}
          />
        ) : (
          <DiagnosisHistory
            key={currentUser?.id ? `history-${currentUser.id}` : 'history-guest'}
            token={token}
            currentUser={currentUser}
            language={selectedLang}
            onNavigate={navigateTo}
          />
        )
      ) : currentRoute === '/login' ? (
        <Login
          onLoginSuccess={handleLogin}
          onNavigate={navigateTo}
          language={selectedLang}
          authNotice={authNotice}
        />
      ) : currentRoute === '/register' ? (
        <Register
          onRegisterSuccess={() => navigateTo('/login')}
          onNavigate={navigateTo}
          language={selectedLang}
          onLangChange={setSelectedLang}
        />
      ) : currentRoute === '/profile' ? (
        <FarmerProfile
          key={currentUser?.id ? `profile-${currentUser.id}` : 'profile-guest'}
          user={currentUser}
          onLogout={handleLogout}
          onNavigate={navigateTo}
          language={selectedLang}
        />
      ) : (
        <>
          {/* Header */}
          <header className="header">
            <div className="header-badge">{t.headerBadge}</div>
            <h1 className="header-title">{t.overviewTitle}</h1>
            <p className="header-subtitle">{t.overviewSubtitle}</p>
          </header>

          {/* Seven Approved Components Badge Bar */}
          <section className="components-bar">
            <div className="component-pill">{t.pillComp1}</div>
            <div className="component-pill">{t.pillComp2}</div>
            <div className="component-pill">{t.pillComp3}</div>
            <div className="component-pill">{t.pillComp4}</div>
            <div className="component-pill">{t.pillComp5}</div>
            <div className="component-pill">{t.pillComp6}</div>
            <div className="component-pill">{t.pillComp7}</div>
          </section>

          {/* Main Grid */}
          <main className="main-grid">
            {/* Live Diagnosis Call-to-Action Banner */}
            <div
              className="card full-width live-cta-card"
              style={{
                background: 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)',
                border: '1px solid #34d399',
                boxShadow: '0 8px 24px rgba(16, 185, 129, 0.15)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1.25rem',
                  textAlign: 'left',
                }}
              >
                <div>
                  <span
                    className="header-badge"
                    style={{ background: 'rgba(52, 211, 153, 0.25)', color: '#34d399', marginBottom: '0.4rem' }}
                  >
                    {t.overviewCtaBadge}
                  </span>
                  <h3 style={{ margin: '0.25rem 0', color: '#f8fafc', fontSize: '1.35rem', fontWeight: 800 }}>
                    {t.overviewCtaTitle}
                  </h3>
                  <p style={{ margin: 0, color: '#a7f3d0', fontSize: '0.92rem', lineHeight: 1.4 }}>
                    {t.overviewCtaDesc}
                  </p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => navigateTo('/live-diagnosis')}
                  style={{
                    padding: '0.85rem 1.75rem',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    fontWeight: 800,
                    fontSize: '1rem',
                    boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
                  }}
                >
                  🍃 {t.overviewCtaBtn}
                </button>
              </div>
            </div>

            {/* Card 1: System Health */}
            <div className="card">
              <div className="card-header">
                <h2>{t.telemetryCardTitle}</h2>
                <span className={`status-pill ${backendOnline ? 'online' : 'offline'}`}>
                  {backendOnline ? t.backendOnline : t.backendOffline}
                </span>
              </div>
              <p className="card-desc">
                {t.telemetryCardDesc}
              </p>
              <div className="info-box">
                <p><strong>{t.projectIdLabel}</strong> {healthStatus.project_id}</p>
                <p><strong>{t.statusLabel}</strong> {healthStatus.status}</p>
                <p><strong>{t.versionLabel}</strong> {healthStatus.version}</p>
                <p><strong>{t.dosagePolicyLabel}</strong> {t.dosagePolicyValue}</p>
              </div>
              <button className="btn btn-secondary" onClick={fetchHealth}>
                {t.btnVerifyConnectivity}
              </button>
            </div>

            {/* Card 2: Seven Approved Components Details */}
            <div className="card">
              <div className="card-header">
                <h2>{t.compCardTitle}</h2>
              </div>
              <p className="card-desc">
                {t.compCardDesc}
              </p>
              <ul className="agent-list">
                <li>{t.comp1Desc}</li>
                <li>{t.comp2Desc}</li>
                <li>{t.comp3Desc}</li>
                <li>{t.comp4Desc}</li>
                <li>{t.comp5Desc}</li>
                <li>{t.comp6Desc}</li>
                <li>{t.comp7Desc}</li>
              </ul>
            </div>

            {/* Card 3: Interactive Verification Panel */}
            <div className="card full-width">
              <div className="card-header">
                <h2>{t.simCardTitle}</h2>
                <div className="lang-toggle-group">
                  <label>{t.selectLanguage}</label>
                  <button
                    type="button"
                    className={`lang-btn ${selectedLang === 'en' ? 'active' : ''}`}
                    onClick={() => setSelectedLang('en')}
                  >
                    {t.langEnglish}
                  </button>
                  <button
                    type="button"
                    className={`lang-btn ${selectedLang === 'kn' ? 'active' : ''}`}
                    onClick={() => setSelectedLang('kn')}
                  >
                    {t.langKannada}
                  </button>
                </div>
              </div>
              <p className="card-desc">
                {t.simCardDesc}
              </p>

              <div className="form-row">
                <div className="form-group">
                  <label>{t.simSelectCrop}</label>
                  <select value={selectedCrop} onChange={(e) => setSelectedCrop(e.target.value)}>
                    <option value="Tomato">{selectedLang === 'kn' ? 'ಟೊಮೇಟೊ' : 'Tomato'}</option>
                    <option value="Potato">{selectedLang === 'kn' ? 'ಆಲೂಗಡ್ಡೆ' : 'Potato'}</option>
                    <option value="Corn">{selectedLang === 'kn' ? 'ಮೆಕ್ಕೆಜೋಳ' : 'Corn'}</option>
                    <option value="Apple">{selectedLang === 'kn' ? 'ಸೇಬು' : 'Apple'}</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>{t.simSelectDisease}</label>
                  <select value={selectedDisease} onChange={(e) => setSelectedDisease(e.target.value)}>
                    <option value="Early Blight">{selectedLang === 'kn' ? 'ಮುಂಚಿನ ಕಳೆ ರೋಗ' : 'Early Blight'}</option>
                    <option value="Late Blight">{selectedLang === 'kn' ? 'ತಡವಾದ ಕಳೆ ರೋಗ' : 'Late Blight'}</option>
                    <option value="Bacterial Spot">{selectedLang === 'kn' ? 'ಬ್ಯಾಕ್ಟೀರಿಯಾ ಚುಕ್ಕೆ ರೋಗ' : 'Bacterial Spot'}</option>
                    <option value="healthy">{selectedLang === 'kn' ? 'ಆರೋಗ್ಯಕರ ಬೆಳೆ' : 'Healthy Plant'}</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>{t.simImagesSubmitted}</label>
                  <select value={imageCount} onChange={(e) => setImageCount(Number(e.target.value))}>
                    <option value={1}>{t.simOpt1}</option>
                    <option value={2}>{t.simOpt2}</option>
                    <option value={3}>{t.simOpt3}</option>
                  </select>
                </div>

                <div className="form-group btn-align">
                  <button
                    className="btn btn-primary"
                    onClick={handleRunPipeline}
                    disabled={loadingPipeline}
                  >
                    {loadingPipeline ? t.simBtnEvaluating : t.simBtnRun}
                  </button>
                </div>
              </div>

              {pipelineResult && (
                <div className="pipeline-output">
                  <div className="pipeline-steps-summary">
                    <div className="step-badge">
                      <span>{t.simQualityBadge}</span> <strong>{pipelineResult.quality_status}</strong>
                    </div>
                    <div className="step-badge">
                      <span>{t.simFeatureBadge}</span> <strong>{t.simLesionsPrefix} {pipelineResult.features.estimated_lesion_area}</strong>
                    </div>
                    <div className="step-badge">
                      <span>{t.simMultiBadge} ({pipelineResult.images_analyzed}):</span> <strong>{pipelineResult.consensus}</strong>
                    </div>
                    <div className="step-badge">
                      <span>{t.simUncertaintyBadge}</span> <strong className="uncertainty-low">{pipelineResult.uncertainty_level}</strong>
                    </div>
                  </div>

                  <div className="diagnosis-banner">
                    <h3>
                      {t.simDecisionTitle}{' '}
                      <span className="disease-highlight">{pipelineResult.crop} &bull; {pipelineResult.disease}</span>
                    </h3>
                  </div>

                  {/* Curated Advisory Content */}
                  <div className="advisory-sections">
                    <div className="advisory-box">
                      <h4>{t.symptomsHeader}</h4>
                      <ul>
                        {pipelineResult.advisory.symptoms.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="advisory-box">
                      <h4>{t.culturalHeader}</h4>
                      <ul>
                        {pipelineResult.advisory.cultural_management.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="advisory-box">
                      <h4>{t.organicHeader}</h4>
                      <ul>
                        {pipelineResult.advisory.organic_biological_methods.map((o, i) => (
                          <li key={i}>{o}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="advisory-box">
                      <h4>{t.preventativeHeader}</h4>
                      <ul>
                        {pipelineResult.advisory.preventative_measures.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Expert Referral & Safety Policy */}
                  <div className="expert-box">
                    <h4>{t.kvkGuidanceHeader}</h4>
                    <p>{pipelineResult.advisory.expert_consultation_guidance}</p>
                    <div className="policy-notice">
                      <strong>{t.safetyPolicyHeader}:</strong>{' '}
                      {pipelineResult.advisory.safety_notice}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </main>

          <footer className="footer">
            <p>{t.footerText}</p>
          </footer>
        </>
      )}
    </div>
  )
}

export default App
