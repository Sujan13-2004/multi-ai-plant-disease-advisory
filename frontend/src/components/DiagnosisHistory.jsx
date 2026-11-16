import React, { useState, useEffect, useCallback } from 'react';
import './DiagnosisHistory.css';
import { getDiagnosisHistory } from '../services/api';
import {
  translations,
  CROP_NAMES_MAP,
  DISEASE_NAMES_MAP,
} from '../i18n/translations';

export default function DiagnosisHistory({
  token,
  currentUser,
  language = 'en',
  onNavigate,
}) {
  const [historyItems, setHistoryItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [page, setPage] = useState(1);
  const limit = 8;

  const t = translations[language] || translations.en;
  const isKn = language === 'kn';

  // Explicitly reset on user or token change to avoid stale state retention across switches
  useEffect(() => {
    setHistoryItems([]);
    setTotalCount(0);
    setPage(1);
    setErrorMessage(null);
  }, [currentUser?.id, token]);

  const fetchHistory = useCallback(async (targetPage = page) => {
    if (!token) {
      setHistoryItems([]);
      setTotalCount(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMessage(null);
    try {
      const offset = (targetPage - 1) * limit;
      const data = await getDiagnosisHistory(limit, offset, token);
      setHistoryItems(data.items || []);
      setTotalCount(data.total || 0);
    } catch (err) {
      console.error('Failed to load diagnosis history:', err);
      setErrorMessage(err.message || 'Could not retrieve history.');
    } finally {
      setLoading(false);
    }
  }, [token, limit, page]);

  useEffect(() => {
    fetchHistory(page);
  }, [fetchHistory, page]);

  const totalPages = Math.ceil(totalCount / limit) || 1;

  const handlePrevPage = () => {
    if (page > 1) {
      setPage((prev) => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      setPage((prev) => prev + 1);
    }
  };

  const formatConfidence = (val) => {
    if (val === undefined || val === null) return '0.0%';
    const pct = val <= 1.0 ? val * 100 : val;
    return `${pct.toFixed(1)}%`;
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

  // Localize crop and disease labels
  const getLocalizedCrop = (cropName) => {
    if (!cropName) return isKn ? 'ಅಪರಿಚಿತ' : 'Unknown';
    const langMap = isKn ? CROP_NAMES_MAP.kn : CROP_NAMES_MAP.en;
    return langMap[cropName] || cropName;
  };

  const getLocalizedDisease = (diseaseName) => {
    if (!diseaseName) return isKn ? 'ಅಪರಿಚಿತ' : 'Unknown';
    const langMap = isKn ? DISEASE_NAMES_MAP.kn : DISEASE_NAMES_MAP.en;
    return langMap[diseaseName] || diseaseName;
  };

  return (
    <div className="history-container">
      <div className="history-card">
        {/* Header */}
        <div className="history-header">
          <div className="history-header-left">
            <span className="history-badge">
              {currentUser?.full_name ? `👨‍🌾 ${currentUser.full_name}` : 'PRJ-17'} • {t.historyTitle}
            </span>
            <h1 className="history-title">{t.historyTitle}</h1>
            <p className="history-subtitle">{t.historySubtitle}</p>
          </div>

          <div className="history-header-actions">
            <button
              type="button"
              className="history-action-btn btn-secondary"
              onClick={() => onNavigate('/profile')}
            >
              {t.historyBackToProfile}
            </button>
            <button
              type="button"
              className="history-action-btn btn-secondary"
              onClick={() => fetchHistory(page)}
              disabled={loading}
              title={t.historyRefreshBtn}
            >
              {t.historyRefreshBtn}
            </button>
            <button
              type="button"
              className="history-action-btn btn-primary"
              onClick={() => onNavigate('/live-diagnosis')}
            >
              🍃 {t.historyStartBtn}
            </button>
          </div>
        </div>

        {/* Overview Bar */}
        <div className="history-overview-bar">
          <div>
            <span>{t.historyTotalCount}</span>
            <span className="history-count-badge">{totalCount}</span>
          </div>
          <div>
            <span>
              {t.historyPageInfo
                .replace('{current}', page)
                .replace('{total}', totalPages)}
            </span>
          </div>
        </div>

        {/* Content Body */}
        {loading ? (
          <div className="history-loading-state">
            <div className="loading-spinner" />
            <p>{t.historyLoading}</p>
          </div>
        ) : errorMessage ? (
          <div className="history-error-state">
            <div className="state-icon">⚠️</div>
            <h3 className="error-title">{t.historyErrorTitle}</h3>
            <p className="error-desc">{errorMessage}</p>
            <button
              type="button"
              className="history-action-btn btn-primary"
              onClick={() => fetchHistory(page)}
            >
              {t.historyRetryBtn}
            </button>
          </div>
        ) : historyItems.length === 0 ? (
          <div className="history-empty-state">
            <div className="state-icon">📋</div>
            <h3 className="empty-title">{t.historyEmptyTitle}</h3>
            <p className="empty-desc">{t.historyEmptyDesc}</p>
            <button
              type="button"
              className="history-action-btn btn-primary"
              onClick={() => onNavigate('/live-diagnosis')}
            >
              🍃 {t.historyStartBtn} →
            </button>
          </div>
        ) : (
          <>
            <div className="history-table-wrapper">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>{t.historyColCrop}</th>
                    <th>{t.historyColDisease}</th>
                    <th>{t.historyColStatus}</th>
                    <th>{t.historyColConfidence}</th>
                    <th>{t.historyColImages}</th>
                    <th>{t.historyColDate}</th>
                  </tr>
                </thead>
                <tbody>
                  {historyItems.map((item) => {
                    const isHealthy =
                      item.is_healthy ||
                      item.disease_name?.toLowerCase().includes('healthy') ||
                      item.prediction_result?.toLowerCase() === 'healthy';
                    const confVal = item.confidence || 0;
                    const confClass =
                      confVal >= 0.85 ? 'high' : confVal >= 0.65 ? 'medium' : 'low';

                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="crop-cell">
                            <span className="crop-icon">🌿</span>
                            <span>{getLocalizedCrop(item.crop_name)}</span>
                          </div>
                        </td>
                        <td>
                          <span className="disease-name-text">
                            {getLocalizedDisease(item.disease_name)}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`status-badge ${
                              isHealthy ? 'healthy' : 'diseased'
                            }`}
                          >
                            {isHealthy ? '● ' + t.historyStatusHealthy : '▲ ' + t.historyStatusDiseased}
                          </span>
                        </td>
                        <td>
                          <div className="confidence-meter">
                            <div className="confidence-bar-bg">
                              <div
                                className={`confidence-bar-fill ${confClass}`}
                                style={{
                                  width: `${Math.min(100, Math.max(5, (confVal <= 1 ? confVal * 100 : confVal)))}%`,
                                }}
                              />
                            </div>
                            <span className="confidence-value">
                              {formatConfidence(confVal)}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="images-badge">
                            📷 {item.image_count || 1}
                          </span>
                        </td>
                        <td>
                          <span className="date-text">
                            {formatDate(item.created_at)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="history-pagination">
                <button
                  type="button"
                  className="pagination-btn"
                  onClick={handlePrevPage}
                  disabled={page <= 1}
                >
                  {t.historyPrevBtn}
                </button>
                <span className="pagination-info">
                  {t.historyPageInfo
                    .replace('{current}', page)
                    .replace('{total}', totalPages)}
                </span>
                <button
                  type="button"
                  className="pagination-btn"
                  onClick={handleNextPage}
                  disabled={page >= totalPages}
                >
                  {t.historyNextBtn}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
