import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  // Health check
  checkHealth: async () => {
    const response = await apiClient.get('/');
    return response.data;
  },

  // Make prediction
  predict: async (features) => {
    const response = await apiClient.post('/predict', features);
    return response.data;
  },

  // Fetch metrics (JSON)
  getMetrics: async () => {
    const response = await apiClient.get('/metrics');
    return response.data;
  },

  // Fetch classification report (Text)
  getClassificationReport: async () => {
    const response = await apiClient.get('/classification-report');
    return response.data;
  },

  // Retrain model
  retrainModel: async () => {
    const response = await apiClient.post('/retrain');
    return response.data;
  },

  // URLs for static assets (images)
  getConfusionMatrixUrl: () => `${API_BASE_URL}/confusion-matrix`,
  getRocCurveUrl: () => `${API_BASE_URL}/roc-curve`,
  getFeatureImportanceUrl: () => `${API_BASE_URL}/feature-importance`,
};

export default apiService;
