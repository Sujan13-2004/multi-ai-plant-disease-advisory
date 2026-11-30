/**
 * Centralized API Service for PRJ-17 Multi-AI Plant Disease Prediction and Advisory System.
 * Connects React frontend directly to FastAPI backend endpoints.
 */

/**
 * Resolves the versioned FastAPI `/api/v1` base URL from `VITE_API_URL`,
 * retaining `http://localhost:8000/api/v1` when unset and accepting either
 * an origin URL (`http://host:8000`) or a full `/api/v1` base URL.
 */
export function resolveApiBaseUrl(rawUrl = import.meta.env?.VITE_API_URL) {
  const cleaned = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!cleaned) {
    return 'http://localhost:8000/api/v1';
  }
  return cleaned.endsWith('/api/v1') ? cleaned : `${cleaned}/api/v1`;
}

export const API_BASE_URL = resolveApiBaseUrl();

/**
 * Helper to handle fetch responses and standardize errors.
 */
async function handleResponse(response) {
  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}: ${response.statusText}`;
    try {
      const errData = await response.json();
      if (errData && errData.detail) {
        errorDetail = typeof errData.detail === 'string' 
          ? errData.detail 
          : JSON.stringify(errData.detail);
      }
    } catch {
      // response was not JSON
    }
    throw new Error(errorDetail);
  }
  return response.json();
}

/**
 * 1. GET /health - Check system telemetry and approved components.
 */
export async function getHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  return handleResponse(response);
}

/**
 * 2. GET /disease/model-info - Telemetry and status of trained EfficientNet-B0 model.
 */
export async function getModelInfo() {
  const response = await fetch(`${API_BASE_URL}/disease/model-info`);
  return handleResponse(response);
}

/**
 * 3. POST /disease/classify - Direct single leaf image classification (Protected: Requires JWT).
 * @param {File} file - Image file (JPEG/PNG/WEBP)
 * @param {string} cropHint - Optional crop hint (e.g. 'Tomato')
 * @param {string} token - Optional JWT token (if empty, pulls from localStorage)
 */
export async function classifySingleImage(file, cropHint = 'Tomato', token = '') {
  const authToken = token || localStorage.getItem('plantai_token') || '';
  const formData = new FormData();
  formData.append('file', file);
  if (cropHint) {
    formData.append('crop_hint', cropHint);
  }

  const headers = {};
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE_URL}/disease/classify`, {
    method: 'POST',
    headers,
    body: formData,
  });
  return handleResponse(response);
}

/**
 * 4. POST /disease/predict - Submit 1 to 3 leaf photographs through the
 * complete seven-component cooperating AI pipeline (Protected: Requires JWT).
 * @param {File[]} files - Array of 1 to 3 Image files
 * @param {string} cropHint - Optional crop hint
 * @param {string} language - 'en' for English, 'kn' for Kannada
 * @param {string} token - Optional JWT token (if empty, pulls from localStorage)
 */
export async function predictPipeline(files, cropHint = 'Tomato', language = 'en', token = '') {
  if (!files || files.length === 0) {
    throw new Error('Please select at least 1 leaf photograph (up to 3).');
  }

  const authToken = token || localStorage.getItem('plantai_token') || '';
  const formData = new FormData();
  const filesToUpload = files.slice(0, 3);
  filesToUpload.forEach((file) => {
    formData.append('files', file);
  });

  if (cropHint) {
    formData.append('crop_hint', cropHint);
  }
  formData.append('language', language || 'en');

  const headers = {};
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE_URL}/disease/predict`, {
    method: 'POST',
    headers,
    body: formData,
  });
  return handleResponse(response);
}

/**
 * 5. POST /advisory/generate - Direct advisory lookup from knowledge base.
 */
export async function generateAdvisory(crop, disease, plantvillageLabel, language = 'en') {
  const response = await fetch(`${API_BASE_URL}/advisory/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      crop,
      disease,
      plantvillage_label: plantvillageLabel,
      language,
    }),
  });
  return handleResponse(response);
}

/**
 * 6. POST /auth/register - Register a new farmer account.
 * @param {Object} farmerData - { full_name, email, mobile_number, password, confirm_password, preferred_language }
 */
export async function registerFarmer(farmerData) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(farmerData),
  });
  return handleResponse(response);
}

/**
 * 7. POST /auth/login - Authenticate farmer and obtain JWT token.
 * @param {Object} credentials - { email, password }
 */
export async function loginFarmer(credentials) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  return handleResponse(response);
}

/**
 * 8. GET /auth/me - Retrieve current farmer profile.
 * @param {string} token - JWT bearer token
 */
export async function getFarmerProfile(token) {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
  });
  return handleResponse(response);
}

/**
 * 9. POST /auth/logout - Secure logout endpoint.
 * @param {string} token - JWT bearer token
 */
export async function logoutFarmer(token) {
  const response = await fetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
  });
  return handleResponse(response);
}

/**
 * 10. POST /advisory/chat - Post-Diagnosis Interactive Q&A (Protected: Requires JWT).
 * @param {Object} chatPayload - { crop, disease, plantvillage_label, confidence, question, language }
 * @param {string} token - Optional JWT token (if empty, pulls from localStorage)
 */
export async function askAdvisoryQuestion(chatPayload, token) {
  const activeToken = token || localStorage.getItem('plantai_token') || '';
  const headers = {
    'Content-Type': 'application/json',
  };
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

  const response = await fetch(`${API_BASE_URL}/advisory/chat`, {
    method: 'POST',
    headers,
    body: JSON.stringify(chatPayload),
  });
  return handleResponse(response);
}

/**
 * 11. GET /disease/history - Retrieve authenticated farmer's diagnosis history.
 * @param {number} limit - Number of records per page (default 10)
 * @param {number} offset - Offset for pagination (default 0)
 * @param {string} token - Optional JWT token (if empty, pulls from localStorage)
 */
export async function getDiagnosisHistory(limit = 10, offset = 0, token = '') {
  const activeToken = token || localStorage.getItem('plantai_token') || '';
  const headers = {
    'Content-Type': 'application/json',
  };
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

  const response = await fetch(`${API_BASE_URL}/disease/history?limit=${limit}&offset=${offset}`, {
    method: 'GET',
    headers,
  });
  return handleResponse(response);
}

export default {
  getHealth,
  getModelInfo,
  classifySingleImage,
  predictPipeline,
  generateAdvisory,
  registerFarmer,
  loginFarmer,
  getFarmerProfile,
  logoutFarmer,
  askAdvisoryQuestion,
  getDiagnosisHistory,
};
