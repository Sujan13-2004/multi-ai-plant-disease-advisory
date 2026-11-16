**Task: Fix Complete English and Kannada Localization in PRJ-17**

Currently, when I select English, some parts of the application still appear in Kannada. Similarly, when I select Kannada, some content may remain in English.

I want complete and consistent language switching throughout the entire application.

### 1. English Mode (en)
When the user selects English:
- All navigation labels must be in English.
- All buttons, headings, descriptions and instructions must be in English.
- All image upload messages and validation errors must be in English.
- All AI pipeline stages and progress messages must be in English.
- All model information and prediction result labels must be in English.
- All disease names, crop names, symptoms and advisory sections must be in English.
- All decision explanations, uncertainty messages and safety notices must be in English.
- No Kannada text should appear anywhere in the user interface or generated advisory.

### 2. Kannada Mode (kn)
When the user selects Kannada:
- All navigation labels must be in Kannada.
- All buttons, headings, descriptions and instructions must be in Kannada.
- All image upload messages and validation errors must be in Kannada.
- All AI pipeline stages and progress messages must be in Kannada.
- All model information and prediction result labels must be in Kannada.
- Crop names, disease names, symptoms and advisory sections must be in Kannada.
- Decision explanations, uncertainty messages and safety notices must be in Kannada.
- No English explanatory text should appear anywhere in the user interface or generated advisory.

Technical model names such as EfficientNet-B0, PyTorch, API and numerical values can remain unchanged.

### 3. Technical Implementation
Inspect and correct these files:
- `frontend/src/i18n/translations.js`
- `frontend/src/components/LiveDiagnosis.jsx`
- `frontend/src/components/LiveDiagnosis.css`
- `frontend/src/components/ImageUploader.jsx`
- `frontend/src/services/api.js`
- `frontend/src/App.jsx`
- Backend translation layer and Kannada advisory knowledge base, if required.

Requirements:
1. Use one centralized translation dictionary for all UI text.
2. Do not hardcode English or Kannada explanatory text directly inside React components.
3. Ensure every visible text element uses the selected language.
4. Ensure API requests send the correct language (`en` or `kn`).
5. Ensure backend advisory responses use the selected language.
6. Switching language must update the entire page immediately without refreshing.
7. Preserve disease predictions, confidence scores, model weights and all existing functionality.
8. Do not modify or retrain EfficientNet-B0.
9. Do not introduce new AI agents or change the approved seven-component architecture.

### 4. Testing Requirements
Test both language modes.

**English test:**
- Select English.
- Verify all explanatory content is English.
- Confirm no Kannada text remains.

**Kannada test:**
- Select Kannada.
- Verify all explanatory content is Kannada.
- Confirm no English explanatory text remains.

Also test:
- Image upload and validation messages.
- Single-image prediction.
- Two-image and three-image predictions.
- Top-5 predictions.
- Disease advisory.
- Error messages.
- Language switching after results are displayed.

### 5. Final Verification
Run:
- Complete backend pytest suite.
- Frontend production build.
- Manual English and Kannada UI verification.

Do not claim complete localization until both modes have been manually verified.

Provide a report containing:
- Files modified.
- Issues identified.
- Fixes implemented.
- Backend test results.
- Frontend build results.
- English verification results.
- Kannada verification results.

**Important:** Preserve the existing project architecture, trained model, dataset and working features. Make only the necessary localization corrections.