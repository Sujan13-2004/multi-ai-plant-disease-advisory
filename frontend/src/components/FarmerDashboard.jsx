import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Sprout,
  AlertTriangle,
  Target,
  Cpu,
  Microscope,
  BookOpen,
  Mic,
  Bell,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  PieChart,
  Database,
} from 'lucide-react';
import {
  getDiagnosisHistory,
  generateAdvisory,
} from '../services/api';
import {
  translations,
  CROP_OPTIONS,
  CROP_DISEASES_MAP,
  canonicalizeCropKey,
  getCropThumbnail,
  localizeCropName,
  localizeDiseaseName,
} from '../i18n/translations';
import {
  PageTransition,
  StaggerGrid,
  StaggerItem,
  AnimatedCounter,
  AnimatedProgressBar,
  SkeletonBlock,
} from './MotionPrimitives';
import AdvisoryResponseRenderer from './AdvisoryResponseRenderer';
import './FarmerDashboard.css';

const CHART_PALETTE = ['#064E32', '#078A50', '#16A34A', '#A3E635', '#0D9488'];

export default function FarmerDashboard({
  currentUser,
  token,
  language = 'en',
  backendOnline = false,
  healthStatus,
  modelInfo,
  notifications = [],
  onNavigate,
}) {
  const t = translations[language] || translations.en;
  const isKn = language === 'kn';

  const [historyItems, setHistoryItems] = useState([]);
  const [totalDiagnoses, setTotalDiagnoses] = useState(0);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState(null);

  const [featuredCrop, setFeaturedCrop] = useState('Tomato');
  const [featuredDisease, setFeaturedDisease] = useState('Early_blight');
  const [advisoryData, setAdvisoryData] = useState(null);
  const [loadingAdvisory, setLoadingAdvisory] = useState(false);
  const [advisoryError, setAdvisoryError] = useState('');

  const fetchHistoryData = useCallback(async () => {
    if (!token) {
      setHistoryItems([]);
      setTotalDiagnoses(0);
      setLoadingHistory(false);
      return;
    }
    setLoadingHistory(true);
    setHistoryError('');
    try {
      const data = await getDiagnosisHistory(100, 0, token);
      setHistoryItems(data.items || []);
      setTotalDiagnoses(data.total || 0);
    } catch (err) {
      setHistoryError(err.message || 'Unable to load diagnosis records.');
    } finally {
      setLoadingHistory(false);
    }
  }, [token]);

  const fetchFeaturedAdvisory = useCallback(
    async (cropVal, diseaseVal, langVal) => {
      setLoadingAdvisory(true);
      setAdvisoryError('');
      try {
        const label = `${cropVal}___${diseaseVal}`;
        const diseaseLabel = diseaseVal.replace(/_/g, ' ');
        const payload = await generateAdvisory(cropVal, diseaseLabel, label, langVal);
        setAdvisoryData(payload);
      } catch (err) {
        setAdvisoryError(err.message || t.overviewApiError);
        setAdvisoryData(null);
      } finally {
        setLoadingAdvisory(false);
      }
    },
    [t.overviewApiError]
  );

  useEffect(() => {
    let active = true;
    async function run() {
      if (!token) {
        setLoadingHistory(false);
        return;
      }
      try {
        const data = await getDiagnosisHistory(100, 0, token);
        if (active) {
          setHistoryItems(data.items || []);
          setTotalDiagnoses(data.total || 0);
          setHistoryError('');
        }
      } catch (err) {
        if (active) {
          setHistoryError(err.message || 'Unable to load diagnosis records.');
        }
      } finally {
        if (active) setLoadingHistory(false);
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    let active = true;
    async function runAdv() {
      try {
        const label = `${featuredCrop}___${featuredDisease}`;
        const diseaseLabel = featuredDisease.replace(/_/g, ' ');
        const payload = await generateAdvisory(
          featuredCrop,
          diseaseLabel,
          label,
          language
        );
        if (active) {
          setAdvisoryData(payload);
          setAdvisoryError('');
        }
      } catch (err) {
        if (active) {
          setAdvisoryError(err.message || t.overviewApiError);
          setAdvisoryData(null);
        }
      } finally {
        if (active) setLoadingAdvisory(false);
      }
    }
    void runAdv();
    return () => {
      active = false;
    };
  }, [featuredCrop, featuredDisease, language, t.overviewApiError]);

  const handleFeaturedCropChange = (newCrop) => {
    setFeaturedCrop(newCrop);
    const list = CROP_DISEASES_MAP[newCrop] || ['healthy'];
    setFeaturedDisease(list[0]);
    setLoadingAdvisory(true);
  };

  // All analytics derived strictly from returned PostgreSQL records
  const analytics = useMemo(() => {
    const healthyItems = historyItems.filter(
      (item) =>
        item.is_healthy ||
        item.disease_name?.toLowerCase().includes('healthy') ||
        item.prediction_result?.toLowerCase() === 'healthy'
    );
    const healthyCount = healthyItems.length;
    const diseasedCount = Math.max(0, historyItems.length - healthyCount);

    const cropMap = new Map();
    let confSum = 0;
    let confCount = 0;

    historyItems.forEach((item) => {
      const crop = canonicalizeCropKey(item.crop_name || 'Unknown');
      const isHealthy =
        item.is_healthy ||
        item.disease_name?.toLowerCase().includes('healthy') ||
        item.prediction_result?.toLowerCase() === 'healthy';

      if (!cropMap.has(crop)) {
        cropMap.set(crop, { crop, total: 0, healthy: 0, diseased: 0 });
      }
      const entry = cropMap.get(crop);
      entry.total += 1;
      if (isHealthy) entry.healthy += 1;
      else entry.diseased += 1;

      if (typeof item.confidence === 'number') {
        const pct = item.confidence <= 1.0 ? item.confidence * 100 : item.confidence;
        confSum += pct;
        confCount += 1;
      }
    });

    const cropStats = Array.from(cropMap.values()).sort((a, b) => b.total - a.total);
    const avgConfidence = confCount > 0 ? confSum / confCount : null;
    const trendPoints = [...historyItems].slice(0, 10).reverse();

    // Build SVG polyline + donut slices purely from real records
    const svgWidth = 420;
    const svgHeight = 140;
    const padX = 24;
    const padY = 18;
    const stepX =
      trendPoints.length > 1
        ? (svgWidth - padX * 2) / (trendPoints.length - 1)
        : 0;

    const coords = trendPoints.map((pt, idx) => {
      const rawConf = typeof pt.confidence === 'number' ? pt.confidence : 0;
      const pct = Math.max(0, Math.min(100, rawConf <= 1.0 ? rawConf * 100 : rawConf));
      const x = trendPoints.length === 1 ? svgWidth / 2 : padX + idx * stepX;
      const y = svgHeight - padY - (pct / 100) * (svgHeight - padY * 2);
      const isHealthy =
        pt.is_healthy ||
        pt.disease_name?.toLowerCase().includes('healthy') ||
        pt.prediction_result?.toLowerCase() === 'healthy';
      return { x, y, pct, isHealthy, rec: pt };
    });

    const linePath =
      coords.length > 0
        ? coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
        : '';

    const areaPath =
      coords.length > 1
        ? `${linePath} L ${coords[coords.length - 1].x} ${svgHeight - padY} L ${
            coords[0].x
          } ${svgHeight - padY} Z`
        : '';

    // Donut cumulative conic-gradient string for real crop distribution
    const totalCropScans = cropStats.reduce((sum, s) => sum + s.total, 0);
    const donutSlices = cropStats.slice(0, 5).reduce(
      (acc, cs, idx) => {
        const share = totalCropScans > 0 ? (cs.total / totalCropScans) * 100 : 0;
        const start = acc.offset;
        const end = start + share;
        const color = CHART_PALETTE[idx % CHART_PALETTE.length];
        acc.items.push({ ...cs, share, color });
        acc.segments.push(`${color} ${start.toFixed(1)}% ${end.toFixed(1)}%`);
        acc.offset = end;
        return acc;
      },
      { offset: 0, items: [], segments: [] }
    );

    return {
      healthyCount,
      diseasedCount,
      cropsAnalyzed: cropStats.length,
      cropStats,
      avgConfidence,
      trendPoints,
      coords,
      linePath,
      areaPath,
      svgWidth,
      svgHeight,
      donutGradient:
        donutSlices.segments.length > 0
          ? `conic-gradient(${donutSlices.segments.join(', ')})`
          : 'none',
      donutLegend: donutSlices.items,
    };
  }, [historyItems]);

  const recentFive = historyItems.slice(0, 5);
  const diseaseChoices = CROP_DISEASES_MAP[featuredCrop] || ['healthy'];

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    try {
      return new Date(isoString).toLocaleDateString(isKn ? 'kn-IN' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const formatConfPct = (val) => {
    if (val === undefined || val === null) return 0;
    return val <= 1.0 ? val * 100 : val;
  };

  return (
    <PageTransition className="dash-root">
      {/* Clean Light Dashboard Header Row Matching Reference Panel 4 */}
      <header className="dash-page-header">
        <div className="dash-header-copy">
          <h1 className="dash-page-title">{t.navDashboard}</h1>
          <p className="dash-page-sub">
            {t.dashWelcomeGreeting}, {currentUser?.full_name || 'Farmer'}!{' '}
            <span className="dash-inline-status">
              <Database size={13} /> {t.dashDataSourceReal} &bull;{' '}
              <Cpu size={13} />{' '}
              {backendOnline ? t.dashStatSystemOnline : t.dashStatSystemChecking}
            </span>
          </p>
        </div>

        <div className="dash-header-actions">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn btn-secondary"
            onClick={() => onNavigate('/advisory')}
          >
            <BookOpen size={16} />
            <span>{t.dashExploreAdvisoryBtn}</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn btn-primary"
            onClick={() => onNavigate('/live-diagnosis')}
          >
            <Microscope size={16} />
            <span>{t.dashQuickScanBtn}</span>
          </motion.button>
        </div>
      </header>

      {/* KPI Metrics Row */}
      <StaggerGrid className="dash-stats-grid" aria-label="Quick Statistics">
        <StaggerItem>
          <motion.div whileHover={{ y: -3 }} className="dash-stat-card">
            <Activity size={54} className="stat-watermark-icon" aria-hidden="true" />
            <div className="stat-icon-wrap forest">
              <Activity size={21} />
            </div>
            <div className="stat-body">
              <span className="stat-label">{t.dashStatTotal}</span>
              <strong className="stat-value">
                {loadingHistory ? '…' : <AnimatedCounter value={totalDiagnoses} />}
              </strong>
              <span className="stat-sub">{t.dashStatTotalSub}</span>
            </div>
          </motion.div>
        </StaggerItem>

        <StaggerItem>
          <motion.div whileHover={{ y: -3 }} className="dash-stat-card">
            <Sprout size={54} className="stat-watermark-icon" aria-hidden="true" />
            <div className="stat-icon-wrap emerald">
              <Sprout size={21} />
            </div>
            <div className="stat-body">
              <span className="stat-label">{t.dashStatCrops}</span>
              <strong className="stat-value">
                {loadingHistory ? '…' : <AnimatedCounter value={analytics.cropsAnalyzed} />}
              </strong>
              <span className="stat-sub">{t.dashStatCropsSub}</span>
            </div>
          </motion.div>
        </StaggerItem>

        <StaggerItem>
          <motion.div whileHover={{ y: -3 }} className="dash-stat-card">
            <AlertTriangle size={54} className="stat-watermark-icon" aria-hidden="true" />
            <div className="stat-icon-wrap amber">
              <AlertTriangle size={21} />
            </div>
            <div className="stat-body">
              <span className="stat-label">{t.dashStatDiseased}</span>
              <strong className="stat-value">
                {loadingHistory ? '…' : <AnimatedCounter value={analytics.diseasedCount} />}
              </strong>
              <span className="stat-sub">{t.dashStatDiseasedSub}</span>
            </div>
          </motion.div>
        </StaggerItem>

        <StaggerItem>
          <motion.div whileHover={{ y: -3 }} className="dash-stat-card">
            <Target size={54} className="stat-watermark-icon" aria-hidden="true" />
            <div className="stat-icon-wrap lime">
              <Target size={21} />
            </div>
            <div className="stat-body">
              <span className="stat-label">{t.dashStatAvgConf}</span>
              <strong className="stat-value">
                {loadingHistory ? (
                  '…'
                ) : analytics.avgConfidence !== null ? (
                  <AnimatedCounter
                    value={analytics.avgConfidence}
                    decimals={1}
                    suffix="%"
                  />
                ) : (
                  '—'
                )}
              </strong>
              <span className="stat-sub">{t.dashStatAvgConfSub}</span>
            </div>
          </motion.div>
        </StaggerItem>
      </StaggerGrid>

      {/* Compact Photographic Field Scouting Spotlight Banner */}
      <section className="dash-scout-banner">
        <img
          src="/images/gallery-precision-ag.jpg"
          alt={t.dashScoutBannerTag}
          className="dash-scout-bg"
          loading="lazy"
        />
        <div className="dash-scout-overlay" aria-hidden="true" />
        <div className="dash-scout-content">
          <span className="dash-scout-pill">
            <Sprout size={13} /> {t.dashScoutBannerTag}
          </span>
          <h2>{t.dashScoutBannerTitle}</h2>
          <p>{t.dashScoutBannerDesc}</p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="dash-scout-cta"
            onClick={() => onNavigate('/live-diagnosis')}
          >
            <Microscope size={16} />
            <span>{t.dashQuickScanBtn}</span>
          </motion.button>
        </div>

        {!loadingHistory && recentFive.length > 0 && (() => {
          const latest = recentFive[0];
          const confPct =
            typeof latest.confidence === 'number'
              ? latest.confidence <= 1
                ? latest.confidence * 100
                : latest.confidence
              : null;
          return (
            <button
              type="button"
              className="dash-scout-latest-pill"
              onClick={() => onNavigate('/history')}
            >
              <CheckCircle2 size={15} className="dsl-icon" />
              <div className="dsl-copy">
                <span className="dsl-label">
                  {isKn ? 'ಇತ್ತೀಚಿನ ದಾಖಲೆ' : 'Latest Scan'}
                </span>
                <strong>
                  {localizeCropName(latest.crop, language)} &bull;{' '}
                  {localizeDiseaseName(latest.disease_name, language)}
                </strong>
                {confPct !== null && (
                  <small>{confPct.toFixed(1)}%</small>
                )}
              </div>
            </button>
          );
        })()}
      </section>

      {/* Interactive Trends SVG Chart & Crop Distribution Chart */}
      <div className="dash-analytics-grid">
        {/* Diagnosis Trend SVG Area/Line Chart */}
        <section className="dash-panel">
          <div className="dash-panel-header">
            <div>
              <h2>
                <TrendingUp size={18} className="panel-h-icon" /> {t.dashTrendsTitle}
              </h2>
              <p>{t.dashTrendsSub}</p>
            </div>
            {!loadingHistory && historyItems.length > 0 && (
              <div className="trend-ratio-badges">
                <span className="ratio-pill healthy">
                  {t.historyStatusHealthy}: {analytics.healthyCount}
                </span>
                <span className="ratio-pill diseased">
                  {t.historyStatusDiseased}: {analytics.diseasedCount}
                </span>
              </div>
            )}
          </div>

          {loadingHistory ? (
            <SkeletonBlock rows={3} height={44} />
          ) : analytics.coords.length === 0 ? (
            <div className="dash-empty-compact">
              <p>{t.dashRecentEmptyDesc}</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('/live-diagnosis')}
              >
                {t.dashQuickScanBtn}
              </button>
            </div>
          ) : (
            <div className="trend-svg-box">
              <svg
                viewBox={`0 0 ${analytics.svgWidth} ${analytics.svgHeight}`}
                className="trend-svg"
                role="img"
                aria-label={t.dashTrendsTitle}
              >
                <defs>
                  <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#078A50" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#A3E635" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {[25, 50, 75, 100].map((gridPct) => {
                  const gy =
                    analytics.svgHeight -
                    18 -
                    (gridPct / 100) * (analytics.svgHeight - 36);
                  return (
                    <line
                      key={gridPct}
                      x1="18"
                      x2={analytics.svgWidth - 18}
                      y1={gy}
                      y2={gy}
                      className="svg-grid-line"
                    />
                  );
                })}

                {analytics.areaPath && (
                  <path d={analytics.areaPath} fill="url(#trendAreaGrad)" />
                )}
                {analytics.linePath && (
                  <motion.path
                    d={analytics.linePath}
                    fill="none"
                    stroke="#078A50"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                  />
                )}

                {analytics.coords.map((pt, idx) => (
                  <g key={pt.rec.id || idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredTrendIdx === idx ? 7 : 5}
                      fill={pt.isHealthy ? '#16A34A' : '#D97706'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="svg-trend-dot"
                      onMouseEnter={() => setHoveredTrendIdx(idx)}
                      onMouseLeave={() => setHoveredTrendIdx(null)}
                    />
                  </g>
                ))}
              </svg>

              <div className="trend-hover-footer">
                {hoveredTrendIdx !== null && analytics.coords[hoveredTrendIdx] ? (
                  <span>
                    <strong>
                      {localizeCropName(
                        analytics.coords[hoveredTrendIdx].rec.crop_name,
                        language
                      )}
                    </strong>{' '}
                    &bull;{' '}
                    {localizeDiseaseName(
                      analytics.coords[hoveredTrendIdx].rec.disease_name,
                      language
                    )}{' '}
                    ({analytics.coords[hoveredTrendIdx].pct.toFixed(1)}%)
                  </span>
                ) : (
                  <span>
                    {isKn
                      ? `${analytics.coords.length} ಇತ್ತೀಚಿನ PostgreSQL ದಾಖಲೆಗಳು (ವಿಶ್ವಾಸಾರ್ಹತೆ % ಆಧಾರಿತ)`
                      : `${analytics.coords.length} recent PostgreSQL records plotted by confidence %`}
                  </span>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Crop Distribution Donut + Breakdown */}
        <section className="dash-panel">
          <div className="dash-panel-header">
            <div>
              <h2>
                <PieChart size={18} className="panel-h-icon" /> {t.dashDistributionTitle}
              </h2>
              <p>{t.dashDistributionSub}</p>
            </div>
            <button
              type="button"
              className="btn-link-green"
              onClick={() => onNavigate('/crops')}
            >
              {t.navMyCrops} →
            </button>
          </div>

          {loadingHistory ? (
            <SkeletonBlock rows={3} height={38} />
          ) : analytics.cropStats.length === 0 ? (
            <div className="dash-empty-compact">
              <p>{t.dashRecentEmptyTitle}</p>
            </div>
          ) : (
            <div className="crop-dist-layout">
              <div className="donut-chart-ring-wrap">
                <div
                  className="donut-chart-ring"
                  style={{ background: analytics.donutGradient }}
                >
                  <div className="donut-chart-hole">
                    <strong>{analytics.cropsAnalyzed}</strong>
                    <span>{t.dashStatCrops}</span>
                  </div>
                </div>
              </div>

              <div className="crop-stats-list">
                {analytics.donutLegend.map((cs) => (
                  <div key={cs.crop} className="crop-stat-row">
                    <div className="crop-stat-meta">
                      <span className="crop-legend-name">
                        <span
                          className="legend-dot"
                          style={{ backgroundColor: cs.color }}
                        />
                        <strong>{localizeCropName(cs.crop, language)}</strong>
                      </span>
                      <span>
                        {cs.total} ({cs.share.toFixed(0)}%)
                      </span>
                    </div>
                    <AnimatedProgressBar
                      percentage={cs.share}
                      height={7}
                      barClassName={cs.diseased > cs.healthy ? 'bar-amber' : ''}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Quick Access Strip */}
      <section className="dash-panel dash-quick-panel" aria-label={t.dashQuickAccessTitle}>
        <h2 className="dash-quick-title">
          <span className="qa-bolt-dot" aria-hidden="true">⚡</span>{' '}
          {t.dashQuickAccessTitle || (isKn ? 'ತ್ವರಿತ ಕ್ರಮಗಳು' : 'Quick Actions')}
        </h2>
        <div className="dash-quick-access">
          <button
            type="button"
            className="quick-access-tile qa-tint-green"
            onClick={() => onNavigate('/live-diagnosis')}
          >
            <span className="qa-tile-icon forest">
              <Microscope size={19} />
            </span>
            <span className="qa-tile-text">
              <strong>{t.navLiveDiagnosis}</strong>
              <span>1–3 Photos • EfficientNet-B0</span>
            </span>
            <ArrowRight size={16} className="qa-tile-arrow" />
          </button>

          <button
            type="button"
            className="quick-access-tile qa-tint-indigo"
            onClick={() => onNavigate('/advisory')}
          >
            <span className="qa-tile-icon teal">
              <BookOpen size={19} />
            </span>
            <span className="qa-tile-text">
              <strong>{t.navAdvisory}</strong>
              <span>38 Curated Classes</span>
            </span>
            <ArrowRight size={16} className="qa-tile-arrow" />
          </button>

          <button
            type="button"
            className="quick-access-tile qa-tint-sky"
            onClick={() => onNavigate('/crops')}
          >
            <span className="qa-tile-icon emerald">
              <Sprout size={19} />
            </span>
            <span className="qa-tile-text">
              <strong>{t.navMyCrops}</strong>
              <span>14 Supported Crops</span>
            </span>
            <ArrowRight size={16} className="qa-tile-arrow" />
          </button>

          <button
            type="button"
            className="quick-access-tile qa-tint-rose"
            onClick={() => onNavigate('/voice-assistant')}
          >
            <span className="qa-tile-icon lime">
              <Mic size={19} />
            </span>
            <span className="qa-tile-text">
              <strong>{t.navVoiceAssistant}</strong>
              <span>English &amp; ಕನ್ನಡ</span>
            </span>
            <ArrowRight size={16} className="qa-tile-arrow" />
          </button>
        </div>
      </section>

      {/* Bottom Grid: Recent Activity + Notifications + Advisory Preview */}
      <div className="dash-content-grid">
        <div className="dash-left-col">
          {/* Recent Diagnosis Activity */}
          <section className="dash-panel">
            <div className="dash-panel-header">
              <div>
                <h2>{t.dashRecentTitle}</h2>
                <p>{t.historySubtitle}</p>
              </div>
              <button
                type="button"
                className="btn-link-green"
                onClick={() => onNavigate('/history')}
              >
                {t.dashRecentViewAll}
              </button>
            </div>

            {loadingHistory ? (
              <SkeletonBlock rows={4} height={48} />
            ) : historyError ? (
              <div className="dash-error-box" role="alert">
                <span>⚠️ {historyError}</span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={fetchHistoryData}
                >
                  {t.historyRetryBtn}
                </button>
              </div>
            ) : recentFive.length === 0 ? (
              <div className="dash-empty-box">
                <div className="dash-empty-icon">🌱</div>
                <h4>{t.dashRecentEmptyTitle}</h4>
                <p>{t.dashRecentEmptyDesc}</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigate('/live-diagnosis')}
                >
                  {t.dashQuickScanBtn}
                </button>
              </div>
            ) : (
              <div className="dash-recent-list">
                {recentFive.map((item) => {
                  const isHealthy =
                    item.is_healthy ||
                    item.disease_name?.toLowerCase().includes('healthy') ||
                    item.prediction_result?.toLowerCase() === 'healthy';
                  return (
                    <div key={item.id} className="dash-recent-row">
                      <div className="recent-row-left">
                        <img
                          src={getCropThumbnail(item.crop_name)}
                          alt={localizeCropName(item.crop_name, language)}
                          className="recent-crop-thumb"
                        />
                        <span
                          className={`recent-dot ${isHealthy ? 'healthy' : 'diseased'}`}
                        />
                        <div>
                          <strong className="recent-title">
                            {localizeCropName(item.crop_name, language)} &bull;{' '}
                            {localizeDiseaseName(item.disease_name, language)}
                          </strong>
                          <span className="recent-meta">
                            📷 {item.image_count || 1} &bull; {formatDate(item.created_at)}
                          </span>
                        </div>
                      </div>
                      <div className="recent-row-right">
                        <span
                          className={`recent-status-pill ${isHealthy ? 'healthy' : 'diseased'}`}
                        >
                          {isHealthy ? t.historyStatusHealthy : t.historyStatusDiseased}
                        </span>
                        <span className="recent-conf">
                          {formatConfPct(item.confidence).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Notifications Card */}
          <section className="dash-panel">
            <div className="dash-panel-header">
              <div>
                <h2>
                  <Bell size={18} className="panel-h-icon" /> {t.dashRecentNotifTitle}
                </h2>
              </div>
            </div>

            {notifications.length === 0 ? (
              <p className="dash-notif-empty">{t.navNotifEmpty}</p>
            ) : (
              <div className="dash-notif-list">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`dash-notif-row notif-${n.variant || 'info'}`}
                  >
                    {n.variant === 'alert' ? (
                      <AlertTriangle size={16} className="dn-icon alert" />
                    ) : (
                      <CheckCircle2 size={16} className="dn-icon ok" />
                    )}
                    <div>
                      <strong>{n.title}</strong>
                      <span>{n.subtitle}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Advisory Preview Panel */}
        <section className="dash-panel">
          <div className="dash-panel-header">
            <div>
              <h2>{t.dashAdvisoryCardTitle}</h2>
              <p>{t.dashAdvisoryCardSub}</p>
            </div>
            <button
              type="button"
              className="btn-link-green"
              onClick={() => onNavigate('/advisory')}
            >
              {t.dashAdvisoryOpenBtn}
            </button>
          </div>

          <div className="dash-adv-controls">
            <div className="dash-adv-field">
              <label htmlFor="dash-adv-crop">{t.advSelectCrop}</label>
              <select
                id="dash-adv-crop"
                value={featuredCrop}
                onChange={(e) => handleFeaturedCropChange(e.target.value)}
              >
                {CROP_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {isKn ? c.labelKn : c.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="dash-adv-field">
              <label htmlFor="dash-adv-disease">{t.advSelectCondition}</label>
              <select
                id="dash-adv-disease"
                value={featuredDisease}
                onChange={(e) => {
                  setFeaturedDisease(e.target.value);
                  setLoadingAdvisory(true);
                }}
              >
                {diseaseChoices.map((disKey) => (
                  <option key={disKey} value={disKey}>
                    {localizeDiseaseName(disKey, language, `${featuredCrop}___${disKey}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loadingAdvisory ? (
            <SkeletonBlock rows={4} height={64} />
          ) : advisoryError ? (
            <div className="dash-error-box" role="alert">
              <span>⚠️ {advisoryError}</span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  fetchFeaturedAdvisory(featuredCrop, featuredDisease, language)
                }
              >
                {t.historyRetryBtn}
              </button>
            </div>
          ) : advisoryData ? (
            <div className="dash-advisory-preview">
              <AdvisoryResponseRenderer
                advisoryData={advisoryData}
                crop={advisoryData.crop_localized || advisoryData.crop}
                disease={advisoryData.disease_localized || advisoryData.disease}
                language={language}
                layout="stack"
                showSafetyNotice={true}
                safetyNoticeText={
                  advisoryData.safety_notice_localized || advisoryData.safety_notice
                }
              />
            </div>
          ) : null}
        </section>
      </div>
    </PageTransition>
  );
}
