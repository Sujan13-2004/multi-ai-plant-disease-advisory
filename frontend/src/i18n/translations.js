/**
 * Bilingual UI Localization Dictionary for PRJ-17 PlantAI Support System.
 * Strictly separates English ('en') and authentic Kannada ('kn'):
 * - English Mode: Zero Kannada characters.
 * - Kannada Mode: Zero English explanatory text (only model names/numbers remain).
 */

export const translations = {
  en: {
    // Navigation
    navBrand: 'PlantAI Support System',
    navProjectBadge: 'PRJ-17',
    navOverview: 'Overview & Architecture',
    navLiveDiagnosis: 'Live Leaf Diagnosis',
    navPhase2: 'Phase 2 Results',
    selectLanguage: 'Language:',
    langEnglish: 'English',
    langKannada: 'Kannada',

    // Hero / Page Header
    headerBadge: 'MCA FINAL-YEAR PROJECT • PRJ-17',
    headerTitle: 'Live Multi-AI Plant Disease Diagnosis & Advisory',
    headerSubtitle:
      'Upload 1 to 3 real leaf photographs for instant multi-agent analysis through the seven approved cooperating AI components with authentic Kannada and English advisory.',

    // Overview Page
    overviewTitle: 'Multi-AI Agent Architecture for Plant Disease Prediction and Advisory',
    overviewSubtitle:
      'Approved Seven-Component Pipeline • Curated Knowledge Base • Kannada & English Localization',
    overviewCtaBadge: 'PHASE 3 OPERATIONAL • LIVE INFERENCE READY',
    overviewCtaTitle: 'Live Leaf Diagnosis: 1 to 3 Real Photographs • EfficientNet-B0',
    overviewCtaDesc:
      'Upload leaf photographs from your camera or gallery to evaluate quality, extract lesion features, compare multi-angle consensus, and receive authentic agronomic advisory.',
    overviewCtaBtn: 'Launch Live Diagnosis →',

    phase2BannerBadge: 'PHASE 2 COMPLETED • PLANTVILLAGE DATASET',
    phase2BannerTitle: '54,305 Leaf Photographs Prepared for EfficientNet-B0 • Zero Data Leakage',
    phase2BannerDesc: '38 Classes • 14 Crops • 70/15/15 Reproducible Partitioning • PyTorch Ingestion Verified',
    phase2BannerBtn: 'View Phase 2 Results Dashboard →',

    telemetryCardTitle: '1. System Telemetry',
    telemetryCardDesc: 'Backend REST Service (FastAPI + Pydantic + JWT)',
    projectIdLabel: 'Project ID:',
    statusLabel: 'Status:',
    versionLabel: 'Version:',
    dosagePolicyLabel: 'Dosage Policy:',
    dosagePolicyValue: 'Strictly Zero Unsupported Dosages',
    btnVerifyConnectivity: 'Verify Backend Connectivity',

    compCardTitle: '2. The Seven Approved Components',
    compCardDesc: 'Verified against Project_Detail_final.docx:',
    comp1Desc: '1. Image Processing Agent: Validates format, blur (Laplacian), brightness/contrast; enhances or flags unusable.',
    comp2Desc: '2. Feature Analysis Agent: Segments leaf, extracts lesion/healthy area ratio, color and texture metrics.',
    comp3Desc: '3. Disease Detection Model: PyTorch EfficientNet-B0 trained on PlantVillage (38 classes).',
    comp4Desc: '4. Multi-Image Comparison: Compares 1 to 3 images; consensus = evidence; conflict = uncertainty.',
    comp5Desc: '5. Decision Agent: Combines all upstream signals into a final conclusion with uncertainty ratings.',
    comp6Desc: '6. Advisory Agent: Curated knowledge-base lookup (symptoms, cultural, organic, prevention; NO dosages).',
    comp7Desc: '7. Translation Layer: Converts structured findings into Kannada or English.',

    simCardTitle: '3. Seven-Component Pipeline Simulation & Architecture Verification',
    simCardDesc:
      'Simulate leaf image evaluation across the 7 approved components (1 to 3 images, consensus, decision, curated advisory). For real-time inference with your actual leaf photograph and trained EfficientNet-B0 weights, use the Live Leaf Diagnosis page.',
    simSelectCrop: 'Select Crop:',
    simSelectDisease: 'Select Disease Category:',
    simImagesSubmitted: 'Images Submitted (1 to 3):',
    simOpt1: '1 Image (Baseline Single Angle)',
    simOpt2: '2 Images (Multi-Angle Cross-Check)',
    simOpt3: '3 Images (Full Multi-Angle Comparison)',
    simBtnRun: 'Run 7-Component Pipeline',
    simBtnEvaluating: 'Evaluating Pipeline...',
    simQualityBadge: 'Image Quality:',
    simFeatureBadge: 'Feature Extraction:',
    simLesionsPrefix: 'Lesions:',
    simMultiBadge: 'Multi-Image',
    simUncertaintyBadge: 'Uncertainty Level:',
    simConsensusAgreed: 'Strong Agreement across images',
    simConsensusBaseline: 'Single Image Baseline',
    simDecisionTitle: 'Decision Agent Conclusion:',
    footerText: 'PRJ-17 • Master of Computer Applications • Chanakya University',

    // Component Pill Bar
    pillComp1: '1. Image Processing',
    pillComp2: '2. Feature Analysis',
    pillComp3: '3. Disease Detection',
    pillComp4: '4. Multi-Image Comparison',
    pillComp5: '5. Decision Agent',
    pillComp6: '6. Advisory Agent',
    pillComp7: '7. Translation Layer',

    // Model Telemetry Bar
    modelStatusTitle: 'Disease Detection Model (Component 3):',
    modelArch: 'EfficientNet-B0 (38 Classes)',
    modelWeightsLoaded: 'Checkpoint Loaded & Verified',
    modelParams: '4,056,226 Parameters',
    modelDevice: 'Device: CPU / PyTorch',
    backendOnline: 'FastAPI Backend Online',
    backendOffline: 'FastAPI Backend Standby',

    // Upload Section
    uploadSectionTitle: 'Upload Leaf Photographs (1 to 3 Images)',
    uploadSectionSubtitle:
      'Support multi-angle diagnosis: upload up to 3 leaf photographs (e.g. upper leaf surface, lower surface, or close-up lesion).',
    dragDropText: 'Drag & drop leaf photos here, or click to browse',
    supportedFormats: 'Supported formats: JPEG, PNG, WEBP (Max 3 images, up to 10MB each)',
    btnBrowse: 'Browse Files',
    primaryLeaf: 'Image 1 (Primary Leaf)',
    angleLeaf2: 'Image 2 (Angle 2)',
    angleLeaf3: 'Image 3 (Angle 3)',
    addImagePrefix: 'Add Image',
    optionalTag: '(Optional)',
    removeImage: 'Remove',
    clearAll: 'Clear All Images',
    selectedLeafPhotos: 'Selected Leaf Photographs',
    imagesWord: 'Images',
    selectCropHint: 'Crop Type (Optional Hint):',
    allCrops: 'Auto-Detect (All 14 Crops)',
    btnAnalyze: 'Analyze with 7-Component AI Pipeline',
    btnAnalyzing: 'Analyzing 7 Components...',

    // Pipeline Progress Steps
    progressTitle: 'Executing Seven AI Cooperating Agents...',
    progressStep1: 'Component 1: Validating image quality & blur...',
    progressStep2: 'Component 2: Segmenting leaf & calculating lesion ratio...',
    progressStep3: 'Component 3: EfficientNet-B0 neural forward pass (38 classes)...',
    progressStep4: 'Component 4: Evaluating multi-image consensus & variance...',
    progressStep5: 'Component 5: Decision Agent weighing multi-source evidence...',
    progressStep6: 'Component 6: Retrieving curated KVK agricultural advisory...',
    progressStep7: 'Component 7: Localizing structured output into active language...',

    // Validation & Alerts
    errorNoImages: 'Please select at least 1 leaf image to begin analysis.',
    errorMaxImages: 'Maximum 3 images can be submitted for multi-image comparison.',
    errorFileSize: 'File size exceeds 10MB limit. Please upload a smaller image.',
    errorFileType: 'Only JPEG, PNG, and WEBP image formats are supported.',

    // Results View
    resultsTitle: 'Seven-Component Cooperative Analysis Report',
    resultsSubtitle: 'Real-time multi-agent evaluation completed with zero simulated data.',
    btnDownloadPdf: 'Download Professional PDF Report',
    btnDownloadingPdf: 'Preparing PDF Report...',
    pdfDownloadError: 'Unable to generate PDF report. Please try again.',
    btnAnalyzeAnother: 'Analyze Another Leaf Sample',
    decisionHeroTitle: 'Decision Agent Conclusion',
    confidenceLabel: 'Confidence Score:',
    uncertaintyLabel: 'Uncertainty Rating:',
    uncertaintyLow: 'Low Uncertainty',
    uncertaintyModerate: 'Moderate Uncertainty',
    uncertaintyHigh: 'High Uncertainty',
    healthyStatus: 'Healthy Plant Foliage (No Pathogen Detected)',
    diseasedStatus: 'Pathological Disease Manifestation Detected',
    reuploadStatus: 'Clearer Leaf Photograph Required',
    uncertainStatus: 'Inconclusive / Conflicting Signals',
    reuploadHeroCrop: 'Image Quality Check',
    reuploadHeroTitle: 'Please Re-upload Clearer Leaf Photo',
    reuploadRecommendationLabel: 'Recommended Action:',
    overviewApiError: 'Unable to retrieve advisory from the backend API. Please confirm FastAPI is running on port 8000.',
    decisionReasoning: 'Agronomic Rationale & Evidence Trail:',

    // Component 1 & 2 Card
    comp1Title: '1. Image Processing Agent',
    comp2Title: '2. Feature Analysis Agent',
    imageTabPrefix: 'Image',
    imageQualityStatus: 'Quality Status:',
    blurVariance: 'Laplacian Variance (Blur):',
    sharpnessUsable: 'Sharp & Usable',
    sharpnessEnhanced: 'Enhanced (Contrast Adjustment)',
    sharpnessUnusable: 'Low Quality / Blurry',
    brightness: 'Mean Brightness:',
    contrast: 'RMS Contrast:',
    dimensions: 'Resolution:',
    leafCoverage: 'Leaf Canopy Coverage:',
    lesionArea: 'Estimated Lesion Ratio:',
    chlorosisIndex: 'Chlorosis Index:',
    textureContrast: 'Texture Contrast:',
    textureHomogeneity: 'Texture Homogeneity:',

    // Component 3 Card
    comp3Title: '3. Disease Detection Model (EfficientNet-B0)',
    comp3Chip: '38 Classes • PyTorch',
    comp3FarmerTitle: '3. Disease Detection & Classification',
    comp3FarmerChip: 'AI Prediction',
    farmerWelcomeGreeting: 'Welcome',
    farmerWelcomePortal: 'Live Crop Health & Advisory Portal',
    farmerWelcomeReady: 'Ready for live leaf disease diagnosis and advisory.',
    topPrediction: 'Top Classification:',
    top5Candidates: 'Top-5 Ranked Candidates (Softmax Probabilities):',
    classRank: 'Rank',
    candidateClass: 'Candidate Disease Class',
    probability: 'Probability',

    // Component 4 Card
    comp4Title: '4. Multi-Image Comparison',
    imagesEvaluated: 'Images Evaluated:',
    consensusState: 'Consensus State:',
    agreementLevel: 'Agreement Level:',
    agreementRatio: 'Cross-Image Agreement:',
    confidenceVariance: 'Confidence Variance:',
    consensusNotes: 'Consensus Evaluation:',
    agreementStrong: 'Strong Agreement',
    agreementBaseline: 'Single Image Baseline',
    agreementPartial: 'Partial Agreement',
    agreementConflict: 'Conflicting Signals',
    consensusConsolidated: 'All submitted leaf images consistently agree on the diagnosed disease. Treated as strong supporting evidence.',
    consensusBaselineNote: 'Single leaf image analyzed. Baseline neural classification established.',

    // Component 5 Card
    comp5Title: '5. Decision Agent Synthesis',
    comp5Chip: 'Evidence Synthesis',
    finalDiagnosis: 'Final Multi-Source Diagnosis:',

    // Component 6 & 7 Card
    comp6Title: '6. Advisory Agent (Curated Knowledge Base)',
    comp7Title: '7. Translation Layer',
    advisoryProtocolSubtitle: 'Curated Krishi Vigyan Kendra knowledge protocol',
    symptomsHeader: 'Identified Pathological Symptoms',
    culturalHeader: 'Cultural & Field Management Practices',
    organicHeader: 'Organic & Biological Controls',
    preventativeHeader: 'Preventative & Prophylactic Measures',
    kvkGuidanceHeader: 'Expert Consultation (Krishi Vigyan Kendra)',
    safetyPolicyHeader: 'Strict Agronomic Dosage Safety Notice',
    safetyPolicyText:
      'Strict safety protocol: This system strictly provides cultural, preventative, and biological guidance. It does NOT generate unsupported synthetic chemical or pesticide dosages. Always consult your local KVK or agricultural extension officer for regulated chemical treatments.',

    // Auth & Farmer Profile (English)
    navLogin: 'Login',
    navRegister: 'Register',
    navFarmerProfile: 'Farmer Profile',
    navLogout: 'Logout',

    // Login
    loginTitle: 'Farmer Login',
    loginSubtitle: 'Access personalized multi-agent crop disease advisory and diagnostics.',
    loginEmailLabel: 'Email Address',
    loginEmailPlaceholder: 'e.g. farmer@example.com',
    loginPasswordLabel: 'Password',
    loginPasswordPlaceholder: 'Enter your password',
    loginSubmitBtn: 'Sign In to PlantAI',
    loginLoadingBtn: 'Authenticating...',
    loginNoAccountPrompt: "Don't have an account?",
    loginRegisterLink: 'Register Here',
    loginSuccessMsg: 'Welcome back! Login successful.',

    // Registration
    registerTitle: 'Farmer Registration',
    registerSubtitle: 'Create your free account for bilingual plant disease diagnosis and agronomic advisories.',
    registerFullNameLabel: 'Full Name',
    registerFullNamePlaceholder: 'e.g. Ramesh Gowda',
    registerEmailLabel: 'Email Address',
    registerEmailPlaceholder: 'e.g. ramesh@karnataka.org',
    registerMobileLabel: 'Mobile Number',
    registerMobilePlaceholder: 'e.g. 9845012345 (10 digits)',
    registerPasswordLabel: 'Password',
    registerPasswordPlaceholder: 'Minimum 6 characters',
    registerConfirmPasswordLabel: 'Confirm Password',
    registerConfirmPasswordPlaceholder: 'Re-enter your password',
    registerLanguageLabel: 'Preferred Language',
    registerLanguageEn: 'English',
    registerLanguageKn: 'Kannada (ಕನ್ನಡ)',
    registerSubmitBtn: 'Register Farmer Account',
    registerLoadingBtn: 'Creating Account...',
    registerHasAccountPrompt: 'Already registered?',
    registerLoginLink: 'Login Here',
    registerSuccessMsg: 'Account created successfully! You can now log in.',

    // Farmer Profile
    profileTitle: 'Farmer Profile',
    profileSubtitle: 'Your verified credentials and language preference.',
    profileNameLabel: 'Farmer Name',
    profileEmailLabel: 'Registered Email',
    profileMobileLabel: 'Mobile Number',
    profileLanguageLabel: 'Preferred Language',
    profileStatusLabel: 'Account Status',
    profileStatusActive: 'Active & Verified',
    profileLogoutBtn: 'Log Out',
    profileCloseBtn: 'Close Profile',
    profileBackToAppBtn: 'Back to Diagnostics',
    profileLoggedInAs: 'Logged in as',

    // Validation & Errors
    authErrorEmailRequired: 'Please enter a valid email address.',
    authErrorPasswordRequired: 'Please enter your password.',
    authErrorPasswordMismatch: 'Passwords do not match. Please verify.',
    authErrorNameRequired: 'Please enter your full name.',
    authErrorMobileRequired: 'Please enter a valid 10-digit mobile number.',
    authRequiredDiagnosisNotice: 'Please log in or register to access plant disease diagnosis.',

    // Voice Assistance (English)
    voiceAssistantTitle: 'Multilingual Voice Assistance',
    voiceInputSectionTitle: 'Voice Input (Speech-to-Text)',
    voiceInputPrompt: 'Speak your crop name or describe leaf symptoms in English:',
    btnStartSpeaking: '🎤 Start Speaking',
    btnStopListening: '⏹ Stop Listening',
    listeningBadge: 'Listening to your voice...',
    cropDetectedMsg: 'Detected & Selected Crop:',
    recognizedSpeechTitle: 'Recognized Speech Transcript:',
    recognizedSpeechPlaceholder: 'Your spoken words will appear here in real-time...',
    voiceOutputSectionTitle: 'Audio Advisory Reader (Text-to-Speech)',
    btnReadResults: '🔊 Read Results',
    btnPause: '⏸ Pause',
    btnResume: '▶️ Resume',
    btnReplay: '🔁 Replay',
    btnStopSpeech: '⏹ Stop',
    audioPlayingState: 'Speaking advisory in English...',
    audioPausedState: 'Audio reading paused.',
    audioFinishedState: 'Advisory reading finished.',
    audioLanguageBadge: 'English Voice',
    voiceNotSupportedTitle: 'Speech Recognition Unavailable',
    voiceNotSupportedMsg: 'Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.',
    synthNotSupportedMsg: 'Text-to-speech voice output is not supported in this browser.',
    voicePermissionDeniedMsg: 'Microphone access was denied. Please allow microphone permissions in your browser settings.',
    voiceNoSpeechMsg: 'No speech was detected. Please click Start Speaking and try again.',

    // Post-Diagnosis Interactive Q&A (English)
    qaSectionTitle: 'Ask Questions About Your Plant',
    qaSectionSubtitle: 'Ask context-aware follow-up questions about your diagnosed plant, symptoms, prevention, or treatment.',
    qaContextCropLabel: 'Detected Crop:',
    qaContextDiseaseLabel: 'Detected Disease:',
    qaContextConfidenceLabel: 'Confidence:',
    qaInputPlaceholder: 'Type your question here (e.g. How can I control this disease?)...',
    qaSendBtn: 'Send Question',
    qaSendingBtn: 'Consulting Advisory Agent...',
    qaEmptyQuestionError: 'Please enter a question before sending.',
    qaSuggestedQuestionsTitle: 'Suggested Questions:',
    qaSuggestion1: 'How can I control this disease?',
    qaSuggestion2: 'What causes this disease?',
    qaSuggestion3: 'What organic remedies can I use?',
    qaSuggestion4: 'How can I prevent this in the future?',
    qaSuggestion5: 'When should I contact a KVK expert?',
    qaSuggestion6: 'What pesticide should I spray?',
    qaEmptyChatPrompt: 'No questions asked yet. Ask a question above or click a suggestion chip to consult the AI advisory agent.',
    qaListenAnswerBtn: '🔊 Listen',
    qaStopListeningAnswerBtn: '⏹ Stop',
    qaAiAgentBadge: 'Advisory Agent',
    qaFarmerBadge: 'You (Farmer)',
    qaTopicBadge: 'Topic:',
    qaUseMicBtn: '🎤 Speak Question',

    // Diagnosis History
    navHistory: 'History',
    historyTitle: 'My Diagnosis History',
    historySubtitle: 'View and track previous plant disease analyses and health assessments',
    historyEmptyTitle: 'No Diagnosis History Yet',
    historyEmptyDesc: 'You have not performed any plant disease analyses yet. Upload leaf photographs in Live Diagnosis to inspect your crops and save your records.',
    historyStartBtn: 'Launch Live Diagnosis',
    historyViewDetailsBtn: 'View Details',
    historyColCrop: 'Crop',
    historyColDisease: 'Diagnosis / Condition',
    historyColConfidence: 'Confidence',
    historyColStatus: 'Status',
    historyColImages: 'Images',
    historyColDate: 'Diagnosis Date',
    historyStatusHealthy: 'Healthy',
    historyStatusDiseased: 'Diseased',
    historyStatusUncertain: 'Inconclusive',
    historyTotalCount: 'Total Diagnoses:',
    historyPrevBtn: '← Previous',
    historyNextBtn: 'Next →',
    historyPageInfo: 'Page {current} of {total}',
    historyLoading: 'Loading diagnosis history...',
    historyErrorTitle: 'Error Loading History',
    historyRetryBtn: 'Retry',
    historyRefreshBtn: '🔄 Refresh',
    historyBackToProfile: '← Back to Profile',
  },

  kn: {
    // Navigation
    navBrand: 'ಪ್ಲಾಂಟ್-ಎಐ ಬೆಂಬಲ ವ್ಯವಸ್ಥೆ',
    navProjectBadge: 'PRJ-17',
    navOverview: 'ಅವಲೋಕನ ಮತ್ತು ವಿನ್ಯಾಸ',
    navLiveDiagnosis: 'ಲೈವ್ ಎಲೆ ರೋಗನಿರ್ಣಯ',
    navPhase2: 'ಹಂತ ೨ ಫಲಿತಾಂಶಗಳು',
    selectLanguage: 'ಭಾಷೆ:',
    langEnglish: 'ಇಂಗ್ಲಿಷ್',
    langKannada: 'ಕನ್ನಡ',

    // Hero / Page Header
    headerBadge: 'ಎಂಸಿಎ ಅಂತಿಮ ವರ್ಷದ ಯೋಜನೆ • PRJ-17',
    headerTitle: 'ಲೈವ್ ಬಹು-ಎಐ ಸಸ್ಯ ರೋಗನಿರ್ಣಯ ಮತ್ತು ಕೃಷಿ ಸಲಹಾ ವ್ಯವಸ್ಥೆ',
    headerSubtitle:
      'ಏಳು ಅನುಮೋದಿತ ಎಐ ಸಹಯೋಗಿ ಘಟಕಗಳ ಮೂಲಕ ನೈಜ-ಸಮಯದ ವಿಶ್ಲೇಷಣೆಗಾಗಿ ೧ ರಿಂದ ೩ ಎಲೆಯ ಛಾಯಾಚಿತ್ರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',

    // Overview Page
    overviewTitle: 'ಸಸ್ಯ ರೋಗ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಾಗಿ ಬಹು-ಎಐ ಏಜೆಂಟ್ ವಿನ್ಯಾಸ',
    overviewSubtitle:
      'ಅನುಮೋದಿತ ಏಳು-ಘಟಕಗಳ ವ್ಯವಸ್ಥೆ • ಕೃಷಿ ಜ್ಞಾನ ಭಂಡಾರ • ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಸ್ಥಳೀಕರಣ',
    overviewCtaBadge: 'ಹಂತ ೩ ಕಾರ್ಯಾರಂಭಗೊಂಡಿದೆ • ಲೈವ್ ವಿಶ್ಲೇಷಣೆ ಸಿದ್ಧವಾಗಿದೆ',
    overviewCtaTitle: 'ಲೈವ್ ಎಲೆ ರೋಗನಿರ್ಣಯ: ೧ ರಿಂದ ೩ ನೈಜ ಛಾಯಾಚಿತ್ರಗಳು • ಎಫಿಷಿಯೆಂಟ್‌ನೆಟ್-ಬಿ0',
    overviewCtaDesc:
      'ಗುಣಮಟ್ಟ ಮೌಲ್ಯಮಾಪನ, ಕಲೆಯ ವೈಶಿಷ್ಟ್ಯ ಹೊರತೆಗೆಯುವಿಕೆ, ಬಹು-ಕೋನ ಒಮ್ಮತ ಮತ್ತು ಅಧಿಕೃತ ಕೃಷಿ ಸಲಹೆಯನ್ನು ಪಡೆಯಲು ನಿಮ್ಮ ಕ್ಯಾಮೆರಾ ಅಥವಾ ಗ್ಯಾಲರಿಯಿಂದ ಎಲೆಯ ಚಿತ್ರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    overviewCtaBtn: 'ಲೈವ್ ರೋಗನಿರ್ಣಯ ಪ್ರಾರಂಭಿಸಿ →',

    phase2BannerBadge: 'ಹಂತ ೨ ಪೂರ್ಣಗೊಂಡಿದೆ • ಪ್ಲಾಂಟ್‌ವಿಲ್ಲೇಜ್ ಡೇಟಾಸೆಟ್',
    phase2BannerTitle: 'ಎಫಿಷಿಯೆಂಟ್‌ನೆಟ್-ಬಿ0 ಗಾಗಿ ೫೪,೩೦೫ ಎಲೆಯ ಛಾಯಾಚಿತ್ರಗಳು ಸಿದ್ಧಗೊಂಡಿವೆ • ಶೂನ್ಯ ಡೇಟಾ ಸೋರಿಕೆ',
    phase2BannerDesc: '೩೮ ವರ್ಗಗಳು • ೧೪ ಬೆಳೆಗಳು • ೭೦/೧೫/೧೫ ವಿಭಜನೆ • ಪೈಟಾರ್ಚ್ ಪರಿಶೀಲನೆ ಪೂರ್ಣ',
    phase2BannerBtn: 'ಹಂತ ೨ ಫಲಿತಾಂಶಗಳ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ವೀಕ್ಷಿಸಿ →',

    telemetryCardTitle: '೧. ಸಿಸ್ಟಮ್ ಟೆಲಿಮೆಟ್ರಿ',
    telemetryCardDesc: 'ಬ್ಯಾಕೆಂಡ್ ಸೇವೆ (FastAPI + Pydantic + JWT)',
    projectIdLabel: 'ಯೋಜನೆ ಐಡಿ:',
    statusLabel: 'ಸ್ಥಿತಿ:',
    versionLabel: 'ಆವೃತ್ತಿ:',
    dosagePolicyLabel: 'ಔಷಧ ಪ್ರಮಾಣ ನೀತಿ:',
    dosagePolicyValue: 'ಯಾವುದೇ ಅನುಮೋದಿತವಲ್ಲದ ಕೀಟನಾಶಕ ಪ್ರಮಾಣವಿಲ್ಲ',
    btnVerifyConnectivity: 'ಬ್ಯಾಕೆಂಡ್ ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ',

    compCardTitle: '೨. ಏಳು ಅನುಮೋದಿತ ಘಟಕಗಳು',
    compCardDesc: 'ಪ್ರಾಜೆಕ್ಟ್ ವಿವರಣೆ ದಾಖಲೆಯ ಪ್ರಕಾರ ಪರಿಶೀಲಿಸಲಾಗಿದೆ:',
    comp1Desc: '೧. ಚಿತ್ರ ಸಂಸ್ಕರಣಾ ಏಜೆಂಟ್: ಚಿತ್ರದ ಸ್ವರೂಪ, ಅಸ್ಪಷ್ಟತೆ, ಪ್ರಕಾಶಮಾನತೆ, ಕಾಂಟ್ರಾಸ್ಟ್ ಪರಿಶೀಲಿಸುತ್ತದೆ; ಸುಧಾರಿಸುತ್ತದೆ ಅಥವಾ ಕಳಪೆ ಎಂದು ಗುರುತಿಸುತ್ತದೆ.',
    comp2Desc: '೨. ವೈಶಿಷ್ಟ್ಯ ವಿಶ್ಲೇಷಣಾ ಏಜೆಂಟ್: ಎಲೆಯ ವಿಭಾಗೀಕರಣ, ಕಲೆಯ ವಿಸ್ತೀರ್ಣ ಅನುಪಾತ, ಬಣ್ಣ ಮತ್ತು ಟೆಕ್ಸ್ಚರ್ ಅಂಕಿಅಂಶಗಳನ್ನು ಲೆಕ್ಕಾಚಾರ ಮಾಡುತ್ತದೆ.',
    comp3Desc: '೩. ರೋಗ ಪತ್ತೆ ಮಾದರಿ: ೩೮ ವರ್ಗಗಳ ಮೇಲೆ ತರಬೇತಿ ಪಡೆದ ಎಫಿಷಿಯೆಂಟ್‌ನೆಟ್-ಬಿ0 ಮಾದರಿ.',
    comp4Desc: '೪. ಬಹು-ಚಿತ್ರ ಹೋಲಿಕೆ: ೧ ರಿಂದ ೩ ಚಿತ್ರಗಳನ್ನು ಹೋಲಿಸುತ್ತದೆ; ಒಮ್ಮತ = ಸಾಕ್ಷ್ಯ, ಸಂಘರ್ಷ = ಅನಿಶ್ಚಿತತೆ.',
    comp5Desc: '೫. ನಿರ್ಧಾರ ಏಜೆಂಟ್: ಎಲ್ಲಾ ಮೂಲಗಳ ಸಾಕ್ಷ್ಯಗಳನ್ನು ಸಂಶ್ಲೇಷಿಸಿ ಅನಿಶ್ಚಿತತೆಯ ರೇಟಿಂಗ್‌ನೊಂದಿಗೆ ಅಂತಿಮ ತೀರ್ಮಾನ ನೀಡುತ್ತದೆ.',
    comp6Desc: '೬. ಕೃಷಿ ಸಲಹಾ ಏಜೆಂಟ್: ಪರಿಶೀಲಿತ ಜ್ಞಾನ ಭಂಡಾರದಿಂದ ಸಲಹೆ ನೀಡುತ್ತದೆ (ಲಕ್ಷಣಗಳು, ಕೃಷಿ ಕ್ರಮಗಳು, ಸಾವಯವ ನಿಯಂತ್ರಣ, ಮುನ್ನೆಚ್ಚರಿಕೆ; ಯಾವುದೇ ಔಷಧ ಪ್ರಮಾಣಗಳಿಲ್ಲ).',
    comp7Desc: '೭. ಭಾಷಾಂತರ ಪದರ: ಸಂಶ್ಲೇಷಿತ ಫಲಿತಾಂಶಗಳನ್ನು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ಗೆ ಪರಿವರ್ತಿಸುತ್ತದೆ.',

    simCardTitle: '೩. ಏಳು-ಘಟಕಗಳ ಪೈಪ್‌ಲೈನ್ ಸಿಮ್ಯುಲೇಶನ್ ಮತ್ತು ವಿನ್ಯಾಸ ಪರಿಶೀಲನೆ',
    simCardDesc:
      'ಏಳು ಘಟಕಗಳ ಮೂಲಕ ಎಲೆಯ ಮೌಲ್ಯಮಾಪನವನ್ನು ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಿ. ನಿಮ್ಮ ನೈಜ ಎಲೆಯ ಫೋಟೋದೊಂದಿಗೆ ನೇರ ಪರೀಕ್ಷೆಗಾಗಿ ಲೈವ್ ಎಲೆ ರೋಗನಿರ್ಣಯ ಪುಟವನ್ನು ಬಳಸಿ.',
    simSelectCrop: 'ಬೆಳೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ:',
    simSelectDisease: 'ರೋಗದ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ:',
    simImagesSubmitted: 'ಸಲ್ಲಿಸಲಾದ ಚಿತ್ರಗಳು (೧ ರಿಂದ ೩):',
    simOpt1: '೧ ಚಿತ್ರ (ಏಕ ಕೋನದ ಬೇಸ್‌ಲೈನ್)',
    simOpt2: '೨ ಚಿತ್ರಗಳು (ಬಹು-ಕೋನ ಪರಿಶೀಲನೆ)',
    simOpt3: '೩ ಚಿತ್ರಗಳು (ಸಂಪೂರ್ಣ ಬಹು-ಕೋನ ಹೋಲಿಕೆ)',
    simBtnRun: '೭-ಘಟಕಗಳ ಪೈಪ್‌ಲೈನ್ ಚಲಾಯಿಸಿ',
    simBtnEvaluating: 'ಪೈಪ್‌ಲೈನ್ ಮೌಲ್ಯಮಾಪನ ಮಾಡಲಾಗುತ್ತಿದೆ...',
    simQualityBadge: 'ಚಿತ್ರದ ಗುಣಮಟ್ಟ:',
    simFeatureBadge: 'ವೈಶಿಷ್ಟ್ಯ ಹೊರತೆಗೆಯುವಿಕೆ:',
    simLesionsPrefix: 'ಕಲೆಯ ಪ್ರಮಾಣ:',
    simMultiBadge: 'ಬಹು-ಚಿತ್ರ',
    simUncertaintyBadge: 'ಅನಿಶ್ಚಿತತೆಯ ಮಟ್ಟ:',
    simConsensusAgreed: 'ಚಿತ್ರಗಳ ನಡುವೆ ಬಲವಾದ ಒಮ್ಮತ',
    simConsensusBaseline: 'ಏಕ ಚಿತ್ರದ ಬೇಸ್‌ಲೈನ್',
    simDecisionTitle: 'ನಿರ್ಧಾರ ಏಜೆಂಟ್ ಅಂತಿಮ ತೀರ್ಮಾನ:',
    footerText: 'PRJ-17 • ಮಾಸ್ಟರ್ ಆಫ್ ಕಂಪ್ಯೂಟರ್ ಅಪ್ಲಿಕೇಶನ್ಸ್ • ಚಾಣಕ್ಯ ವಿಶ್ವವಿದ್ಯಾಲಯ',

    // Component Pill Bar
    pillComp1: '೧. ಚಿತ್ರ ಸಂಸ್ಕರಣೆ',
    pillComp2: '೨. ವೈಶಿಷ್ಟ್ಯ ವಿಶ್ಲೇಷಣೆ',
    pillComp3: '೩. ರೋಗ ಪತ್ತೆ',
    pillComp4: '೪. ಬಹು-ಚಿತ್ರ ಹೋಲಿಕೆ',
    pillComp5: '೫. ನಿರ್ಧಾರ ಏಜೆಂಟ್',
    pillComp6: '೬. ಕೃಷಿ ಸಲಹೆ',
    pillComp7: '೭. ಭಾಷಾಂತರ ಪದರ',

    // Model Telemetry Bar
    modelStatusTitle: 'ರೋಗ ಪತ್ತೆ ಮಾದರಿ (ಘಟಕ ೩):',
    modelArch: 'ಎಫಿಷಿಯೆಂಟ್‌ನೆಟ್-ಬಿ0 (೩೮ ವರ್ಗಗಳು)',
    modelWeightsLoaded: 'ಮಾದರಿ ತೂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    modelParams: '೪,೦೫೬,೨೨೬ ನಿಯತಾಂಕಗಳು',
    modelDevice: 'ಸಾಧನ: ಸಿಪಿಯು / ಪೈಟಾರ್ಚ್',
    backendOnline: 'ಫಾಸ್ಟ್‌ಎಪಿಐ ಆನ್‌ಲೈನ್',
    backendOffline: 'ಫಾಸ್ಟ್‌ಎಪಿಐ ಸ್ಟ್ಯಾಂಡ್‌ಬೈ',

    // Upload Section
    uploadSectionTitle: 'ಎಲೆಯ ಛಾಯಾಚಿತ್ರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (೧ ರಿಂದ ೩ ಚಿತ್ರಗಳು)',
    uploadSectionSubtitle:
      'ಬಹು-ಕೋನ ವಿಶ್ಲೇಷಣೆ: ಗರಿಷ್ಠ ೩ ಎಲೆಯ ಚಿತ್ರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (ಉದಾ. ಮೇಲ್ಭಾಗ, ಕೆಳಭಾಗ, ಅಥವಾ ಹತ್ತಿರದ ಕಲೆಯ ನೋಟ).',
    dragDropText: 'ಇಲ್ಲಿ ಎಲೆಯ ಫೋಟೋಗಳನ್ನು ಡ್ರ್ಯಾಗ್ & ಡ್ರಾಪ್ ಮಾಡಿ, ಅಥವಾ ಆಯ್ಕೆ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ',
    supportedFormats: 'ಬೆಂಬಲಿತ ಸ್ವರೂಪಗಳು: JPEG, PNG, WEBP (ಗರಿಷ್ಠ ೩ ಚಿತ್ರಗಳು, ತಲಾ ೧೦MB ವರೆಗೆ)',
    btnBrowse: 'ಫೈಲ್‌ಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    primaryLeaf: 'ಚಿತ್ರ ೧ (ಪ್ರಾಥಮಿಕ ಎಲೆ)',
    angleLeaf2: 'ಚಿತ್ರ ೨ (ಕೋನ ೨)',
    angleLeaf3: 'ಚಿತ್ರ ೩ (ಕೋನ ೩)',
    addImagePrefix: 'ಚಿತ್ರ ಸೇರಿಸಿ',
    optionalTag: '(ಐಚ್ಛಿಕ)',
    removeImage: 'ತೆಗೆದುಹಾಕಿ',
    clearAll: 'ಎಲ್ಲಾ ಚಿತ್ರಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ',
    selectedLeafPhotos: 'ಆಯ್ಕೆಮಾಡಲಾದ ಎಲೆಯ ಛಾಯಾಚಿತ್ರಗಳು',
    imagesWord: 'ಚಿತ್ರಗಳು',
    selectCropHint: 'ಬೆಳೆ ಪ್ರಕಾರ (ಐಚ್ಛಿಕ ಸುಳಿವು):',
    allCrops: 'ಸ್ವಯಂ ಪತ್ತೆ (ಎಲ್ಲಾ ೧೪ ಬೆಳೆಗಳು)',
    btnAnalyze: '೭-ಘಟಕಗಳ ಎಐ ಪೈಪ್‌ಲೈನ್‌ನೊಂದಿಗೆ ವಿಶ್ಲೇಷಿಸಿ',
    btnAnalyzing: '೭ ಘಟಕಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',

    // Pipeline Progress Steps
    progressTitle: 'ಏಳು ಎಐ ಘಟಕಗಳ ವಿಶ್ಲೇಷಣೆ ಪ್ರಗತಿಯಲ್ಲಿದೆ...',
    progressStep1: 'ಘಟಕ ೧: ಚಿತ್ರದ ಗುಣಮಟ್ಟ ಮತ್ತು ಅಸ್ಪಷ್ಟತೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    progressStep2: 'ಘಟಕ ೨: ಎಲೆಯ ವಿಭಾಗೀಕರಣ ಮತ್ತು ಕಲೆಯ ಅನುಪಾತ ಲೆಕ್ಕಾಚಾರ...',
    progressStep3: 'ಘಟಕ ೩: ಎಫಿಷಿಯೆಂಟ್‌ನೆಟ್-ಬಿ0 ನರ ಜಾಲದ ಮುನ್ಸೂಚನೆ (೩೮ ವರ್ಗಗಳು)...',
    progressStep4: 'ಘಟಕ ೪: ಬಹು-ಚಿತ್ರಗಳ ಒಮ್ಮತ ಮತ್ತು ವ್ಯತ್ಯಾಸದ ಮೌಲ್ಯಮಾಪನ...',
    progressStep5: 'ಘಟಕ ೫: ನಿರ್ಧಾರ ಏಜೆಂಟ್ ಮೂಲಕ ಸಾಕ್ಷ್ಯಗಳ ಸಮಗ್ರ ತೀರ್ಮಾನ...',
    progressStep6: 'ಘಟಕ ೬: ಕೃಷಿ ಜ್ಞಾನ ಭಂಡಾರದಿಂದ ಸಲಹೆ ಪಡೆಯಲಾಗುತ್ತಿದೆ...',
    progressStep7: 'ಘಟಕ ೭: ಫಲಿತಾಂಶಗಳನ್ನು ಅಧಿಕೃತ ಭಾಷೆಗೆ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...',

    // Validation & Alerts
    errorNoImages: 'ವಿಶ್ಲೇಷಣೆ ಆರಂಭಿಸಲು ಕನಿಷ್ಠ ೧ ಎಲೆಯ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    errorMaxImages: 'ಹೋಲಿಕೆಗಾಗಿ ಗರಿಷ್ಠ ೩ ಚಿತ್ರಗಳನ್ನು ಮಾತ್ರ ಸಲ್ಲಿಸಬಹುದು.',
    errorFileSize: 'ಚಿತ್ರದ ಗಾತ್ರವು ೧೦MB ಗಿಂತ ಹೆಚ್ಚಾಗಿದೆ. ದಯವಿಟ್ಟು ಸಣ್ಣ ಚಿತ್ರವನ್ನು ಬಳಸಿ.',
    errorFileType: 'ಕೇವಲ JPEG, PNG, ಮತ್ತು WEBP ಚಿತ್ರ ಸ್ವರೂಪಗಳನ್ನು ಮಾತ್ರ ಬೆಂಬಲಿಸಲಾಗುತ್ತದೆ.',

    // Results View
    resultsTitle: 'ಏಳು-ಘಟಕಗಳ ಸಹಯೋಗಿ ವಿಶ್ಲೇಷಣಾ ವರದಿ',
    resultsSubtitle: 'ಯಾವುದೇ ಕೃತಕ ಅನುಕರಣೆಯಿಲ್ಲದೆ ನೈಜ ಮಾದರಿಯಿಂದ ವಿಶ್ಲೇಷಿಸಲಾದ ಅಧಿಕೃತ ವರದಿ.',
    btnDownloadPdf: 'ವೃತ್ತಿಪರ PDF ವರದಿಯನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
    btnDownloadingPdf: 'PDF ವರದಿ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...',
    pdfDownloadError: 'PDF ವರದಿಯನ್ನು ಸಿದ್ಧಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    btnAnalyzeAnother: 'ಮತ್ತೊಂದು ಎಲೆಯ ಮಾದರಿಯನ್ನು ವಿಶ್ಲೇಷಿಸಿ',
    decisionHeroTitle: 'ನಿರ್ಧಾರ ಏಜೆಂಟ್ ಅಂತಿಮ ತೀರ್ಮಾನ',
    confidenceLabel: 'ವಿಶ್ವಾಸಾರ್ಹತೆ ಸ್ಕೋರ್:',
    uncertaintyLabel: 'ಅನಿಶ್ಚಿತತೆಯ ಮಟ್ಟ:',
    uncertaintyLow: 'ಕಡಿಮೆ ಅನಿಶ್ಚಿತತೆ',
    uncertaintyModerate: 'ಮಧ್ಯಮ ಅನಿಶ್ಚಿತತೆ',
    uncertaintyHigh: 'ಹೆಚ್ಚಿನ ಅನಿಶ್ಚಿತತೆ',
    healthyStatus: 'ಆರೋಗ್ಯಕರ ಸಸ್ಯದ ಎಲೆ (ಯಾವುದೇ ರೋಗಕಾರಕವಿಲ್ಲ)',
    diseasedStatus: 'ಸಸ್ಯ ರೋಗದ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ',
    reuploadStatus: 'ಮತ್ತೊಂದು ಸ್ಪಷ್ಟ ಎಲೆಯ ಚಿತ್ರದ ಅಗತ್ಯವಿದೆ',
    uncertainStatus: 'ಅನಿಶ್ಚಿತ / ಪರಸ್ಪರ ವಿರೋಧಾಭಾಸದ ಫಲಿತಾಂಶ',
    reuploadHeroCrop: 'ಚಿತ್ರದ ಗುಣಮಟ್ಟ ಪರಿಶೀಲನೆ',
    reuploadHeroTitle: 'ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾದ ಎಲೆಯ ಫೋಟೋವನ್ನು ಮರು-ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    reuploadRecommendationLabel: 'ಶಿಫಾರಸು ಮಾಡಿದ ಕ್ರಮ:',
    overviewApiError: 'ಬ್ಯಾಕೆಂಡ್ ಎಪಿಐನಿಂದ ಕೃಷಿ ಸಲಹೆಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಪೋರ್ಟ್ 8000 ನಲ್ಲಿ FastAPI ಚಾಲನೆಯಲ್ಲಿದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.',
    decisionReasoning: 'ಕೃಷಿ ತಾರ್ಕಿಕ ವಿವರ ಮತ್ತು ಸಾಕ್ಷ್ಯಗಳು:',

    // Component 1 & 2 Card
    comp1Title: '೧. ಚಿತ್ರ ಸಂಸ್ಕರಣಾ ಏಜೆಂಟ್',
    comp2Title: '೨. ವೈಶಿಷ್ಟ್ಯ ವಿಶ್ಲೇಷಣಾ ಏಜೆಂಟ್',
    imageTabPrefix: 'ಚಿತ್ರ',
    imageQualityStatus: 'ಗುಣಮಟ್ಟದ ಸ್ಥಿತಿ:',
    blurVariance: 'ಲ್ಯಾಪ್ಲಾಸಿಯನ್ ವ್ಯತ್ಯಾಸ (ಅಸ್ಪಷ್ಟತೆ):',
    sharpnessUsable: 'ಸ್ಪಷ್ಟ ಮತ್ತು ಉಪಯುಕ್ತ',
    sharpnessEnhanced: 'ಸುಧಾರಿತ ಗುಣಮಟ್ಟ',
    sharpnessUnusable: 'ಕಳಪೆ ಗುಣಮಟ್ಟ / ಮಸುಕಾದ',
    brightness: 'ಸರಾಸರಿ ಪ್ರಕಾಶಮಾನತೆ:',
    contrast: 'ಕಾಂಟ್ರಾಸ್ಟ್ ಮಟ್ಟ:',
    dimensions: 'ರೆಸಲ್ಯೂಶನ್:',
    leafCoverage: 'ಎಲೆಯ ವ್ಯಾಪ್ತಿ ಪ್ರಮಾಣ:',
    lesionArea: 'ಅಂದಾಜು ಕಲೆಯ ವಿಸ್ತೀರ್ಣ:',
    chlorosisIndex: 'ಹಳದಿ ರೋಗದ ಸೂಚ್ಯಂಕ:',
    textureContrast: 'ಟೆಕ್ಸ್ಚರ್ ಕಾಂಟ್ರಾಸ್ಟ್:',
    textureHomogeneity: 'ಟೆಕ್ಸ್ಚರ್ ಏಕರೂಪತೆ:',

    // Component 3 Card
    comp3Title: '೩. ರೋಗ ಪತ್ತೆ ಮಾದರಿ (EfficientNet-B0)',
    comp3Chip: '೩೮ ವರ್ಗಗಳು • PyTorch',
    comp3FarmerTitle: '೩. ರೋಗ ಪತ್ತೆ ಮತ್ತು ವರ್ಗೀಕರಣ',
    comp3FarmerChip: 'ಎಐ ಮುನ್ಸೂಚನೆ',
    farmerWelcomeGreeting: 'ಸ್ವಾಗತ',
    farmerWelcomePortal: 'ಲೈವ್ ಎಲೆ ರೋಗನಿರ್ಣಯ ಮತ್ತು ಕೃಷಿ ಸಲಹಾ ಕೇಂದ್ರ',
    farmerWelcomeReady: 'ಲೈವ್ ಎಲೆ ರೋಗನಿರ್ಣಯ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗೆ ಸಿದ್ಧವಾಗಿದೆ.',
    topPrediction: 'ಪ್ರಮುಖ ರೋಗ ಮುನ್ಸೂಚನೆ:',
    top5Candidates: 'ಟಾಪ್-೫ ಸಂಭಾವ್ಯ ರೋಗಗಳು (ಸಾಫ್ಟ್‌ಮ್ಯಾಕ್ಸ್ ಸಂಭವನೀಯತೆ):',
    classRank: 'ಶ್ರೇಣಿ',
    candidateClass: 'ಸಂಭಾವ್ಯ ರೋಗ ವರ್ಗ',
    probability: 'ಸಂಭವನೀಯತೆ',

    // Component 4 Card
    comp4Title: '೪. ಬಹು-ಚಿತ್ರ ಹೋಲಿಕೆ ಏಜೆಂಟ್',
    imagesEvaluated: 'ವಿಶ್ಲೇಷಿಸಲಾದ ಚಿತ್ರಗಳು:',
    consensusState: 'ಒಮ್ಮತದ ಸ್ಥಿತಿ:',
    agreementLevel: 'ಹೋಲಿಕೆಯ ಮಟ್ಟ:',
    agreementRatio: 'ಚಿತ್ರಗಳ ನಡುವಿನ ಹೊಂದಾಣಿಕೆ:',
    confidenceVariance: 'ವಿಶ್ವಾಸಾರ್ಹತೆಯ ವ್ಯತ್ಯಾಸ:',
    consensusNotes: 'ಒಮ್ಮತದ ವಿವರ:',
    agreementStrong: 'ಬಲವಾದ ಒಮ್ಮತ',
    agreementBaseline: 'ಏಕ ಚಿತ್ರದ ಬೇಸ್‌ಲೈನ್',
    agreementPartial: 'ಭಾಗಶಃ ಹೊಂದಾಣಿಕೆ',
    agreementConflict: 'ಸಂಘರ್ಷದ ಸಂಕೇತಗಳು',
    consensusConsolidated: 'ಎಲ್ಲಾ ಸಲ್ಲಿಸಿದ ಎಲೆಯ ಚಿತ್ರಗಳು ರೋಗನಿರ್ಣಯವನ್ನು ಸ್ಥಿರವಾಗಿ ಬೆಂಬಲಿಸುತ್ತವೆ. ಇದನ್ನು ಬಲವಾದ ಸಾಕ್ಷ್ಯವೆಂದು ಪರಿಗಣಿಸಲಾಗಿದೆ.',
    consensusBaselineNote: 'ಒಂದೇ ಎಲೆಯ ಚಿತ್ರವನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗಿದೆ. ಬೇಸ್‌ಲೈನ್ ನರ ಜಾಲ ಮುನ್ಸೂಚನೆ ಸ್ಥಾಪಿಸಲಾಗಿದೆ.',

    // Component 5 Card
    comp5Title: '೫. ನಿರ್ಧಾರ ಏಜೆಂಟ್ ಸಂಶ್ಲೇಷಣೆ',
    comp5Chip: 'ಸಾಕ್ಷ್ಯ ಸಂಶ್ಲೇಷಣೆ',
    finalDiagnosis: 'ಅಂತಿಮ ಬಹು-ಮೂಲ ರೋಗನಿರ್ಣಯ:',

    // Component 6 & 7 Card
    comp6Title: '೬. ಕೃಷಿ ಸಲಹಾ ಏಜೆಂಟ್',
    comp7Title: '೭. ಭಾಷಾಂತರ ಪದರ',
    advisoryProtocolSubtitle: 'ಅಧಿಕೃತ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರದ ಜ್ಞಾನ ಶಿಷ್ಟಾಚಾರ',
    symptomsHeader: 'ಗುರುತಿಸಲಾದ ರೋಗ ಲಕ್ಷಣಗಳು',
    culturalHeader: 'ಕೃಷಿ ಹಾಗೂ ಕ್ಷೇತ್ರ ನಿರ್ವಹಣಾ ಕ್ರಮಗಳು',
    organicHeader: 'ಸಾವಯವ ಮತ್ತು ಜೈವಿಕ ನಿಯಂತ್ರಣ ವಿಧಾನಗಳು',
    preventativeHeader: 'ರೋಗ ತಡೆಗಟ್ಟುವ ಮುನ್ನೆಚ್ಚರಿಕೆ ಕ್ರಮಗಳು',
    kvkGuidanceHeader: 'ತಜ್ಞರ ಸಮಾಲೋಚನೆ (ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ)',
    safetyPolicyHeader: 'ಕಟ್ಟುನಿಟ್ಟಾದ ಕೃಷಿ ರಸಾಯನಿಕ ಸುರಕ್ಷತಾ ನೀತಿ',
    safetyPolicyText:
      'ಕಟ್ಟುನಿಟ್ಟಾದ ಸುರಕ್ಷತಾ ನೀತಿ: ಈ ವ್ಯವಸ್ಥೆಯು ಯಾವುದೇ ಕೃತಕ ರಾಸಾಯನಿಕ ಅಥವಾ ಕೀಟನಾಶಕಗಳ ಪ್ರಮಾಣವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ. ಅಧಿಕೃತ ಮತ್ತು ಸುರಕ್ಷಿತ ಚಿಕಿತ್ಸೆಗಾಗಿ ನಿಮ್ಮ ಸ್ಥಳೀಯ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',

    // Auth & Farmer Profile (Kannada)
    navLogin: 'ಲಾಗಿನ್',
    navRegister: 'ನೋಂದಣಿ',
    navFarmerProfile: 'ರೈತರ ಪ್ರೊಫೈಲ್',
    navLogout: 'ಲಾಗ್‌ಔಟ್',

    // Login
    loginTitle: 'ರೈತರ ಲಾಗಿನ್',
    loginSubtitle: 'ವೈಯಕ್ತಿಕಗೊಳಿಸಿದ ಸಸ್ಯ ರೋಗ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳನ್ನು ಪಡೆಯಿರಿ.',
    loginEmailLabel: 'ಇಮೇಲ್ ವಿಳಾಸ',
    loginEmailPlaceholder: 'ಉದಾ: farmer@example.com',
    loginPasswordLabel: 'ಗುಪ್ತಪದ (ಪಾಸ್‌ವರ್ಡ್)',
    loginPasswordPlaceholder: 'ನಿಮ್ಮ ಗುಪ್ತಪದವನ್ನು ನಮೂದಿಸಿ',
    loginSubmitBtn: 'ಪ್ಲಾಂಟ್-ಎಐ ಗೆ ಲಾಗಿನ್ ಮಾಡಿ',
    loginLoadingBtn: 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    loginNoAccountPrompt: 'ಖಾತೆ ಇಲ್ಲವೇ?',
    loginRegisterLink: 'ಇಲ್ಲಿ ನೋಂದಣಿ ಮಾಡಿ',
    loginSuccessMsg: 'ಸ್ವಾಗತ! ಲಾಗಿನ್ ಯಶಸ್ವಿಯಾಗಿದೆ.',

    // Registration
    registerTitle: 'ರೈತರ ನೋಂದಣಿ',
    registerSubtitle: 'ದ್ವಿಭಾಷಾ ಸಸ್ಯ ರೋಗನಿರ್ಣಯ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳಿಗಾಗಿ ನಿಮ್ಮ ಉಚಿತ ಖಾತೆಯನ್ನು ರಚಿಸಿ.',
    registerFullNameLabel: 'ಪೂರ್ಣ ಹೆಸರು',
    registerFullNamePlaceholder: 'ಉದಾ: ರಮೇಶ್ ಗೌಡ',
    registerEmailLabel: 'ಇಮೇಲ್ ವಿಳಾಸ',
    registerEmailPlaceholder: 'ಉದಾ: ramesh@karnataka.org',
    registerMobileLabel: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    registerMobilePlaceholder: 'ಉದಾ: 9845012345 (೧೦ ಅಂಕಿಗಳು)',
    registerPasswordLabel: 'ಗುಪ್ತಪದ (ಪಾಸ್‌ವರ್ಡ್)',
    registerPasswordPlaceholder: 'ಕನಿಷ್ಠ ೬ ಅಕ್ಷರಗಳು',
    registerConfirmPasswordLabel: 'ಗುಪ್ತಪದ ದೃಢೀಕರಿಸಿ',
    registerConfirmPasswordPlaceholder: 'ಗುಪ್ತಪದವನ್ನು ಮತ್ತೊಮ್ಮೆ ನಮೂದಿಸಿ',
    registerLanguageLabel: 'ಆದ್ಯತೆಯ ಭಾಷೆ',
    registerLanguageEn: 'English (ಇಂಗ್ಲಿಷ್)',
    registerLanguageKn: 'ಕನ್ನಡ (Kannada)',
    registerSubmitBtn: 'ರೈತರ ಖಾತೆಯನ್ನು ನೋಂದಾಯಿಸಿ',
    registerLoadingBtn: 'ಖಾತೆ ರಚಿಸಲಾಗುತ್ತಿದೆ...',
    registerHasAccountPrompt: 'ಈಗಾಗಲೇ ಖಾತೆ ಹೊಂದಿದ್ದೀರಾ?',
    registerLoginLink: 'ಇಲ್ಲಿ ಲಾಗಿನ್ ಮಾಡಿ',
    registerSuccessMsg: 'ಖಾತೆಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ರಚಿಸಲಾಗಿದೆ! ಈಗ ಲಾಗಿನ್ ಮಾಡಿ.',

    // Farmer Profile
    profileTitle: 'ರೈತರ ಪ್ರೊಫೈಲ್',
    profileSubtitle: 'ನಿಮ್ಮ ಪರಿಶೀಲಿಸಿದ ವಿವರಗಳು ಮತ್ತು ಭಾಷಾ ಆದ್ಯತೆ.',
    profileNameLabel: 'ರೈತರ ಹೆಸರು',
    profileEmailLabel: 'ನೋಂದಾಯಿತ ಇಮೇಲ್',
    profileMobileLabel: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    profileLanguageLabel: 'ಆದ್ಯತೆಯ ಭಾಷೆ',
    profileStatusLabel: 'ಖಾತೆಯ ಸ್ಥಿತಿ',
    profileStatusActive: 'ಸಕ್ರಿಯ ಮತ್ತು ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    profileLogoutBtn: 'ಲಾಗ್‌ಔಟ್ ಮಾಡಿ',
    profileCloseBtn: 'ಮುಚ್ಚಿ',
    profileBackToAppBtn: 'ರೋಗನಿರ್ಣಯಕ್ಕೆ ಹಿಂತಿರುಗಿ',
    profileLoggedInAs: 'ಲಾಗಿನ್ ಆಗಿರುವ ರೈತರು',

    // Validation & Errors
    authErrorEmailRequired: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.',
    authErrorPasswordRequired: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಗುಪ್ತಪದವನ್ನು ನಮೂದಿಸಿ.',
    authErrorPasswordMismatch: 'ಗುಪ್ತಪದಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ. ಪರಿಶೀಲಿಸಿ.',
    authErrorNameRequired: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    authErrorMobileRequired: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ೧೦-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
    authRequiredDiagnosisNotice: 'ಸಸ್ಯ ರೋಗನಿರ್ಣಯವನ್ನು ಪಡೆಯಲು ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ ಅಥವಾ ನೋಂದಾಯಿಸಿ.',

    // Voice Assistance (Kannada)
    voiceAssistantTitle: 'ಬಹುಭಾಷಾ ಧ್ವನಿ ಸಹಾಯಕ',
    voiceInputSectionTitle: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್ (ಮಾತಿನಿಂದ ಪಠ್ಯ)',
    voiceInputPrompt: 'ಬೆಳೆಯ ಹೆಸರು ಅಥವಾ ಎಲೆಯ ರೋಗ ಲಕ್ಷಣಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ:',
    btnStartSpeaking: '🎤 ಧ್ವನಿ ಪ್ರಾರಂಭಿಸಿ',
    btnStopListening: '⏹ ಆಲಿಸುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
    listeningBadge: 'ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಆಲಿಸಲಾಗುತ್ತಿದೆ...',
    cropDetectedMsg: 'ಗುರುತಿಸಲಾದ ಮತ್ತು ಆಯ್ಕೆಮಾಡಲಾದ ಬೆಳೆ:',
    recognizedSpeechTitle: 'ಗುರುತಿಸಲಾದ ಮಾತಿನ ಪಠ್ಯ:',
    recognizedSpeechPlaceholder: 'ನೀವು ಮಾತನಾಡುವ ಮಾತುಗಳು ಇಲ್ಲಿ ನೈಜ ಸಮಯದಲ್ಲಿ ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತವೆ...',
    voiceOutputSectionTitle: 'ಆಡಿಯೋ ಕೃಷಿ ಸಲಹಾ ವಾಚಕ (ಪಠ್ಯದಿಂದ ಮಾತು)',
    btnReadResults: '🔊 ಫಲಿತಾಂಶವನ್ನು ಆಲಿಸಿ',
    btnPause: '⏸ ವಿರಾಮ',
    btnResume: '▶️ ಮುಂದುವರಿಸಿ',
    btnReplay: '🔁 ಪುನರಾವರ್ತಿಸಿ',
    btnStopSpeech: '⏹ ನಿಲ್ಲಿಸಿ',
    audioPlayingState: 'ಕನ್ನಡದಲ್ಲಿ ಕೃಷಿ ಸಲಹೆಯನ್ನು ಓದಲಾಗುತ್ತಿದೆ...',
    audioPausedState: 'ಆಡಿಯೋ ಓದುವಿಕೆ ವಿರಾಮದಲ್ಲಿದೆ.',
    audioFinishedState: 'ಸಲಹಾ ಓದುವಿಕೆ ಪೂರ್ಣಗೊಂಡಿದೆ.',
    audioLanguageBadge: 'ಕನ್ನಡ ಧ್ವನಿ',
    voiceNotSupportedTitle: 'ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ',
    voiceNotSupportedMsg: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು Chrome ಅಥವಾ Edge ಬಳಸಿ.',
    synthNotSupportedMsg: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಪಠ್ಯದಿಂದ ಮಾತು (TTS) ಬೆಂಬಲಿತವಾಗಿಲ್ಲ.',
    voicePermissionDeniedMsg: 'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ.',
    voiceNoSpeechMsg: 'ಯಾವುದೇ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಮಾತನಾಡಿ.',

    // Post-Diagnosis Interactive Q&A (Kannada)
    qaSectionTitle: 'ನಿಮ್ಮ ಬೆಳೆಯ ಬಗ್ಗೆ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ',
    qaSectionSubtitle: 'ಪತ್ತೆಯಾದ ಬೆಳೆ, ರೋಗದ ಲಕ್ಷಣಗಳು, ನಿಯಂತ್ರಣ ಅಥವಾ ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳ ಬಗ್ಗೆ ನೇರವಾಗಿ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ.',
    qaContextCropLabel: 'ಗುರುತಿಸಲಾದ ಬೆಳೆ:',
    qaContextDiseaseLabel: 'ಗುರುತಿಸಲಾದ ರೋಗ:',
    qaContextConfidenceLabel: 'ವಿಶ್ವಾಸಾರ್ಹತೆ:',
    qaInputPlaceholder: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ (ಉದಾ: ಈ ರೋಗವನ್ನು ಹೇಗೆ ನಿಯಂತ್ರಿಸುವುದು?)...',
    qaSendBtn: 'ಪ್ರಶ್ನೆ ಕೇಳಿ',
    qaSendingBtn: 'ಕೃಷಿ ಸಲಹಾ ಏಜೆಂಟ್ ವಿಶ್ಲೇಷಿಸುತ್ತಿದೆ...',
    qaEmptyQuestionError: 'ದಯವಿಟ್ಟು ಕಳುಹಿಸುವ ಮುನ್ನ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಬರೆಯಿರಿ.',
    qaSuggestedQuestionsTitle: 'ಸಲಹೆ ನೀಡಲಾದ ಪ್ರಶ್ನೆಗಳು:',
    qaSuggestion1: 'ಈ ರೋಗವನ್ನು ಹೇಗೆ ನಿಯಂತ್ರಿಸುವುದು?',
    qaSuggestion2: 'ಈ ರೋಗಕ್ಕೆ ಕಾರಣವೇನು?',
    qaSuggestion3: 'ಯಾವ ಸಾವಯವ ಪರಿಹಾರಗಳನ್ನು ಬಳಸಬಹುದು?',
    qaSuggestion4: 'ಮುಂದಿನ ದಿನಗಳಲ್ಲಿ ಇದನ್ನು ಹೇಗೆ ತಡೆಗಟ್ಟುವುದು?',
    qaSuggestion5: 'ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರವನ್ನು (KVK) ಯಾವಾಗ ಸಂಪರ್ಕಿಸಬೇಕು?',
    qaSuggestion6: 'ಯಾವ ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಬೇಕು?',
    qaEmptyChatPrompt: 'ಇನ್ನೂ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಲಾಗಿಲ್ಲ. ಮೇಲೆ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಬರೆಯಿರಿ ಅಥವಾ ಸಲಹಾ ಚಿಪ್ಸ್ ಕ್ಲಿಕ್ ಮಾಡಿ.',
    qaListenAnswerBtn: '🔊 ಆಲಿಸಿ',
    qaStopListeningAnswerBtn: '⏹ ನಿಲ್ಲಿಸಿ',
    qaAiAgentBadge: 'ಕೃಷಿ ಸಲಹಾ ಏಜೆಂಟ್',
    qaFarmerBadge: 'ನೀವು (ರೈತರು)',
    qaTopicBadge: 'ವಿಷಯ:',
    qaUseMicBtn: '🎤 ಧ್ವನಿ ಮೂಲಕ ಪ್ರಶ್ನೆ ಕೇಳಿ',

    // Diagnosis History
    navHistory: 'ಇತಿಹಾಸ',
    historyTitle: 'ನನ್ನ ರೋಗ ನಿರ್ಣಯ ಇತಿಹಾಸ',
    historySubtitle: 'ಹಿಂದಿನ ಸಸ್ಯ ರೋಗ ಮುನ್ನೋಟಗಳು ಮತ್ತು ಆರೋಗ್ಯ ದಾಖಲೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ',
    historyEmptyTitle: 'ಇನ್ನೂ ಯಾವುದೇ ರೋಗ ನಿರ್ಣಯ ಇತಿಹಾಸವಿಲ್ಲ',
    historyEmptyDesc: 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಸಸ್ಯ ರೋಗ ವಿಶ್ಲೇಷಣೆ ನಡೆಸಿಲ್ಲ. ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ಪರೀಕ್ಷಿಸಲು ಮತ್ತು ದಾಖಲೆಗಳನ್ನು ಸಂಗ್ರಹಿಸಲು ಲೈವ್ ರೋಗನಿರ್ಣಯದಲ್ಲಿ ಎಲೆಗಳ ಫೋಟೋಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    historyStartBtn: 'ಲೈವ್ ರೋಗನಿರ್ಣಯ ಪ್ರಾರಂಭಿಸಿ',
    historyViewDetailsBtn: 'ವಿವರಗಳನ್ನು ವೀಕ್ಷಿಸಿ',
    historyColCrop: 'ಬೆಳೆ',
    historyColDisease: 'ರೋಗ ನಿರ್ಣಯ / ಸ್ಥಿತಿ',
    historyColConfidence: 'ವಿಶ್ವಾಸಾರ್ಹತೆ',
    historyColStatus: 'ಸ್ಥಿತಿ',
    historyColImages: 'ಚಿತ್ರಗಳು',
    historyColDate: 'ದಿನಾಂಕ ಮತ್ತು ಸಮಯ',
    historyStatusHealthy: 'ಆರೋಗ್ಯಕರ',
    historyStatusDiseased: 'ರೋಗಪೀಡಿತ',
    historyStatusUncertain: 'ಅನಿಶ್ಚಿತ',
    historyTotalCount: 'ಒಟ್ಟು ರೋಗ ನಿರ್ಣಯಗಳು:',
    historyPrevBtn: '← ಹಿಂದಿನದು',
    historyNextBtn: 'ಮುಂದಿನದು →',
    historyPageInfo: 'ಪುಟ {current} / {total}',
    historyLoading: 'ರೋಗ ನಿರ್ಣಯ ಇತಿಹಾಸ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    historyErrorTitle: 'ಇತಿಹಾಸ ಲೋಡ್ ಮಾಡಲು ವಿಫಲವಾಗಿದೆ',
    historyRetryBtn: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    historyRefreshBtn: '🔄 ರಿಫ್ರೆಶ್ ಮಾಡಿ',
    historyBackToProfile: '← ಪ್ರೊಫೈಲ್‌ಗೆ ಹಿಂತಿರುಗಿ',
  },
};

export const CROP_OPTIONS = [
  { value: 'Tomato', labelEn: 'Tomato', labelKn: 'ಟೊಮೇಟೊ' },
  { value: 'Potato', labelEn: 'Potato', labelKn: 'ಆಲೂಗಡ್ಡೆ' },
  { value: 'Corn', labelEn: 'Corn (Maize)', labelKn: 'ಮೆಕ್ಕೆಜೋಳ' },
  { value: 'Apple', labelEn: 'Apple', labelKn: 'ಸೇಬು' },
  { value: 'Grape', labelEn: 'Grape', labelKn: 'ದ್ರಾಕ್ಷಿ' },
  { value: 'Pepper,_bell', labelEn: 'Bell Pepper', labelKn: 'ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ' },
  { value: 'Peach', labelEn: 'Peach', labelKn: 'ಪೀಚ್' },
  { value: 'Strawberry', labelEn: 'Strawberry', labelKn: 'ಸ್ಟ್ರಾಬೆರಿ' },
  { value: 'Cherry', labelEn: 'Cherry', labelKn: 'ಚೆರ್ರಿ' },
  { value: 'Blueberry', labelEn: 'Blueberry', labelKn: 'ಬ್ಲೂಬೆರ್ರಿ' },
  { value: 'Raspberry', labelEn: 'Raspberry', labelKn: 'ರಾಸ್ಪ್ಬೆರಿ' },
  { value: 'Squash', labelEn: 'Squash', labelKn: 'ಕುಂಬಳಕಾಯಿ' },
  { value: 'Soybean', labelEn: 'Soybean', labelKn: 'ಸೋಯಾಬೀನ್' },
  { value: 'Orange', labelEn: 'Orange (Citrus)', labelKn: 'ಕಿತ್ತಳೆ' },
];

export const CROP_NAMES_MAP = {
  en: {
    Apple: 'Apple',
    Blueberry: 'Blueberry',
    Cherry: 'Cherry',
    Corn: 'Corn',
    Grape: 'Grape',
    Orange: 'Orange',
    Peach: 'Peach',
    'Pepper,_bell': 'Bell Pepper',
    'Pepper, bell': 'Bell Pepper',
    Potato: 'Potato',
    Raspberry: 'Raspberry',
    Soybean: 'Soybean',
    Squash: 'Squash',
    Strawberry: 'Strawberry',
    Tomato: 'Tomato',
  },
  kn: {
    Apple: 'ಸೇಬು',
    Blueberry: 'ಬ್ಲೂಬೆರ್ರಿ',
    Cherry: 'ಚೆರ್ರಿ',
    Corn: 'ಮೆಕ್ಕೆಜೋಳ',
    Grape: 'ದ್ರಾಕ್ಷಿ',
    Orange: 'ಕಿತ್ತಳೆ',
    Peach: 'ಪೀಚ್',
    'Pepper,_bell': 'ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ',
    'Pepper, bell': 'ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ',
    Potato: 'ಆಲೂಗಡ್ಡೆ',
    Raspberry: 'ರಾಸ್ಪ್ಬೆರಿ',
    Soybean: 'ಸೋಯಾಬೀನ್',
    Squash: 'ಕುಂಬಳಕಾಯಿ',
    Strawberry: 'ಸ್ಟ್ರಾಬೆರಿ',
    Tomato: 'ಟೊಮೇಟೊ',
  },
};

export const DISEASE_NAMES_MAP = {
  en: {
    Early_blight: 'Early Blight',
    Late_blight: 'Late Blight',
    Bacterial_spot: 'Bacterial Spot',
    healthy: 'Healthy Plant',
    Apple_scab: 'Apple Scab',
    Black_rot: 'Black Rot',
    Cedar_apple_rust: 'Cedar Apple Rust',
    Powdery_mildew: 'Powdery Mildew',
    'Cercospora_leaf_spot Gray_leaf_spot': 'Gray Leaf Spot',
    Common_rust: 'Common Rust',
    Northern_Leaf_Blight: 'Northern Leaf Blight',
    'Leaf_blight_(Isariopsis_Leaf_Spot)': 'Leaf Blight',
    'Esca_(Black_Measles)': 'Esca (Black Measles)',
    'Haunglongbing_(Citrus_greening)': 'Citrus Greening',
    Leaf_Mold: 'Leaf Mold',
    Septoria_leaf_spot: 'Septoria Leaf Spot',
    'Spider_mites Two-spotted_spider_mite': 'Spider Mites',
    Target_Spot: 'Target Spot',
    Tomato_Yellow_Leaf_Curl_Virus: 'Yellow Leaf Curl Virus',
    Tomato_mosaic_virus: 'Mosaic Virus',
    Leaf_scorch: 'Leaf Scorch',
  },
  kn: {
    Early_blight: 'ಮುಂಚಿನ ಕಳೆ ರೋಗ',
    Late_blight: 'ತಡವಾದ ಕಳೆ ರೋಗ',
    Bacterial_spot: 'ಬ್ಯಾಕ್ಟೀರಿಯಾ ಚುಕ್ಕೆ ರೋಗ',
    healthy: 'ಆರೋಗ್ಯಕರ ಬೆಳೆ',
    Apple_scab: 'ಸೇಬು ಕಜ್ಜಿ ರೋಗ',
    Black_rot: 'ಕಪ್ಪು ಕೊಳೆ ರೋಗ',
    Cedar_apple_rust: 'ಸೀಡರ್ ಸೇಬು ತುಕ್ಕು ರೋಗ',
    Powdery_mildew: 'ಬೂದಿ ರೋಗ',
    'Cercospora_leaf_spot Gray_leaf_spot': 'ಬೂದು ಎಲೆ ಚುಕ್ಕೆ ರೋಗ',
    Common_rust: 'ಸಾಮಾನ್ಯ ತುಕ್ಕು ರೋಗ',
    Northern_Leaf_Blight: 'ಉತ್ತರ ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ',
    'Leaf_blight_(Isariopsis_Leaf_Spot)': 'ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ',
    'Esca_(Black_Measles)': 'ಎಸ್ಕ / ಕಪ್ಪು ದಡಾರ ರೋಗ',
    'Haunglongbing_(Citrus_greening)': 'ಸಿಟ್ರಸ್ ಹಸಿರು ರೋಗ',
    Leaf_Mold: 'ಎಲೆ ಬೂಜು ರೋಗ',
    Septoria_leaf_spot: 'ಸೆಪ್ಟೋರಿಯಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ',
    'Spider_mites Two-spotted_spider_mite': 'ಎರಡು ಚುಕ್ಕೆಗಳ ಜೇಡ ನುಸಿ ಬಾಧೆ',
    Target_Spot: 'ಟಾರ್ಗೆಟ್ ಚುಕ್ಕೆ ರೋಗ',
    Tomato_Yellow_Leaf_Curl_Virus: 'ಹಳದಿ ಎಲೆ ಸುರುಳಿ ವೈರಸ್ ರೋಗ',
    Tomato_mosaic_virus: 'ಮೊಸಾಯಿಕ್ ವೈರಸ್ ರೋಗ',
    Leaf_scorch: 'ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ',
  },
};

function normalizeLookupKey(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '_');
}

export function localizeCropName(cropName, lang = 'en') {
  const isKn = String(lang || 'en').toLowerCase().startsWith('kn');
  if (!cropName) return isKn ? 'ಅಪರಿಚಿತ' : 'Unknown';
  const langMap = isKn ? CROP_NAMES_MAP.kn : CROP_NAMES_MAP.en;
  if (langMap[cropName]) return langMap[cropName];

  const targetNorm = normalizeLookupKey(cropName);
  for (const [key, value] of Object.entries(langMap)) {
    if (normalizeLookupKey(key) === targetNorm) {
      return value;
    }
  }
  return String(cropName).replace(/_/g, ' ');
}

export function localizeDiseaseName(diseaseName, lang = 'en', className = '') {
  const isKn = String(lang || 'en').toLowerCase().startsWith('kn');
  const langMap = isKn ? DISEASE_NAMES_MAP.kn : DISEASE_NAMES_MAP.en;

  // Prefer canonical suffix from PlantVillage class_name (preserves exact spacing/underscores)
  if (className && String(className).includes('___')) {
    const suffix = String(className).split('___')[1];
    if (langMap[suffix]) return langMap[suffix];
    const suffixNorm = normalizeLookupKey(suffix);
    for (const [key, value] of Object.entries(langMap)) {
      if (normalizeLookupKey(key) === suffixNorm) {
        return value;
      }
    }
  }

  if (!diseaseName) return isKn ? 'ಅಪರಿಚಿತ' : 'Unknown';
  const trimmed = String(diseaseName).trim();
  const lower = trimmed.toLowerCase();

  if (lower === 'healthy' || lower === 'healthy plant') {
    return langMap.healthy || (isKn ? 'ಆರೋಗ್ಯಕರ ಬೆಳೆ' : 'Healthy Plant');
  }
  if (lower.includes('ambiguous') || lower.includes('inconclusive')) {
    return isKn ? 'ಅಸ್ಪಷ್ಟ / ಅನಿಶ್ಚಿತ' : trimmed;
  }

  if (langMap[trimmed]) return langMap[trimmed];
  const underscored = trimmed.replace(/ /g, '_');
  if (langMap[underscored]) return langMap[underscored];

  const targetNorm = normalizeLookupKey(trimmed);
  for (const [key, value] of Object.entries(langMap)) {
    if (normalizeLookupKey(key) === targetNorm) {
      return value;
    }
  }

  return trimmed.replace(/_/g, ' ');
}
