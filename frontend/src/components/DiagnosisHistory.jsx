import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Download,
  RefreshCw,
  Microscope,
  ArrowLeft,
  AlertTriangle,
  History,
  Eye,
  X,
} from 'lucide-react';
import './DiagnosisHistory.css';
import { getDiagnosisHistory, generateAdvisory } from '../services/api';
import {
  translations,
  CROP_OPTIONS,
  DISEASE_NAMES_MAP,
  canonicalizeCropKey,
  canonicalizeDiseaseKey,
  getCropThumbnail,
  localizeCropName,
  localizeDiseaseName,
} from '../i18n/translations';
import {
  PageTransition,
  AnimatedProgressBar,
  SkeletonBlock,
} from './MotionPrimitives';
import AdvisoryResponseRenderer from './AdvisoryResponseRenderer';

export default function DiagnosisHistory({
  token,
  currentUser,
  language = 'en',
  onNavigate,
  onNotify,
}) {
  const [historyItems, setHistoryItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [page, setPage] = useState(1);

  const [searchTerm, setSearchTerm] = useState('');
  const [cropFilter, setCropFilter] = useState('ALL');
  const [diseaseFilter, setDiseaseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [filterRefMs, setFilterRefMs] = useState(() => Date.now());

  // Detail modal state
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [recordAdvisory, setRecordAdvisory] = useState(null);
  const [loadingRecordAdv, setLoadingRecordAdv] = useState(false);

  const limit = 8;
  const isFiltered =
    searchTerm.trim().length > 0 ||
    cropFilter !== 'ALL' ||
    diseaseFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    dateFilter !== 'ALL';

  const t = translations[language] || translations.en;
  const isKn = language === 'kn';

  const fetchHistory = useCallback(
    async (targetPage = 1, loadFullSet = false) => {
      if (!token) {
        setHistoryItems([]);
        setTotalCount(0);
        setLoading(false);
        return;
      }
      setLoading(true);
      setErrorMessage(null);
      try {
        const reqLimit = loadFullSet ? 100 : limit;
        const offset = loadFullSet ? 0 : (targetPage - 1) * limit;
        const data = await getDiagnosisHistory(reqLimit, offset, token);
        setHistoryItems(data.items || []);
        setTotalCount(data.total || 0);
      } catch (err) {
        console.error('Failed to load diagnosis history:', err);
        setErrorMessage(err.message || 'Could not retrieve history.');
      } finally {
        setLoading(false);
      }
    },
    [token, limit]
  );

  useEffect(() => {
    void fetchHistory(isFiltered ? 1 : page, isFiltered);
  }, [fetchHistory, page, isFiltered, currentUser?.id]);

  // Escape closes details modal cleanly
  useEffect(() => {
    const onKey = (ev) => {
      if (ev.key === 'Escape' && selectedRecord) {
        setSelectedRecord(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedRecord]);

  const handleOpenDetails = async (item) => {
    setSelectedRecord(item);
    setRecordAdvisory(null);
    setLoadingRecordAdv(true);
    try {
      const cropClean = String(item.crop_name || 'Tomato').trim();
      const diseaseClean = String(item.disease_name || 'healthy').trim();
      const label = `${cropClean}___${diseaseClean.replace(/\s+/g, '_')}`;
      const res = await generateAdvisory(cropClean, diseaseClean, label, language);
      setRecordAdvisory(res);
    } catch {
      setRecordAdvisory(null);
    } finally {
      setLoadingRecordAdv(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return historyItems.filter((item) => {
      const isHealthy =
        item.is_healthy ||
        item.disease_name?.toLowerCase().includes('healthy') ||
        item.prediction_result?.toLowerCase() === 'healthy';

      if (statusFilter === 'HEALTHY' && !isHealthy) return false;
      if (statusFilter === 'DISEASED' && isHealthy) return false;
      if (
        cropFilter !== 'ALL' &&
        canonicalizeCropKey(item.crop_name) !== canonicalizeCropKey(cropFilter)
      ) {
        return false;
      }

      if (
        diseaseFilter !== 'ALL' &&
        canonicalizeDiseaseKey(item.disease_name) !== diseaseFilter
      ) {
        return false;
      }

      if (dateFilter !== 'ALL' && item.created_at) {
        const recMs = new Date(item.created_at).getTime();
        if (!Number.isNaN(recMs)) {
          const diffDays = (filterRefMs - recMs) / (1000 * 60 * 60 * 24);
          if (dateFilter === 'TODAY' && diffDays > 1) return false;
          if (dateFilter === 'WEEK' && diffDays > 7) return false;
          if (dateFilter === 'MONTH' && diffDays > 30) return false;
        }
      }

      if (q) {
        const cEn = (item.crop_name || '').toLowerCase();
        const cKn = localizeCropName(item.crop_name, 'kn').toLowerCase();
        const dEn = (item.disease_name || '').toLowerCase();
        const dKn = localizeDiseaseName(item.disease_name, 'kn').toLowerCase();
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
  }, [historyItems, searchTerm, cropFilter, diseaseFilter, statusFilter, dateFilter, filterRefMs]);

  const displayedTotal = isFiltered ? filteredItems.length : totalCount;
  const totalPages = Math.max(1, Math.ceil(displayedTotal / limit));
  const safePage = Math.min(page, totalPages);

  const visibleRows = isFiltered
    ? filteredItems.slice((safePage - 1) * limit, safePage * limit)
    : filteredItems;

  const formatConfidence = (val) => {
    if (val === undefined || val === null) return 0;
    return val <= 1.0 ? val * 100 : val;
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(isKn ? 'kn-IN' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const handleExportCsv = () => {
    const rowsToExport = isFiltered ? filteredItems : historyItems;
    if (!rowsToExport.length) return;

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const headers = [
      'ID',
      'Crop',
      'Disease',
      'Status',
      'Confidence (%)',
      'Images',
      'Language',
      'Date',
    ];
    const lines = [
      headers.join(','),
      ...rowsToExport.map((item) => {
        const isHealthy =
          item.is_healthy ||
          item.disease_name?.toLowerCase().includes('healthy') ||
          item.prediction_result?.toLowerCase() === 'healthy';
        return [
          escapeCsv(item.id),
          escapeCsv(item.crop_name),
          escapeCsv(item.disease_name),
          escapeCsv(isHealthy ? 'Healthy' : 'Diseased'),
          escapeCsv(formatConfidence(item.confidence).toFixed(2)),
          escapeCsv(item.image_count || 1),
          escapeCsv(item.preferred_language || 'en'),
          escapeCsv(item.created_at),
        ].join(',');
      }),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'plantai_diagnosis_history.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (onNotify) {
      onNotify(t.toastCsvExported, 'success');
    }
  };

  return (
    <PageTransition className="history-container">
      <div className="history-card">
        <div className="history-header">
          <div className="history-header-left">
            <span className="history-badge">
              <History size={13} />{' '}
              {currentUser?.full_name || t.navFarmerProfile} &bull; {t.historyTitle}
            </span>
            <h1 className="history-title">{t.historyTitle}</h1>
            <p className="history-subtitle">{t.historySubtitle}</p>
          </div>

          <div className="history-header-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('/profile')}
            >
              <ArrowLeft size={15} />
              <span>{t.navFarmerProfile}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleExportCsv}
              disabled={loading || visibleRows.length === 0}
            >
              <Download size={15} />
              <span>{t.historyExportCsv}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => fetchHistory(safePage, isFiltered)}
              disabled={loading}
            >
              <RefreshCw size={15} />
              <span>{t.historyRetryBtn}</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('/live-diagnosis')}
            >
              <Microscope size={16} />
              <span>{t.historyStartBtn}</span>
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="history-filters-bar">
          <div className="history-search-box">
            <Search size={16} />
            <input
              type="search"
              value={searchTerm}
              placeholder={t.historySearchPlaceholder}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              aria-label={t.historySearchPlaceholder}
            />
          </div>

          <select
            className="history-filter-select"
            value={cropFilter}
            onChange={(e) => {
              setCropFilter(e.target.value);
              setPage(1);
            }}
            aria-label={t.historyColCrop}
          >
            <option value="ALL">{t.historyFilterAllCrops}</option>
            {CROP_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {isKn ? c.labelKn : c.labelEn}
              </option>
            ))}
          </select>

          <select
            className="history-filter-select"
            value={diseaseFilter}
            onChange={(e) => {
              setDiseaseFilter(e.target.value);
              setPage(1);
            }}
            aria-label={t.historyColDisease}
          >
            <option value="ALL">{t.historyFilterAllDiseases}</option>
            {Object.keys(DISEASE_NAMES_MAP.en).map((dKey) => (
              <option key={dKey} value={dKey}>
                {localizeDiseaseName(dKey, language)}
              </option>
            ))}
          </select>

          <select
            className="history-filter-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label={t.historyColStatus}
          >
            <option value="ALL">{t.historyFilterAllStatus}</option>
            <option value="HEALTHY">{t.historyStatusHealthy}</option>
            <option value="DISEASED">{t.historyStatusDiseased}</option>
          </select>

          <select
            className="history-filter-select"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setFilterRefMs(Date.now());
              setPage(1);
            }}
            aria-label={t.historyColDate}
          >
            <option value="ALL">{t.historyFilterAllDates}</option>
            <option value="TODAY">{t.historyFilterToday}</option>
            <option value="WEEK">{t.historyFilter7Days}</option>
            <option value="MONTH">{t.historyFilter30Days}</option>
          </select>
        </div>

        {/* Overview Bar */}
        <div className="history-overview-bar">
          <div>
            <span>{t.historyTotalCount} </span>
            <span className="history-count-badge">{displayedTotal}</span>
          </div>
          <div>
            <span>
              {t.historyPageInfo
                .replace('{current}', safePage)
                .replace('{total}', totalPages)}
            </span>
          </div>
        </div>

        {loading ? (
          <SkeletonBlock rows={5} height={52} />
        ) : errorMessage ? (
          <div className="history-error-state">
            <AlertTriangle size={28} />
            <h3 className="error-title">{t.historyErrorTitle}</h3>
            <p className="error-desc">{errorMessage}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => fetchHistory(safePage, isFiltered)}
            >
              {t.historyRetryBtn}
            </button>
          </div>
        ) : visibleRows.length === 0 ? (
          <div className="history-empty-state">
            <div className="state-icon">📋</div>
            <h3 className="empty-title">
              {isFiltered ? t.historyNoFilterMatch : t.historyEmptyTitle}
            </h3>
            <p className="empty-desc">{isFiltered ? '' : t.historyEmptyDesc}</p>
            {!isFiltered && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('/live-diagnosis')}
              >
                <Microscope size={16} />
                <span>{t.historyStartBtn}</span>
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="history-table-wrapper">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>{t.historyColImage}</th>
                    <th>{t.historyColCrop}</th>
                    <th>{t.historyColDisease}</th>
                    <th>{t.historyColConfidence}</th>
                    <th>{t.historyColDate}</th>
                    <th>{t.historyColStatus}</th>
                    <th>{t.historyColActions}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((item) => {
                    const isHealthy =
                      item.is_healthy ||
                      item.disease_name?.toLowerCase().includes('healthy') ||
                      item.prediction_result?.toLowerCase() === 'healthy';
                    const confPct = formatConfidence(item.confidence);

                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="history-thumb-cell">
                            <img
                              src={getCropThumbnail(item.crop_name)}
                              alt={localizeCropName(item.crop_name, language)}
                              className="history-row-thumb"
                            />
                            <span className="images-badge">
                              {item.image_count || 1}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="crop-cell">
                            <span className="crop-dot" />
                            <strong>
                              {localizeCropName(item.crop_name, language)}
                            </strong>
                          </div>
                        </td>
                        <td>
                          <span className="disease-name-text">
                            {localizeDiseaseName(item.disease_name, language)}
                          </span>
                        </td>
                        <td>
                          <div className="confidence-meter">
                            <div className="confidence-bar-wrap">
                              <AnimatedProgressBar
                                percentage={confPct}
                                height={7}
                                barClassName={confPct < 65 ? 'bar-amber' : ''}
                              />
                            </div>
                            <span className="confidence-value">
                              {confPct.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="date-text">
                            {formatDate(item.created_at)}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`status-badge ${
                              isHealthy ? 'healthy' : 'diseased'
                            }`}
                          >
                            {isHealthy
                              ? `● ${t.historyStatusHealthy}`
                              : `▲ ${t.historyStatusDiseased}`}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-view-details"
                            onClick={() => handleOpenDetails(item)}
                          >
                            <Eye size={14} />
                            <span>{t.historyViewDetailsBtn}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="history-pagination">
                <button
                  type="button"
                  className="pagination-btn"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                >
                  {t.historyPrevBtn}
                </button>
                <span className="pagination-info">
                  {t.historyPageInfo
                    .replace('{current}', safePage)
                    .replace('{total}', totalPages)}
                </span>
                <button
                  type="button"
                  className="pagination-btn"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                >
                  {t.historyNextBtn}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Record Details + Live Curated Advisory Modal */}
      <AnimatePresence>
        {selectedRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="history-modal-backdrop"
            onClick={() => setSelectedRecord(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="history-modal-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="history-modal-heading"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="history-modal-head">
                <div>
                  <span className="history-badge">ID #{selectedRecord.id}</span>
                  <h2 id="history-modal-heading">{t.historyModalTitle}</h2>
                </div>
                <button
                  type="button"
                  className="history-modal-close"
                  onClick={() => setSelectedRecord(null)}
                  aria-label={t.historyModalCloseBtn}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="history-modal-meta-grid">
                <div>
                  <span>{t.historyColCrop}</span>
                  <strong>{localizeCropName(selectedRecord.crop_name, language)}</strong>
                </div>
                <div>
                  <span>{t.historyColDisease}</span>
                  <strong>{localizeDiseaseName(selectedRecord.disease_name, language)}</strong>
                </div>
                <div>
                  <span>{t.historyColConfidence}</span>
                  <strong>{formatConfidence(selectedRecord.confidence).toFixed(2)}%</strong>
                </div>
                <div>
                  <span>{t.historyColDate}</span>
                  <strong>{formatDate(selectedRecord.created_at)}</strong>
                </div>
              </div>

              <div className="history-modal-adv-body">
                {loadingRecordAdv ? (
                  <SkeletonBlock rows={3} height={60} />
                ) : recordAdvisory ? (
                  <AdvisoryResponseRenderer
                    advisoryData={recordAdvisory}
                    crop={localizeCropName(selectedRecord.crop_name, language)}
                    disease={localizeDiseaseName(selectedRecord.disease_name, language)}
                    language={language}
                    layout="stack"
                    showSafetyNotice={true}
                    safetyNoticeText={
                      recordAdvisory.safety_notice_localized ||
                      recordAdvisory.safety_notice
                    }
                  />
                ) : null}
              </div>

              <div className="history-modal-foot">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedRecord(null)}
                >
                  {t.historyModalCloseBtn}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setSelectedRecord(null);
                    onNavigate('/live-diagnosis');
                  }}
                >
                  <Microscope size={16} />
                  <span>{t.historyStartBtn}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
