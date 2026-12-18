import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Microscope,
  History,
  FileText,
  Printer,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Layers,
  Image as ImageIcon,
  ScanLine,
} from 'lucide-react';
import ImageUploader from './ImageUploader';
import { VoiceInput, VoiceOutput } from './VoiceAssistant';
import InteractiveQA from './InteractiveQA';
import HelpSupportSection from './HelpSupportSection';
import AdvisoryResponseRenderer from './AdvisoryResponseRenderer';
import {
  PageTransition,
  AnimatedCounter,
  AnimatedProgressBar,
  SkeletonBlock,
} from './MotionPrimitives';
import {
  translations,
  localizeCropName,
  localizeDiseaseName,
} from '../i18n/translations';
import { predictPipeline } from '../services/api';
import { downloadDiagnosisPdfReport } from '../utils/pdfReportGenerator';
import './LiveDiagnosis.css';

export default function LiveDiagnosis({
  globalLang = 'en',
  onNavigate,
  currentUser,
  token,
  initialMode = 'single',
  onBackdropChange,
}) {
  const lang = globalLang;
  const [images, setImages] = useState([]);
  const [diagnosisMode, setDiagnosisMode] = useState(
    initialMode === 'compare' ? 'compare' : 'single'
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedImageTab, setSelectedImageTab] = useState(0);
  const [resultSectionTab, setResultSectionTab] = useState('overview'); // 'overview' | 'symptoms' | 'causes' | 'treatment' | 'prevention' | 'organic' | 'pipeline' | 'all'
  const [, setVoiceTranscript] = useState('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const t = translations[lang] || translations.en;

  useEffect(() => {
    if (initialMode === 'compare' || initialMode === 'single') {
      setDiagnosisMode(initialMode);
    }
  }, [initialMode]);

  useEffect(() => {
    if (!onBackdropChange) return;
    if (analysisResult) {
      onBackdropChange('/images/bg-diagnosis-result.jpg');
    } else if (diagnosisMode === 'compare') {
      onBackdropChange('/images/bg-multi-compare.jpg');
    } else {
      onBackdropChange('/images/bg-live-diagnosis.jpg');
    }
  }, [analysisResult, diagnosisMode, onBackdropChange]);

  const handleAnalyze = async () => {
    if (images.length === 0) {
      setErrorMessage(t.errorNoImages);
      return;
    }

    setErrorMessage(null);
    setIsAnalyzing(true);
    setActiveStep(1);

    const stepInterval = setInterval(() => {
      setActiveStep((prev) => (prev < 7 ? prev + 1 : prev));
    }, 450);

    try {
      const fileObjects = images.map((img) => img.file);
      const result = await predictPipeline(fileObjects, '', lang, token);
      clearInterval(stepInterval);
      setActiveStep(7);
      setAnalysisResult(result);
      setSelectedImageTab(0);
      setResultSectionTab('overview');
    } catch (err) {
      clearInterval(stepInterval);
      setErrorMessage(err.message || 'An error occurred during pipeline analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    images.forEach((img) => {
      if (img.preview) URL.revokeObjectURL(img.preview);
    });
    setImages([]);
    setAnalysisResult(null);
    setErrorMessage(null);
    setActiveStep(0);
    setSelectedImageTab(0);
    setResultSectionTab('all');
    setVoiceTranscript('');
  };

  const handleDownloadPdf = async () => {
    if (!analysisResult || isExportingPdf) return;
    setErrorMessage(null);
    setIsExportingPdf(true);
    try {
      await downloadDiagnosisPdfReport({
        analysisResult,
        language: lang,
        images,
        farmerName: currentUser?.full_name || '',
      });
    } catch (err) {
      console.error('PDF generation failed:', err);
      setErrorMessage(t.pdfDownloadError || 'Unable to generate PDF report.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const toPct = (val) => {
    if (val === undefined || val === null) return 0;
    return val <= 1.0 ? val * 100 : val;
  };

  const formatConfidence = (val) => `${toPct(val).toFixed(2)}%`;

  // Extract localized bundle
  const activeBundle = analysisResult?.translations?.[lang] || null;
  const decision = activeBundle?.decision || analysisResult?.decision || {};
  const advisory = activeBundle?.advisory || analysisResult?.advisory || {};
  const multiComp = analysisResult?.multi_image_comparison || {};
  const perImageEvals = analysisResult?.per_image_evaluations || [];
  const primaryPrediction = perImageEvals[0]?.prediction || {};
  const top5 = primaryPrediction?.top_5_predictions || [];

  const confidenceScore =
    decision.confidence_level !== undefined
      ? decision.confidence_level
      : decision.confidence !== undefined
      ? decision.confidence
      : primaryPrediction.confidence !== undefined
      ? primaryPrediction.confidence
      : 0;

  const confidencePct = Math.min(100, toPct(confidenceScore));

  const uncertaintyRaw = (decision?.uncertainty_level || 'low').toLowerCase();
  const needsReupload = Boolean(
    decision.needs_reupload ||
      decision.decision === 'request_another_image' ||
      decision.decision === 'uncertain_result'
  );
  const isUncertainOrWarning =
    needsReupload || uncertaintyRaw === 'moderate' || uncertaintyRaw === 'high';
  const isReuploadOnly = decision.decision === 'request_another_image';

  const currentCrop = isReuploadOnly
    ? t.reuploadHeroCrop
    : activeBundle?.crop ||
      (lang === 'kn'
        ? decision.crop_localized || localizeCropName(decision.crop, 'kn')
        : decision.crop_localized || localizeCropName(decision.crop, 'en'));

  const currentDisease = isReuploadOnly
    ? t.reuploadHeroTitle
    : activeBundle?.disease ||
      (lang === 'kn'
        ? decision.disease_category_localized ||
          localizeDiseaseName(decision.disease_category, 'kn', decision.plantvillage_label)
        : decision.disease_category_localized ||
          localizeDiseaseName(decision.disease_category, 'en', decision.plantvillage_label));

  const currentUncertainty =
    activeBundle?.uncertainty ||
    (lang === 'kn'
      ? decision.uncertainty_level_localized || t.uncertaintyLow
      : decision.uncertainty_level
      ? decision.uncertainty_level.charAt(0).toUpperCase() +
        decision.uncertainty_level.slice(1).toLowerCase()
      : t.uncertaintyLow);

  const currentReasoning =
    activeBundle?.reasoning ||
    (lang === 'kn' ? decision.reasoning_localized : decision.reasoning) ||
    decision.final_conclusion ||
    t.decisionReasoning;

  const uncertaintyClass =
    uncertaintyRaw === 'high'
      ? 'uncertainty-high'
      : uncertaintyRaw === 'moderate'
      ? 'uncertainty-mod'
      : 'uncertainty-low';

  const speechAdvisoryData = {
    crop: currentCrop,
    disease: currentDisease,
    confidence: confidencePct.toFixed(1),
    reasoning: currentReasoning,
    causes_and_conditions: advisory.causes_and_conditions,
    spread_and_transmission: advisory.spread_and_transmission,
    symptoms: advisory.symptoms,
    cultural_management: advisory.cultural_management,
    organic_biological_methods: advisory.organic_biological_methods,
    preventative_measures: advisory.preventative_measures,
    expert_guidance: advisory.expert_consultation_guidance,
    safety_notice: advisory.safety_notice_localized || advisory.safety_notice || t.safetyPolicyText,
  };

  const currentEvaluation = perImageEvals[selectedImageTab] || perImageEvals[0] || {};
  const currentQuality = currentEvaluation.quality || {};
  const currentMetrics = currentQuality.metrics || {};
  const currentFeatures = currentEvaluation.features || {};
  const currentColor = currentFeatures.color_statistics || {};
  const currentTexture = currentFeatures.texture_statistics || {};

  const blurScore =
    currentMetrics.blur_score ?? currentQuality.laplacian_variance ?? 'N/A';
  const brightnessVal =
    currentMetrics.brightness ?? currentQuality.brightness ?? 'N/A';
  const contrastVal =
    currentMetrics.contrast ?? currentQuality.contrast ?? 'N/A';

  const lesionRatioVal =
    currentFeatures.estimated_lesion_area_pct !== undefined
      ? `${Number(currentFeatures.estimated_lesion_area_pct).toFixed(1)}%`
      : currentFeatures.estimated_lesion_area_ratio !== undefined
      ? `${(currentFeatures.estimated_lesion_area_ratio * 100).toFixed(1)}%`
      : 'N/A';

  const chlorosisVal =
    currentColor.chlorosis_index !== undefined
      ? Number(currentColor.chlorosis_index).toFixed(2)
      : currentFeatures.chlorosis_index !== undefined
      ? Number(currentFeatures.chlorosis_index).toFixed(2)
      : 'N/A';

  const textureContrastVal =
    currentTexture.contrast_energy !== undefined
      ? Number(currentTexture.contrast_energy).toFixed(2)
      : currentFeatures.texture_contrast !== undefined
      ? Number(currentFeatures.texture_contrast).toFixed(2)
      : 'N/A';

  const textureHomogeneityVal =
    currentTexture.homogeneity !== undefined
      ? Number(currentTexture.homogeneity).toFixed(2)
      : 'N/A';

  const getAgreementLevelText = (status) => {
    switch (status) {
      case 'strong_agreement':
        return t.agreementStrong;
      case 'single_image_baseline':
        return t.agreementBaseline;
      case 'partial_agreement':
        return t.agreementPartial;
      case 'conflict':
        return t.agreementConflict;
      default:
        return status || t.agreementBaseline;
    }
  };

  const getConsensusNotesText = (comp) => {
    if (comp.status === 'strong_agreement') return t.consensusConsolidated;
    if (comp.status === 'single_image_baseline') return t.consensusBaselineNote;
    return comp.summary || comp.notes || t.consensusConsolidated;
  };

  const getQualityStatusText = (status) => {
    if (status === 'usable') return t.sharpnessUsable;
    if (status === 'enhanced') return t.sharpnessEnhanced;
    return t.sharpnessUnusable;
  };

  const stepLabels = [
    t.progressStep1,
    t.progressStep2,
    t.progressStep3,
    t.progressStep4,
    t.progressStep5,
    t.progressStep6,
    t.progressStep7,
  ];

  const resultTabs = [
    { key: 'overview', label: t.resTabOverview },
    { key: 'treatment', label: t.resTabTreatment },
    { key: 'prevention', label: t.resTabPrevention },
    { key: 'symptoms', label: t.resTabSymptoms },
    { key: 'causes', label: t.resTabCauses },
    { key: 'organic', label: t.resTabOrganic },
    { key: 'pipeline', label: t.resTabPipeline },
    { key: 'all', label: t.resTabAll },
  ];

  const getTabFilterKeys = () => {
    switch (resultSectionTab) {
      case 'overview':
        return ['overview', 'safety_warning'];
      case 'symptoms':
        return ['symptoms'];
      case 'causes':
        return ['causes_pathogen', 'spread'];
      case 'treatment':
        return ['management', 'kvk', 'safety_warning'];
      case 'prevention':
        return ['prevention', 'safety_warning'];
      case 'organic':
        return ['organic', 'safety_warning'];
      default:
        return null;
    }
  };

  return (
    <PageTransition className="live-diagnosis-container">
      {/* Clean Light Page Header + Mode Switcher (Reference Panels 5 & 7) */}
      <header className="diagnosis-header-row">
        <div>
          <h1 className="header-title">
            {diagnosisMode === 'compare' && !analysisResult
              ? t.compareTitle
              : t.headerTitle}
          </h1>
          <p className="header-subtitle">
            {diagnosisMode === 'compare' && !analysisResult
              ? t.compareSubtitle
              : t.headerSubtitle}
          </p>
        </div>

        {!analysisResult && (
          <div className="diag-mode-switch" role="tablist" aria-label="Diagnosis Mode">
            <button
              type="button"
              role="tab"
              aria-selected={diagnosisMode === 'single'}
              className={`diag-mode-btn ${diagnosisMode === 'single' ? 'active' : ''}`}
              onClick={() => setDiagnosisMode('single')}
              disabled={isAnalyzing}
            >
              <Microscope size={15} />
              <span>{t.diagModeSingle}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={diagnosisMode === 'compare'}
              className={`diag-mode-btn ${diagnosisMode === 'compare' ? 'active' : ''}`}
              onClick={() => setDiagnosisMode('compare')}
              disabled={isAnalyzing}
            >
              <Layers size={15} />
              <span>{t.diagModeCompare}</span>
            </button>
          </div>
        )}
      </header>

      {/* Input / Upload + Live Leaf Scanner / Multi-Image Stage (Panels 5 & 7 Reference) */}
      {!analysisResult && (
        <div
          className={`diagnosis-stage-layout ${
            diagnosisMode === 'compare' ? 'compare-board-split' : ''
          }`}
        >
          <div className="diagnosis-stage-left">
            <ImageUploader
              images={images}
              onImagesChange={setImages}
              maxImages={3}
              lang={lang}
              disabled={isAnalyzing}
              isScanning={isAnalyzing}
              mode={diagnosisMode === 'compare' ? 'comparison' : 'single'}
            />

            {diagnosisMode === 'single' && (
              <VoiceInput
                lang={lang}
                onTranscriptChange={setVoiceTranscript}
                disabled={isAnalyzing}
              />
            )}

            <div className="controls-row controls-row-action">
              <motion.button
                type="button"
                whileHover={{ scale: isAnalyzing || images.length === 0 ? 1 : 1.01 }}
                whileTap={{ scale: isAnalyzing || images.length === 0 ? 1 : 0.99 }}
                className="btn btn-primary btn-submit-pipeline"
                onClick={handleAnalyze}
                disabled={isAnalyzing || images.length === 0}
              >
                {isAnalyzing ? (
                  <>
                    <span className="spinner" />
                    <span>{t.btnAnalyzing}</span>
                  </>
                ) : diagnosisMode === 'compare' ? (
                  <>
                    <Layers size={18} />
                    <span>{t.compareBtnRun}</span>
                  </>
                ) : (
                  <>
                    <Microscope size={18} />
                    <span>{t.btnAnalyze}</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>

          {/* Live Leaf AI Inspection Viewfinder OR Comparison Preview Panel (Panels 5 & 7 Right Pane) */}
          {diagnosisMode === 'single' ? (
            <aside className="diagnosis-stage-right" aria-label={t.homeAiScanVisualLabel}>
              <div className={`live-scanner-stage-card ${isAnalyzing ? 'scanning' : ''}`}>
                <div className="scanner-card-head">
                  <span className="scanner-chip">
                    <ScanLine size={14} /> {t.homeAiScanVisualLabel}
                  </span>
                  <span className="scanner-count">
                    {images.length} / 3 {t.imagesWord}
                  </span>
                </div>

                <div className="scanner-viewport">
                  {images[0]?.preview ? (
                    <img
                      src={images[0].preview}
                      alt="Uploaded primary foliage"
                      className="scanner-viewport-photo"
                    />
                  ) : (
                    <img
                      src="/images/leaf-diseased-scan.jpg"
                      alt="Leaf scanner standby guide showing spotted leaf macro"
                      className="scanner-viewport-photo standby"
                    />
                  )}
                  <div className="scanner-brackets" aria-hidden="true" />
                  {isAnalyzing && <div className="scanner-laser-line" aria-hidden="true" />}

                  <div className="scanner-viewport-caption">
                    {isAnalyzing
                      ? t.aiScanningLabel
                      : images[0]
                      ? `${images[0].name} • ${
                          images[0].width ? `${images[0].width}×${images[0].height}px` : images[0].size
                        }`
                      : t.dragDropText}
                  </div>
                </div>

                {images.length > 0 && (
                  <div className="scanner-slots-summary">
                    {images.map((im, i) => (
                      <div key={im.id} className="scanner-slot-row">
                        <span>
                          {t.imageTabPrefix} {i + 1}
                        </span>
                        <strong>
                          {im.width && im.height
                            ? `${im.width}×${im.height}`
                            : im.size}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          ) : (
            <aside className="diagnosis-stage-right" aria-label={t.comparePreviewPlaceholder}>
              <div className={`live-scanner-stage-card ${isAnalyzing ? 'scanning' : ''}`}>
                <div className="scanner-card-head">
                  <span className="scanner-chip">
                    <Layers size={14} /> {t.comparePreviewPlaceholder}
                  </span>
                  <span className="scanner-count">
                    {images.length} / 3 {t.imagesWord}
                  </span>
                </div>

                <p className="compare-preview-hint">{t.compareWaitingHint}</p>

                <div className="compare-standby-bars">
                  {[0, 1, 2].map((slotIdx) => {
                    const im = images[slotIdx];
                    return (
                      <div key={slotIdx} className="compare-standby-row">
                        <div className="csr-top">
                          <span>
                            {t.imageTabPrefix} {slotIdx + 1}
                          </span>
                          <strong className={im ? 'ready' : ''}>
                            {im ? im.name : '—'}
                          </strong>
                        </div>
                        <AnimatedProgressBar
                          percentage={isAnalyzing ? 65 : im ? 100 : 0}
                          height={7}
                          barClassName={im ? '' : 'bar-muted'}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>
          )}

          <div className="diagnosis-stage-full">
            <AnimatePresence>
              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="error-alert"
                  role="alert"
                >
                  <AlertTriangle size={18} />
                  <p>{errorMessage}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="pipeline-progress-box"
              >
                <div className="progress-head-row">
                  <h4 className="progress-title">{t.progressTitle}</h4>
                  <span className="progress-step-badge">{activeStep} / 7</span>
                </div>
                <AnimatedProgressBar
                  percentage={(activeStep / 7) * 100}
                  height={8}
                  className="progress-top-bar"
                />
                <ul className="progress-steps-list">
                  {stepLabels.map((label, idx) => {
                    const num = idx + 1;
                    const done = activeStep > num;
                    const active = activeStep >= num;
                    return (
                      <li key={num} className={active ? 'step-active' : ''}>
                        <span className="step-check-dot">
                          {done ? <CheckCircle2 size={15} /> : num}
                        </span>
                        <span>{label}</span>
                      </li>
                    );
                  })}
                </ul>
                <SkeletonBlock rows={2} height={38} />
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* Results View (Panels 6 & 7 Reference) */}
      {analysisResult && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="results-container"
        >
          {/* Action Bar */}
          <div className="results-action-bar">
            <div>
              <h2 className="results-heading">{t.resultsTitle}</h2>
              <p className="results-subheading">{t.resultsSubtitle}</p>
            </div>
            <div className="action-buttons-group">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate('/history')}
              >
                <History size={16} />
                <span>{t.historyTitle}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => window.print()}
              >
                <Printer size={16} />
                <span>Print</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleDownloadPdf}
                disabled={isExportingPdf}
              >
                <FileText size={16} />
                <span>
                  {isExportingPdf ? t.btnDownloadingPdf : t.btnDownloadPdf}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleReset}
              >
                <RotateCcw size={16} />
                <span>{t.btnAnalyzeAnother}</span>
              </button>
            </div>
          </div>

          {isUncertainOrWarning && (
            <div className="uncertainty-warning-banner" role="alert">
              <ShieldAlert size={20} />
              <div>
                <strong>{currentUncertainty}</strong>
                <p>{t.reuploadWarningBanner}</p>
              </div>
            </div>
          )}

          {/* Voice Output Reader */}
          <VoiceOutput lang={lang} advisoryData={speechAdvisoryData} />

          {/* Hero Decision Card */}
          <section className="hero-decision-card">
            <div className="hero-leaf-preview-col">
              {images[0]?.preview ? (
                <img
                  src={images[selectedImageTab]?.preview || images[0].preview}
                  alt={`${currentCrop} leaf sample`}
                  className="hero-uploaded-leaf-img"
                />
              ) : (
                <div className="hero-leaf-placeholder">
                  <ImageIcon size={32} />
                </div>
              )}
              {images.length > 1 && (
                <div className="hero-thumb-strip">
                  {images.map((im, i) => (
                    <button
                      key={im.id}
                      type="button"
                      className={`hero-thumb-btn ${
                        selectedImageTab === i ? 'active' : ''
                      }`}
                      onClick={() => setSelectedImageTab(i)}
                    >
                      <img src={im.preview} alt={`Angle ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hero-left">
              <span className="hero-badge">
                <CheckCircle2 size={13} /> {t.decisionHeroTitle}
              </span>
              <h2 className="hero-diagnosis-title">
                {currentCrop} &bull;{' '}
                <span className="disease-name">{currentDisease}</span>
              </h2>
              <p className="hero-label-sub">
                {(decision.plantvillage_label || primaryPrediction.plantvillage_label) &&
                  !isReuploadOnly && (
                    <code>
                      {decision.plantvillage_label || primaryPrediction.plantvillage_label}
                    </code>
                  )}
                <span className="pathogen-tag">
                  {isReuploadOnly
                    ? t.reuploadStatus
                    : decision.decision === 'uncertain_result'
                    ? t.uncertainStatus
                    : primaryPrediction.is_healthy
                    ? t.healthyStatus
                    : t.diseasedStatus}
                </span>
              </p>
              <div className="hero-reasoning">
                <strong>
                  {needsReupload ? t.reuploadRecommendationLabel : t.decisionReasoning}
                </strong>
                <p>
                  {needsReupload
                    ? (lang === 'kn'
                        ? decision.recommendation_localized ||
                          decision.final_conclusion_localized
                        : decision.recommendation || decision.final_conclusion) ||
                      currentReasoning
                    : currentReasoning}
                </p>
              </div>
            </div>

            <div className="hero-right">
              <div className="metric-box confidence-metric">
                <span className="metric-label">{t.confidenceLabel}</span>
                <span className="metric-val">
                  <AnimatedCounter
                    value={confidencePct}
                    decimals={2}
                    suffix="%"
                  />
                </span>
                <AnimatedProgressBar
                  percentage={confidencePct}
                  height={9}
                  barClassName={isUncertainOrWarning ? 'bar-amber' : ''}
                />
              </div>

              <div className="metric-box">
                <span className="metric-label">{t.uncertaintyLabel}</span>
                <span className={`uncertainty-pill ${uncertaintyClass}`}>
                  {currentUncertainty}
                </span>
              </div>
            </div>
          </section>

          {/* Reference Panel 6 Result Navigation Pills */}
          <div className="result-section-tabs" role="tablist">
            {resultTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={resultSectionTab === tab.key}
                className={`res-tab-pill ${resultSectionTab === tab.key ? 'active' : ''}`}
                onClick={() => setResultSectionTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Side-by-Side Comparison Strip (Shown on Overview, Pipeline, or Expand All) */}
          {(resultSectionTab === 'all' ||
            resultSectionTab === 'pipeline' ||
            (resultSectionTab === 'overview' && perImageEvals.length > 1)) &&
            perImageEvals.length > 0 && (
              <section className="side-by-side-card">
                <div className="card-header">
                  <h3>
                    {t.sideBySideComparisonTitle} ({perImageEvals.length}{' '}
                    {t.imagesWord})
                  </h3>
                  <span className="model-chip">
                    {getAgreementLevelText(multiComp.status || multiComp.agreement_level)}
                  </span>
                </div>

                <div className="side-by-side-grid">
                  {perImageEvals.map((ev, idx) => {
                    const pred = ev.prediction || {};
                    const qual = ev.quality || {};
                    const feat = ev.features || {};
                    const imgConf = toPct(pred.confidence);
                    const imgCrop = localizeCropName(pred.crop, lang);
                    const imgDis = pred.is_healthy
                      ? lang === 'kn'
                        ? 'ಆರೋಗ್ಯಕರ ಬೆಳೆ'
                        : 'Healthy Plant'
                      : localizeDiseaseName(pred.disease_name, lang, pred.class_name);

                    return (
                      <div
                        key={idx}
                        className={`side-img-card ${
                          selectedImageTab === idx ? 'selected' : ''
                        }`}
                        onClick={() => setSelectedImageTab(idx)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedImageTab(idx);
                          }
                        }}
                      >
                        <div className="side-img-thumb-wrap">
                          {images[idx]?.preview ? (
                            <img
                              src={images[idx].preview}
                              alt={`${t.imageTabPrefix} ${idx + 1}`}
                            />
                          ) : (
                            <div className="side-img-empty">
                              <ImageIcon size={24} />
                            </div>
                          )}
                          <span className="side-img-index">
                            {t.imageTabPrefix} {idx + 1}
                          </span>
                        </div>

                        <div className="side-img-body">
                          <span className="side-img-pred-label">
                            {t.individualPredictionLabel}
                          </span>
                          <strong className="side-img-pred-val">
                            {imgCrop} &bull; {imgDis}
                          </strong>
                          <div className="side-img-conf-row">
                            <AnimatedProgressBar percentage={imgConf} height={6} />
                            <span>{imgConf.toFixed(1)}%</span>
                          </div>
                          <div className="side-img-badges">
                            <span className={`s-badge status-${qual.status}`}>
                              {getQualityStatusText(qual.status)}
                            </span>
                            {feat.estimated_lesion_area_pct !== undefined && (
                              <span className="s-badge">
                                {t.lesionArea}{' '}
                                {Number(feat.estimated_lesion_area_pct).toFixed(1)}%
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

          {/* Pipeline & Top-5 Technical Cards */}
          {(resultSectionTab === 'all' ||
            resultSectionTab === 'overview' ||
            resultSectionTab === 'pipeline') && (
            <div className="components-grid">
              {(resultSectionTab === 'all' || resultSectionTab === 'pipeline') && (
                <div className="component-card">
                  <div className="card-header">
                    <h3>
                      {t.comp1Title} &amp; {t.comp2Title}
                    </h3>
                  </div>

                  {perImageEvals.length > 1 && (
                    <div className="image-tabs">
                      {perImageEvals.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className={`tab-btn ${selectedImageTab === idx ? 'active' : ''}`}
                          onClick={() => setSelectedImageTab(idx)}
                        >
                          {t.imageTabPrefix} {idx + 1}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="metrics-grid">
                    <div className="metric-item">
                      <span className="m-label">{t.imageQualityStatus}</span>
                      <span className={`m-val status-${currentQuality.status}`}>
                        {getQualityStatusText(currentQuality.status)}
                      </span>
                    </div>
                    <div className="metric-item">
                      <span className="m-label">{t.blurVariance}</span>
                      <span className="m-val">
                        {typeof blurScore === 'number' ? blurScore.toFixed(1) : blurScore}
                      </span>
                    </div>
                    <div className="metric-item">
                      <span className="m-label">{t.brightness}</span>
                      <span className="m-val">
                        {typeof brightnessVal === 'number'
                          ? brightnessVal.toFixed(1)
                          : brightnessVal}
                      </span>
                    </div>
                    <div className="metric-item">
                      <span className="m-label">{t.contrast}</span>
                      <span className="m-val">
                        {typeof contrastVal === 'number'
                          ? contrastVal.toFixed(1)
                          : contrastVal}
                      </span>
                    </div>
                    <div className="metric-item">
                      <span className="m-label">{t.leafCoverage}</span>
                      <span className="m-val highlight">
                        {currentFeatures.leaf_coverage_ratio !== undefined
                          ? `${(currentFeatures.leaf_coverage_ratio * 100).toFixed(1)}%`
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="metric-item">
                      <span className="m-label">{t.lesionArea}</span>
                      <span className="m-val alert">{lesionRatioVal}</span>
                    </div>
                    <div className="metric-item">
                      <span className="m-label">{t.chlorosisIndex}</span>
                      <span className="m-val">{chlorosisVal}</span>
                    </div>
                    <div className="metric-item">
                      <span className="m-label">{t.textureContrast}</span>
                      <span className="m-val">{textureContrastVal}</span>
                    </div>
                    <div className="metric-item">
                      <span className="m-label">{t.textureHomogeneity}</span>
                      <span className="m-val">{textureHomogeneityVal}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Component 3: Top-5 Candidates */}
              <div className="component-card">
                <div className="card-header">
                  <h3>{t.comp3FarmerTitle || t.comp3Title}</h3>
                  <span className="model-chip">
                    {t.comp3FarmerChip || t.comp3Chip}
                  </span>
                </div>

                <div className="top-prediction-row">
                  <span className="top-pred-label">{t.topPrediction}</span>
                  <span className="top-pred-value">
                    {currentCrop} - {currentDisease}
                  </span>
                  <span className="top-pred-conf">
                    {formatConfidence(primaryPrediction.confidence)}
                  </span>
                </div>

                <h4 className="top5-heading">{t.top5Candidates}</h4>
                <div className="top5-list">
                  {top5.map((candidate, idx) => {
                    const pct = Number(toPct(candidate.confidence).toFixed(2));
                    const isTop = idx === 0;
                    const candidateCropText = localizeCropName(candidate.crop, lang);
                    const candidateDiseaseText = candidate.is_healthy
                      ? lang === 'kn'
                        ? 'ಆರೋಗ್ಯಕರ ಬೆಳೆ'
                        : 'Healthy Plant'
                      : localizeDiseaseName(
                          candidate.disease_name,
                          lang,
                          candidate.class_name
                        );

                    return (
                      <div
                        key={idx}
                        className={`top5-item ${isTop ? 'top-match' : ''}`}
                      >
                        <div className="top5-rank-box">{idx + 1}</div>
                        <div className="top5-details">
                          <div className="top5-label-row">
                            <span className="candidate-name">
                              {candidateCropText} &bull; {candidateDiseaseText}
                            </span>
                            <span className="candidate-pct">{pct.toFixed(2)}%</span>
                          </div>
                          <AnimatedProgressBar
                            percentage={pct}
                            height={7}
                            barClassName={isTop ? 'bar-lime' : ''}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {(resultSectionTab === 'all' || resultSectionTab === 'pipeline') && (
                <>
                  {/* Component 4: Multi-Image Comparison Summary */}
                  <div className="component-card">
                    <div className="card-header">
                      <h3>{t.comp4Title}</h3>
                      <span className="model-chip">
                        {multiComp.total_images || multiComp.num_images || images.length}{' '}
                        {t.imagesWord}
                      </span>
                    </div>

                    <div className="multi-image-details">
                      <div className="comp-field">
                        <span className="f-title">{t.agreementLevel}</span>
                        <span className="f-val badge-agreement">
                          {getAgreementLevelText(
                            multiComp.status || multiComp.agreement_level
                          )}
                        </span>
                      </div>
                      <div className="comp-field">
                        <span className="f-title">{t.agreementRatio}</span>
                        <span className="f-val">
                          {multiComp.agreement_ratio !== undefined
                            ? `${(multiComp.agreement_ratio * 100).toFixed(1)}%`
                            : '100%'}
                        </span>
                      </div>
                      <div className="comp-field">
                        <span className="f-title">{t.confidenceVariance}</span>
                        <span className="f-val">
                          {multiComp.confidence_variance !== undefined
                            ? multiComp.confidence_variance.toFixed(4)
                            : '0.0000'}
                        </span>
                      </div>
                      <div className="comp-field full-width">
                        <span className="f-title">{t.consensusNotes}</span>
                        <p className="f-desc">{getConsensusNotesText(multiComp)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Component 5: Decision Agent Rationale */}
                  <div className="component-card">
                    <div className="card-header">
                      <h3>{t.comp5Title}</h3>
                      <span className="model-chip">{t.comp5Chip}</span>
                    </div>

                    <div className="decision-synthesis-content">
                      <div className="decision-summary-box">
                        <div className="summary-field">
                          <span>{t.finalDiagnosis}</span>
                          <strong>
                            {currentCrop} - {currentDisease}
                          </strong>
                        </div>
                        <div className="summary-field">
                          <span>{t.uncertaintyLabel}</span>
                          <strong className={uncertaintyClass}>{currentUncertainty}</strong>
                        </div>
                      </div>

                      <div className="rationale-box">
                        <h4>{t.decisionReasoning}</h4>
                        <p>{currentReasoning}</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Component 6 & 7: Structured Agronomic Advisory */}
          {resultSectionTab !== 'pipeline' && (
            <section className="advisory-full-section">
              <div className="section-header-row">
                <div>
                  <h3 className="advisory-main-title">
                    {t.comp6Title} &bull; {t.comp7Title}
                  </h3>
                  <p className="advisory-main-subtitle">
                    {advisory.pathogen && (
                      <span className="pathogen-pill">🔬 {advisory.pathogen}</span>
                    )}
                    {t.advisoryProtocolSubtitle}
                  </p>
                </div>
              </div>

              <AdvisoryResponseRenderer
                advisoryData={advisory}
                crop={currentCrop}
                disease={currentDisease}
                language={lang}
                layout="grid"
                showSafetyNotice={true}
                filterKeys={getTabFilterKeys()}
                safetyNoticeText={
                  advisory.safety_notice_localized ||
                  advisory.safety_notice ||
                  t.safetyPolicyText
                }
              />
            </section>
          )}

          {/* Help Center & Contact Support (Directly below Important Safety Notice & above Q&A) */}
          <HelpSupportSection language={lang} />

          {/* Post-Diagnosis Interactive Q&A */}
          <InteractiveQA
            crop={currentCrop}
            disease={currentDisease}
            plantvillage_label={
              decision.plantvillage_label || primaryPrediction.plantvillage_label
            }
            confidence={confidencePct}
            lang={lang}
            token={token}
          />
        </motion.div>
      )}
    </PageTransition>
  );
}
