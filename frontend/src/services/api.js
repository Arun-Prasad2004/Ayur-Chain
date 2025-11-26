import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for authentication
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Regulator API
export const regulatorAPI = {
  // User Management
  registerUser: (userData) => api.post('/regulator/users', userData),
  getAllUsers: () => api.get('/regulator/users'),
  
  // Seal Management
  generateSeal: (sealData) => api.post('/regulator/seals', sealData),
  
  // Zone Management
  addRestrictedZone: (zoneData) => api.post('/regulator/zones', zoneData),
  
  // Audit
  getAllBatches: () => api.get('/regulator/batches'),
};

// Collector API
export const collectorAPI = {
  createBatch: (batchData) => api.post('/collector/batches', batchData),
};

// Transfer API (Processor, Lab, Manufacturer)
export const transferAPI = {
  transferBatch: (transferData) => api.post('/transfer', transferData),
};

// Testing Lab API
export const testingLabAPI = {
  uploadQualityReport: (reportData) => api.post('/testinglab/reports', reportData),
};

// Manufacturer API
export const manufacturerAPI = {
  finalizeManufacturing: (data) => api.post('/manufacturer/finalize', data),
};

// Public/Query API
export const publicAPI = {
  getConsumerView: (sealId) => api.get(`/public/batch/${sealId}`),
  getBatch: (batchId) => api.get(`/batch/${batchId}`),
  getBatchHistory: (batchId) => api.get(`/batch/${batchId}/history`),
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;
