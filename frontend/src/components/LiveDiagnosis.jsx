import { useState } from 'react';
import ImageUploader from './ImageUploader';
import { VoiceInput, VoiceOutput } from './VoiceAssistant';
import InteractiveQA from './InteractiveQA';
import {
  translations,
  CROP_OPTIONS,
  CROP_NAMES_MAP,
  DISEASE_NAMES_MAP,
} from '../i18n/translations';
import { predictPipeline } from '../services/api';
import './LiveDiagnosis.css';

export default function LiveDiagnosis({
  globalLang = 'en',
  onLangChange,
  onNavigate,
  currentUser,
  token,
}) {
  const lang = globalLang;
  const [images, setImages] = useState([]);
  const [cropHint, setCropHint] = useState('Tomato');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedImageTab, setSelectedImageTab] = useState(0);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  const t = translations[lang] || translations.en;

  const handleAnalyze = async () => {
    if (images.length === 0) {
      setErrorMessage(t.errorNoImages);
      return;
    }

    setErrorMessage(null);
    setIsAnalyzing(true);
    setActiveStep(1);

    // Stepped animation feedback tracking the 7 components
    const stepInterval = setInterval(() => {
      setActiveStep((prev) => (prev < 7 ? prev + 1 : prev));
    }, 450);

    try {
      const fileObjects = images.map((img) => img.file);
      const result = await predictPipeline(fileObjects, cropHint, lang, token);
      clearInterval(stepInterval);
      setActiveStep(7);
      setAnalysisResult(result);
      setSelectedImageTab(0);
    } catch (err) {
      clearInterval(stepInterval);
      setErrorMessage(err.message || 'An error occurred during pipeline analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setImages([]);
    setAnalysisResult(null);
    setErrorMessage(null);
    setActiveStep(0);
    setSelectedImageTab(0);
    setVoiceTranscript('');
  };

  const handleExportJson = () => {
    if (!analysisResult) return;
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(analysisResult, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    downloadAnchor.setAttribute('download', `PlantAI_Diagnosis_${ts}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Format confidence percentage
  const formatConfidence = (val) => {
    if (val === undefined || val === null) return '0.0%';
    const pct = val <= 1.0 ? val * 100 : val;
    return `${pct.toFixed(2)}%`;
  };

  // Extract active language bundle for instantaneous UI switching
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
      : 0.95;

  const currentCrop =
    activeBundle?.crop ||
    (lang === 'kn'
      ? decision.crop_localized || CROP_NAMES_MAP.kn[decision.crop] || decision.crop
      : decision.crop_localized || decision.crop || 'Tomato');

  const currentDisease =
    activeBundle?.disease ||
    (lang === 'kn'
      ? decision.disease_category_localized ||
        DISEASE_NAMES_MAP.kn[decision.disease_category] ||
        decision.disease_category
      : decision.disease_category_localized || decision.disease_category || 'Early Blight');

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

  const uncertaintyRaw = (decision?.uncertainty_level || 'low').toLowerCase();
  const uncertaintyClass =
    uncertaintyRaw === 'high'
      ? 'uncertainty-high'
      : uncertaintyRaw === 'moderate'
      ? 'uncertainty-mod'
      : 'uncertainty-low';

  const speechAdvisoryData = {
    crop: currentCrop,
    disease: currentDisease,
    confidence: (confidenceScore <= 1.0 ? confidenceScore * 100 : confidenceScore).toFixed(1),
    reasoning: currentReasoning,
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
    currentMetrics.blur_score !== undefined
      ? currentMetrics.blur_score
      : currentQuality.laplacian_variance !== undefined
      ? currentQuality.laplacian_variance
      : 'N/A';

  const brightnessVal =
    currentMetrics.brightness !== undefined
      ? currentMetrics.brightness
      : currentQuality.brightness !== undefined
      ? currentQuality.brightness
      : 'N/A';

  const contrastVal =
    currentMetrics.contrast !== undefined
      ? currentMetrics.contrast
      : currentQuality.contrast !== undefined
      ? currentQuality.contrast
      : 'N/A';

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
    if (comp.status === 'strong_agreement') {
      return t.consensusConsolidated;
    }
    if (comp.status === 'single_image_baseline') {
      return t.consensusBaselineNote;
    }
    return comp.summary || comp.notes || t.consensusConsolidated;
  };

  const getQualityStatusText = (status) => {
    if (status === 'usable') return t.sharpnessUsable;
    if (status === 'enhanced') return t.sharpnessEnhanced;
    return t.sharpnessUnusable;
  };

  return (
    <div className="live-diagnosis-container">
      {/* Main Header with Farmer Welcome */}
      <header className="diagnosis-header">
        {currentUser && (
          <div className="farmer-welcome-banner">
            <span className="farmer-welcome-avatar">👨‍🌾</span>
            <div className="farmer-welcome-info">
              <span className="farmer-welcome-title">
                {t.farmerWelcomeGreeting}, {currentUser.full_name}!
              </span>
              <span className="farmer-welcome-sub">
                {t.farmerWelcomeReady}
              </span>
            </div>
          </div>
        )}
        <h1 className="header-title">{t.headerTitle}</h1>
        <p className="header-subtitle">{t.headerSubtitle}</p>
      </header>

      {/* Input / Upload Card */}
      {!analysisResult && (
        <div className="diagnosis-card">
          <ImageUploader
            images={images}
            onImagesChange={setImages}
            maxImages={3}
            lang={lang}
            disabled={isAnalyzing}
          />

          {/* Multilingual Voice Input Component */}
          <VoiceInput
            lang={lang}
            onCropDetected={setCropHint}
            onTranscriptChange={setVoiceTranscript}
            disabled={isAnalyzing}
          />

          <div className="controls-row">
            <div className="form-control-group">
              <label htmlFor="crop-select">{t.selectCropHint}</label>
              <select
                id="crop-select"
                value={cropHint}
                onChange={(e) => setCropHint(e.target.value)}
                disabled={isAnalyzing}
                className="select-input"
              >
                {CROP_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {lang === 'kn' ? c.labelKn : c.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-submit-pipeline"
              onClick={handleAnalyze}
              disabled={isAnalyzing || images.length === 0}
            >
              {isAnalyzing ? (
                <>
                  <span className="spinner"></span>
                  {t.btnAnalyzing}
                </>
              ) : (
                <>
                  <span>🌿</span>
                  {t.btnAnalyze}
                </>
              )}
            </button>
          </div>

          {errorMessage && (
            <div className="error-alert" role="alert">
              <span>⚠️</span>
              <p>{errorMessage}</p>
            </div>
          )}

          {/* Stepped Progress Animation */}
          {isAnalyzing && (
            <div className="pipeline-progress-box">
              <h4 className="progress-title">{t.progressTitle}</h4>
              <ul className="progress-steps-list">
                <li className={activeStep >= 1 ? 'step-active' : ''}>
                  {activeStep > 1 ? '✓' : '1'} {t.progressStep1}
                </li>
                <li className={activeStep >= 2 ? 'step-active' : ''}>
                  {activeStep > 2 ? '✓' : '2'} {t.progressStep2}
                </li>
                <li className={activeStep >= 3 ? 'step-active' : ''}>
                  {activeStep > 3 ? '✓' : '3'} {t.progressStep3}
                </li>
                <li className={activeStep >= 4 ? 'step-active' : ''}>
                  {activeStep > 4 ? '✓' : '4'} {t.progressStep4}
                </li>
                <li className={activeStep >= 5 ? 'step-active' : ''}>
                  {activeStep > 5 ? '✓' : '5'} {t.progressStep5}
                </li>
                <li className={activeStep >= 6 ? 'step-active' : ''}>
                  {activeStep > 6 ? '✓' : '6'} {t.progressStep6}
                </li>
                <li className={activeStep >= 7 ? 'step-active' : ''}>
                  {activeStep > 7 ? '✓' : '7'} {t.progressStep7}
                </li>
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Results View */}
      {analysisResult && (
        <div className="results-container">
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
                📜 {t.historyTitle}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleExportJson}
              >
                📥 {t.btnExportJson}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleReset}
              >
                🔄 {t.btnAnalyzeAnother}
              </button>
            </div>
          </div>

          {/* Multilingual Voice Output Advisory Reader */}
          <VoiceOutput lang={lang} advisoryData={speechAdvisoryData} />

          {/* Hero Decision Banner */}
          <section className="hero-decision-card">
            <div className="hero-left">
              <span className="hero-badge">{t.decisionHeroTitle}</span>
              <h2 className="hero-diagnosis-title">
                {currentCrop} &bull; <span className="disease-name">{currentDisease}</span>
              </h2>
              <p className="hero-label-sub">
                <code>{decision.plantvillage_label || primaryPrediction.plantvillage_label}</code>
                <span className="pathogen-tag">
                  {primaryPrediction.is_healthy ? t.healthyStatus : t.diseasedStatus}
                </span>
              </p>
              <div className="hero-reasoning">
                <strong>{t.decisionReasoning}</strong>
                <p>{currentReasoning}</p>
              </div>
            </div>

            <div className="hero-right">
              <div className="metric-box confidence-metric">
                <span className="metric-label">{t.confidenceLabel}</span>
                <span className="metric-val">{formatConfidence(confidenceScore)}</span>
                <div className="confidence-meter-bg">
                  <div
                    className="confidence-meter-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        confidenceScore <= 1.0 ? confidenceScore * 100 : confidenceScore
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="metric-box">
                <span className="metric-label">{t.uncertaintyLabel}</span>
                <span className={`uncertainty-pill ${uncertaintyClass}`}>
                  {currentUncertainty}
                </span>
              </div>
            </div>
          </section>

          {/* Cooperating 7-Component Grid */}
          <div className="components-grid">
            {/* Component 1 & 2: Image Quality and Feature Extraction */}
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
                    {typeof brightnessVal === 'number' ? brightnessVal.toFixed(1) : brightnessVal}
                  </span>
                </div>
                <div className="metric-item">
                  <span className="m-label">{t.contrast}</span>
                  <span className="m-val">
                    {typeof contrastVal === 'number' ? contrastVal.toFixed(1) : contrastVal}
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

            {/* Component 3: Disease Detection & Predictions */}
            <div className="component-card">
              <div className="card-header">
                <h3>{t.comp3FarmerTitle || t.comp3Title}</h3>
                <span className="model-chip">{t.comp3FarmerChip || t.comp3Chip}</span>
              </div>

              <div className="top-prediction-row">
                <span className="top-pred-label">{t.topPrediction}</span>
                <span className="top-pred-value">
                  {currentCrop} - {currentDisease}
                </span>
                <span className="top-pred-conf">{formatConfidence(primaryPrediction.confidence)}</span>
              </div>

              <h4 className="top5-heading">{t.top5Candidates}</h4>
              <div className="top5-list">
                {top5.map((candidate, idx) => {
                  const prob = candidate.confidence || 0;
                  const pct = (prob * 100).toFixed(2);
                  const isTop = idx === 0;

                  const candidateCropText =
                    lang === 'kn'
                      ? CROP_NAMES_MAP.kn[candidate.crop] || candidate.crop
                      : CROP_NAMES_MAP.en[candidate.crop] || candidate.crop;

                  const candidateDiseaseText =
                    candidate.is_healthy
                      ? (lang === 'kn' ? 'ಆರೋಗ್ಯಕರ ಬೆಳೆ' : 'Healthy Plant')
                      : lang === 'kn'
                      ? DISEASE_NAMES_MAP.kn[candidate.disease_name] ||
                        candidate.disease_name.replace(/_/g, ' ')
                      : DISEASE_NAMES_MAP.en[candidate.disease_name] ||
                        candidate.disease_name.replace(/_/g, ' ');

                  return (
                    <div key={idx} className={`top5-item ${isTop ? 'top-match' : ''}`}>
                      <div className="top5-rank-box">{idx + 1}</div>
                      <div className="top5-details">
                        <div className="top5-label-row">
                          <span className="candidate-name">
                            {candidateCropText} &bull; {candidateDiseaseText}
                          </span>
                          <span className="candidate-pct">{pct}%</span>
                        </div>
                        <div className="candidate-bar-bg">
                          <div
                            className={`candidate-bar-fill ${isTop ? 'top-fill' : ''}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Component 4: Multi-Image Comparison */}
            <div className="component-card">
              <div className="card-header">
                <h3>{t.comp4Title}</h3>
                <span className="model-chip">
                  {multiComp.total_images || multiComp.num_images || images.length} {t.imagesWord}
                </span>
              </div>

              <div className="multi-image-details">
                <div className="comp-field">
                  <span className="f-title">{t.agreementLevel}</span>
                  <span className="f-val badge-agreement">
                    {getAgreementLevelText(multiComp.status || multiComp.agreement_level)}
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
          </div>

          {/* Component 6 & 7: Agronomic Advisory & Translation Layer */}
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

            <div className="advisory-cards-grid">
              {/* Symptoms */}
              <div className="advisory-card">
                <div className="advisory-card-header">
                  <span className="adv-icon">🔍</span>
                  <h4>{t.symptomsHeader}</h4>
                </div>
                <ul className="adv-list">
                  {(advisory.symptoms || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Cultural Management */}
              <div className="advisory-card">
                <div className="advisory-card-header">
                  <span className="adv-icon">🌾</span>
                  <h4>{t.culturalHeader}</h4>
                </div>
                <ul className="adv-list">
                  {(advisory.cultural_management || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Organic & Biological Controls */}
              <div className="advisory-card">
                <div className="advisory-card-header">
                  <span className="adv-icon">🌱</span>
                  <h4>{t.organicHeader}</h4>
                </div>
                <ul className="adv-list">
                  {(advisory.organic_biological_methods || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Preventative Measures */}
              <div className="advisory-card">
                <div className="advisory-card-header">
                  <span className="adv-icon">🛡️</span>
                  <h4>{t.preventativeHeader}</h4>
                </div>
                <ul className="adv-list">
                  {(advisory.preventative_measures || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Expert Consultation (KVK) */}
            <div className="expert-consultation-banner">
              <div className="expert-header">
                <span className="expert-icon">🏛️</span>
                <h4>{t.kvkGuidanceHeader}</h4>
              </div>
              <p className="expert-text">
                {advisory.expert_consultation_guidance ||
                  (lang === 'kn'
                    ? 'ರೋಗ ಲಕ್ಷಣಗಳು ತೀವ್ರಗೊಂಡರೆ ನಿಮ್ಮ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.'
                    : 'Consult your local Krishi Vigyan Kendra (KVK) or State Agricultural Extension Officer if symptoms spread rapidly.')}
              </p>
            </div>

            {/* Strict Dosage Safety Policy Warning */}
            <div className="strict-safety-warning-banner" role="alert">
              <div className="safety-warning-icon">⚠️</div>
              <div className="safety-warning-content">
                <h5 className="safety-warning-title">{t.safetyPolicyHeader}</h5>
                <p className="safety-warning-text">
                  {advisory.safety_notice_localized || advisory.safety_notice || t.safetyPolicyText}
                </p>
              </div>
            </div>
          </section>

          {/* Component 6: Post-Diagnosis Interactive Q&A */}
          <InteractiveQA
            crop={currentCrop}
            disease={currentDisease}
            plantvillage_label={decision.plantvillage_label || primaryPrediction.plantvillage_label}
            confidence={confidenceScore <= 1.0 ? confidenceScore * 100 : confidenceScore}
            lang={lang}
            token={token}
          />
        </div>
      )}
    </div>
  );
}
