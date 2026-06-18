import axios from 'axios';
import { Platform } from 'react-native';

// Dynamically check OS for default API base URL
// Android Emulator uses 10.0.2.2, while Web/iOS uses localhost.
const getBaseUrl = () => {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:9090/api';
  }
  // For Web or iOS Simulator
  return 'http://localhost:9090/api';
};

export const API_BASE_URL = getBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// We import the store dynamically inside the interceptor to avoid circular dependencies
api.interceptors.request.use(
  async (config) => {
    try {
      // Lazy load store state to retrieve current JWT token
      const token = require('../store/usePosStore').default.getState().token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log('Error reading token in interceptor:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
