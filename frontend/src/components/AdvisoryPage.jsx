import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  ShieldCheck,
  RefreshCw,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { generateAdvisory } from '../services/api';
import {
  translations,
  CROP_OPTIONS,
  CROP_DISEASES_MAP,
  PLANTVILLAGE_CATALOG,
  localizeCropName,
  localizeDiseaseName,
} from '../i18n/translations';
import AdvisoryResponseRenderer from './AdvisoryResponseRenderer';
import { VoiceOutput } from './VoiceAssistant';
import InteractiveQA from './InteractiveQA';
import {
  PageTransition,
  SkeletonBlock,
} from './MotionPrimitives';
import './AdvisoryPage.css';

const FEATURED_CROP_CARDS = [
  { crop: 'Tomato', photo: '/images/crop-tomato.jpg' },
  { crop: 'Potato', photo: '/images/crop-potato.jpg' },
  { crop: 'Corn', photo: '/images/crop-corn.jpg' },
  { crop: 'Grape', photo: '/images/crop-grape.jpg' },
  { crop: 'Pepper,_bell', photo: '/images/crop-pepper.jpg' },
  { crop: 'Apple', photo: '/images/crop-apple.jpg' },
];

export default function AdvisoryPage({
  language = 'en',
  token = '',
  onNavigate,
  initialSelection = null,
}) {
  const t = translations[language] || translations.en;
  const isKn = language === 'kn';

  const [selectedCrop, setSelectedCrop] = useState(
    initialSelection?.crop || 'Tomato'
  );
  const [selectedDisease, setSelectedDisease] = useState(
    initialSelection?.disease || 'Early_blight'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [cropCategoryFilter, setCropCategoryFilter] = useState('ALL');

  const [advisoryData, setAdvisoryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (initialSelection?.crop) {
      setSelectedCrop(initialSelection.crop);
      setSelectedDisease(initialSelection.disease || 'healthy');
    }
  }, [initialSelection?.crop, initialSelection?.disease]);

  const fetchAdvisory = useCallback(
    async (cropVal, diseaseVal, langVal) => {
      setLoading(true);
      setErrorMessage('');
      try {
        const label = `${cropVal}___${diseaseVal}`;
        const diseaseLabel = diseaseVal.replace(/_/g, ' ');
        const res = await generateAdvisory(cropVal, diseaseLabel, label, langVal);
        setAdvisoryData(res);
      } catch (err) {
        setAdvisoryData(null);
        setErrorMessage(err.message || t.overviewApiError);
      } finally {
        setLoading(false);
      }
    },
    [t.overviewApiError]
  );

  useEffect(() => {
    let active = true;
    async function loadAdv() {
      try {
        const label = `${selectedCrop}___${selectedDisease}`;
        const diseaseLabel = selectedDisease.replace(/_/g, ' ');
        const res = await generateAdvisory(
          selectedCrop,
          diseaseLabel,
          label,
          language
        );
        if (active) {
          setAdvisoryData(res);
          setErrorMessage('');
        }
      } catch (err) {
        if (active) {
          setAdvisoryData(null);
          setErrorMessage(err.message || t.overviewApiError);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadAdv();
    return () => {
      active = false;
    };
  }, [selectedCrop, selectedDisease, language, t.overviewApiError]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PLANTVILLAGE_CATALOG.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (cropCategoryFilter !== 'ALL' && item.crop !== cropCategoryFilter) {
        return false;
      }
      if (q) {
        const cEn = localizeCropName(item.crop, 'en').toLowerCase();
        const cKn = localizeCropName(item.crop, 'kn').toLowerCase();
        const dEn = localizeDiseaseName(item.diseaseKey, 'en', item.id).toLowerCase();
        const dKn = localizeDiseaseName(item.diseaseKey, 'kn', item.id).toLowerCase();
        if (
          !cEn.includes(q) &&
          !cKn.includes(q) &&
          !dEn.includes(q) &&
          !dKn.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [searchQuery, categoryFilter, cropCategoryFilter]);

  const handleSelectCatalogCard = (cropVal, diseaseKey) => {
    setLoading(true);
    setSelectedCrop(cropVal);
    setSelectedDisease(diseaseKey);
  };

  const localizedCrop =
    advisoryData?.crop_localized || localizeCropName(selectedCrop, language);
  const localizedDisease =
    advisoryData?.disease_localized ||
    localizeDiseaseName(
      selectedDisease,
      language,
      `${selectedCrop}___${selectedDisease}`
    );

  const speechPayload = advisoryData
    ? {
        crop: localizedCrop,
        disease: localizedDisease,
        confidence: '100',
        causes_and_conditions: advisoryData.causes_and_conditions,
        spread_and_transmission: advisoryData.spread_and_transmission,
        symptoms: advisoryData.symptoms,
        cultural_management: advisoryData.cultural_management,
        organic_biological_methods: advisoryData.organic_biological_methods,
        preventative_measures: advisoryData.preventative_measures,
        expert_guidance: advisoryData.expert_consultation_guidance,
        safety_notice:
          advisoryData.safety_notice_localized || advisoryData.safety_notice,
      }
    : null;

  const categoryTabs = [
    { key: 'all', label: t.advCategoryAll },
    { key: 'fungal', label: t.advCategoryFungal },
    { key: 'bacterial', label: t.advCategoryBacterial },
    { key: 'viral_pest', label: t.advCategoryViralPest },
    { key: 'healthy', label: t.advCategoryHealthy },
  ];

  return (
    <PageTransition className="adv-page-root">
      {/* Light Page Header Matching Reference Panel 10 */}
      <header className="adv-page-header">
        <div className="adv-hero-copy">
          <h1 className="adv-page-title">{t.advPageTitle}</h1>
          <p className="adv-page-subtitle">{t.advPageSubtitle}</p>
        </div>
        <div className="adv-verified-pill">
          <ShieldCheck size={16} />
          <span>{t.advVerifiedBadge}</span>
        </div>
      </header>

      {/* Panel 10 Featured Photographic Crop Strip */}
      <section className="adv-photo-crops-grid" aria-label={t.advSelectCrop}>
        {FEATURED_CROP_CARDS.map((card) => {
          const count = (CROP_DISEASES_MAP[card.crop] || []).length;
          const isCropActive = cropCategoryFilter === card.crop;
          return (
            <motion.button
              key={card.crop}
              type="button"
              whileHover={{ y: -3 }}
              className={`adv-photo-crop-card ${isCropActive ? 'active' : ''}`}
              onClick={() =>
                setCropCategoryFilter(isCropActive ? 'ALL' : card.crop)
              }
            >
              <img src={card.photo} alt={card.crop} className="adv-photo-crop-img" />
              <div className="adv-photo-crop-meta">
                <div className="adv-crop-meta-copy">
                  <strong>{localizeCropName(card.crop, language)}</strong>
                  <span>
                    {count} {t.myCropsMonitoredConditions}
                  </span>
                </div>
                <span className="adv-crop-arrow-chip" aria-hidden="true">
                  <ArrowRight size={14} />
                </span>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* Search & Filterable Disease Card Explorer (All 38 Real Classes) */}
      <section className="adv-explorer-card">
        <div className="adv-explorer-top">
          <div>
            <h2>{t.advBrowseGridTitle}</h2>
            <p className="adv-explorer-count">
              <strong>{filteredCatalog.length}</strong> / 38 {t.advShowingClasses}
            </p>
          </div>

          <div className="adv-filter-inputs">
            <div className="adv-search-wrap">
              <Search size={16} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.advSearchPlaceholder}
                aria-label={t.advSearchPlaceholder}
              />
            </div>

            <select
              className="adv-crop-filter"
              value={cropCategoryFilter}
              onChange={(e) => setCropCategoryFilter(e.target.value)}
              aria-label={t.advSelectCrop}
            >
              <option value="ALL">{t.historyFilterAllCrops}</option>
              {CROP_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {isKn ? c.labelKn : c.labelEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="adv-category-pills" role="tablist">
          {categoryTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={categoryFilter === tab.key}
              className={`adv-cat-pill ${categoryFilter === tab.key ? 'active' : ''}`}
              onClick={() => setCategoryFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="adv-catalog-grid">
          {filteredCatalog.map((item) => {
            const isSelected =
              item.crop === selectedCrop && item.diseaseKey === selectedDisease;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                className={`adv-catalog-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelectCatalogCard(item.crop, item.diseaseKey)}
              >
                <div className="adv-cat-card-top">
                  <span className="adv-cat-crop">
                    {localizeCropName(item.crop, language)}
                  </span>
                  <span className={`adv-cat-tag tag-${item.category}`}>
                    {item.category === 'healthy'
                      ? t.historyStatusHealthy
                      : item.category === 'bacterial'
                      ? t.advCategoryBacterial
                      : item.category === 'viral_pest'
                      ? t.advCategoryViralPest
                      : t.advCategoryFungal}
                  </span>
                </div>
                <strong className="adv-cat-disease">
                  {localizeDiseaseName(item.diseaseKey, language, item.id)}
                </strong>
                {isSelected && (
                  <span className="adv-cat-active-mark">
                    <CheckCircle2 size={14} /> Active
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Active Curated Advisory Results */}
      {loading && (
        <div className="adv-loading-card">
          <SkeletonBlock rows={4} height={68} />
        </div>
      )}

      {errorMessage && !loading && (
        <div className="adv-error-card" role="alert">
          <AlertTriangle size={18} />
          <span>{errorMessage}</span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fetchAdvisory(selectedCrop, selectedDisease, language)}
          >
            <RefreshCw size={15} />
            <span>{t.historyRetryBtn}</span>
          </button>
        </div>
      )}

      {advisoryData && !loading && (
        <>
          <VoiceOutput lang={language} advisoryData={speechPayload} />

          <section className="adv-results-card">
            <div className="adv-results-top">
              <div>
                <h2 className="adv-results-title">
                  {localizedCrop} &bull; <span>{localizedDisease}</span>
                </h2>
                {advisoryData.pathogen && (
                  <p className="adv-pathogen-sub">🔬 {advisoryData.pathogen}</p>
                )}
              </div>
              <div className="adv-source-meta">
                {advisoryData.source_institution && (
                  <span className="adv-source-badge">
                    🏛️ {advisoryData.source_institution}
                  </span>
                )}
                {advisoryData.source_url &&
                  String(advisoryData.source_url)
                    .split(/\s+&\s+|\s+/)
                    .filter((u) => /^https?:\/\//i.test(u))
                    .map((url, idx, arr) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="adv-source-link"
                      >
                        <span>
                          {arr.length > 1 ? `Reference ${idx + 1}` : 'Reference'}
                        </span>
                        <ExternalLink size={13} />
                      </a>
                    ))}
              </div>
            </div>

            <AdvisoryResponseRenderer
              advisoryData={advisoryData}
              crop={localizedCrop}
              disease={localizedDisease}
              language={language}
              layout="grid"
              showSafetyNotice={true}
              safetyNoticeText={
                advisoryData.safety_notice_localized || advisoryData.safety_notice
              }
            />
          </section>

          {token ? (
            <InteractiveQA
              crop={localizedCrop}
              disease={localizedDisease}
              plantvillage_label={`${selectedCrop}___${selectedDisease}`}
              confidence={100}
              lang={language}
              token={token}
            />
          ) : (
            <section className="adv-login-qa-banner">
              <div>
                <h3>💬 {t.qaSectionTitle}</h3>
                <p>{t.advLoginForQaNotice}</p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('/login')}
              >
                {t.navLogin} →
              </button>
            </section>
          )}
        </>
      )}
    </PageTransition>
  );
}
