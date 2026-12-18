import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sprout,
  Microscope,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { getDiagnosisHistory } from '../services/api';
import {
  translations,
  CROP_OPTIONS,
  CROP_DISEASES_MAP,
  canonicalizeCropKey,
  localizeCropName,
  localizeDiseaseName,
} from '../i18n/translations';
import {
  PageTransition,
  StaggerGrid,
  StaggerItem,
  AnimatedProgressBar,
  SkeletonBlock,
} from './MotionPrimitives';
import './MyCropsPage.css';

const CROP_VISUALS = {
  Tomato: { photo: '/images/crop-tomato.jpg', accent: '#064E32' },
  Potato: { photo: '/images/crop-potato.jpg', accent: '#078A50' },
  Corn: { photo: '/images/crop-corn.jpg', accent: '#16A34A' },
  Apple: { photo: '/images/crop-apple.jpg', accent: '#033B27' },
  Grape: { photo: '/images/crop-grape.jpg', accent: '#064E32' },
  'Pepper,_bell': { photo: '/images/crop-pepper.jpg', accent: '#078A50' },
  Peach: { photo: '/images/seedling-sprout.jpg', accent: '#0D9488' },
  Strawberry: { photo: '/images/crop-strawberry.jpg', accent: '#16A34A' },
  Cherry: { photo: '/images/crop-apple.jpg', accent: '#064E32' },
  Blueberry: { photo: '/images/field-landscape.jpg', accent: '#033B27' },
  Raspberry: { photo: '/images/crop-strawberry.jpg', accent: '#078A50' },
  Squash: { photo: '/images/hero-farm.jpg', accent: '#16A34A' },
  Soybean: { photo: '/images/seedling-sprout.jpg', accent: '#064E32' },
  Orange: { photo: '/images/crop-pepper.jpg', accent: '#078A50' },
};

export default function MyCropsPage({
  token,
  language = 'en',
  onStartCropScan,
  onOpenCropAdvisory,
}) {
  const t = translations[language] || translations.en;
  const isKn = language === 'kn';

  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await getDiagnosisHistory(100, 0, token);
        if (active) {
          setHistoryItems(res.items || []);
          setErrorMessage('');
        }
      } catch (err) {
        if (active) setErrorMessage(err.message || 'Unable to load crop records.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [token]);

  const cropAggregates = useMemo(() => {
    const map = {};
    historyItems.forEach((item) => {
      const cropKey = canonicalizeCropKey(item.crop_name || 'Unknown');
      const isHealthy =
        item.is_healthy ||
        item.disease_name?.toLowerCase().includes('healthy') ||
        item.prediction_result?.toLowerCase() === 'healthy';
      const confPct =
        typeof item.confidence === 'number'
          ? item.confidence <= 1.0
            ? item.confidence * 100
            : item.confidence
          : null;

      if (!map[cropKey]) {
        map[cropKey] = {
          crop: cropKey,
          total: 0,
          healthy: 0,
          diseased: 0,
          lastDisease: item.disease_name,
          lastDate: item.created_at,
          confSum: 0,
          confCount: 0,
        };
      }
      const entry = map[cropKey];
      entry.total += 1;
      if (isHealthy) entry.healthy += 1;
      else entry.diseased += 1;

      if (confPct !== null) {
        entry.confSum += confPct;
        entry.confCount += 1;
      }
    });
    return map;
  }, [historyItems]);

  const analyzedList = useMemo(
    () => Object.values(cropAggregates).sort((a, b) => b.total - a.total),
    [cropAggregates]
  );

  const formatDate = (iso) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString(isKn ? 'kn-IN' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  return (
    <PageTransition className="crops-page-root">
      {/* Light Page Header Matching Reference Panel 11 */}
      <header className="crops-page-header">
        <div>
          <h1 className="crops-page-title">{t.myCropsTitle}</h1>
          <p className="crops-page-subtitle">{t.myCropsSubtitle}</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onStartCropScan('Tomato')}
        >
          <Microscope size={16} />
          <span>{t.navLiveDiagnosis}</span>
        </button>
      </header>

      {errorMessage && (
        <div className="crops-error-banner" role="alert">
          <AlertTriangle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Your Analyzed Crops Section */}
      <section className="crops-section-block">
        <div className="crops-section-head">
          <h2>
            <Activity size={19} /> {t.myCropsYourFields}
          </h2>
          <span className="crops-count-pill">{analyzedList.length}</span>
        </div>

        {loading ? (
          <SkeletonBlock rows={2} height={110} />
        ) : analyzedList.length === 0 ? (
          <div className="crops-empty-box">
            <Sprout size={28} />
            <h3>{t.dashRecentEmptyTitle}</h3>
            <p>{t.dashRecentEmptyDesc}</p>
          </div>
        ) : (
          <StaggerGrid className="crops-grid">
            {analyzedList.map((stat) => {
              const avgConf =
                stat.confCount > 0 ? (stat.confSum / stat.confCount).toFixed(1) : '—';
              const healthRate =
                stat.total > 0 ? Math.round((stat.healthy / stat.total) * 100) : 0;
              const vis = CROP_VISUALS[stat.crop] || {
                photo: '/images/leaf-macro.jpg',
              };
              return (
                <StaggerItem key={stat.crop}>
                  <motion.article whileHover={{ y: -3 }} className="crop-card active-crop">
                    <div className="crop-card-banner">
                      <img src={vis.photo} alt={stat.crop} />
                      <span className="crop-scans-chip over-img">
                        {stat.total} {t.myCropsScansLabel}
                      </span>
                    </div>

                    <div className="crop-card-body">
                      <div className="crop-card-top">
                        <div>
                          <h3>{localizeCropName(stat.crop, language)}</h3>
                          <span className="crop-last-date">
                            {formatDate(stat.lastDate)}
                          </span>
                        </div>
                      </div>

                      <div className="crop-metrics-row">
                        <div>
                          <span>{t.myCropsLastScan}</span>
                          <strong>{localizeDiseaseName(stat.lastDisease, language)}</strong>
                        </div>
                        <div>
                          <span>{t.myCropsAvgConfLabel}</span>
                          <strong>{avgConf === '—' ? '—' : `${avgConf}%`}</strong>
                        </div>
                      </div>

                      <div className="crop-health-bar-box">
                        <div className="ch-labels">
                          <span>
                            {t.historyStatusHealthy}: {healthRate}%
                          </span>
                          <span>
                            {stat.healthy} ✓ / {stat.diseased} !
                          </span>
                        </div>
                        <AnimatedProgressBar percentage={healthRate} height={7} />
                      </div>

                      <div className="crop-card-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-crop-sm"
                          onClick={() => onStartCropScan(stat.crop)}
                        >
                          <Microscope size={15} />
                          <span>{t.myCropsScanThis}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-crop-sm"
                          onClick={() => onOpenCropAdvisory(stat.crop)}
                        >
                          <BookOpen size={15} />
                          <span>{t.myCropsViewAdv}</span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </section>

      {/* Supported PlantVillage 14-Crop Catalog */}
      <section className="crops-section-block">
        <div className="crops-section-head">
          <h2>
            <CheckCircle2 size={19} /> {t.myCropsCatalog}
          </h2>
          <span className="crops-count-pill">{CROP_OPTIONS.length}</span>
        </div>

        <StaggerGrid className="crops-grid">
          {CROP_OPTIONS.map((cropOpt) => {
            const diseaseCount = (CROP_DISEASES_MAP[cropOpt.value] || []).length;
            const userStat = cropAggregates[cropOpt.value];
            const vis = CROP_VISUALS[cropOpt.value] || {
              photo: '/images/leaf-macro.jpg',
            };
            return (
              <StaggerItem key={cropOpt.value}>
                <motion.article whileHover={{ y: -3 }} className="crop-card">
                  <div className="crop-card-banner compact">
                    <img src={vis.photo} alt={cropOpt.labelEn} />
                    <span className="crop-classes-pill over-img">
                      {diseaseCount} {t.myCropsMonitoredConditions}
                    </span>
                  </div>

                  <div className="crop-card-body">
                    <div className="crop-card-top">
                      <h3>{isKn ? cropOpt.labelKn : cropOpt.labelEn}</h3>
                    </div>

                    <p className="crop-catalog-sub">
                      {userStat
                        ? `${userStat.total} ${t.myCropsScansLabel} • ${formatDate(
                            userStat.lastDate
                          )}`
                        : t.myCropsNoScansYet}
                    </p>

                    <div className="crop-card-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-crop-sm"
                        onClick={() => onStartCropScan(cropOpt.value)}
                      >
                        <Microscope size={15} />
                        <span>{t.myCropsScanThis}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-crop-sm"
                        onClick={() => onOpenCropAdvisory(cropOpt.value)}
                      >
                        <BookOpen size={15} />
                        <span>{t.myCropsViewAdv}</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>
    </PageTransition>
  );
}
