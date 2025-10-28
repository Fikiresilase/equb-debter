// services/apiClient.ts
import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, testConnectivity } from '../config/api';

// Create API client with initial configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Initialize dynamic base URL
let dynamicBaseURL = API_CONFIG.BASE_URL;
let isConnectivityTested = false;

// Test connectivity and update base URL if needed
const initializeBaseURL = async () => {
  if (isConnectivityTested) return;
  
  try {
    const workingURL = await testConnectivity();
    if (workingURL !== dynamicBaseURL) {
      dynamicBaseURL = workingURL;
      apiClient.defaults.baseURL = workingURL;
      console.log(`🔄 Updated API base URL to: ${workingURL}`);
    }
    isConnectivityTested = true;
  } catch (error) {
    console.warn('⚠️ Failed to test connectivity, using default URL');
    isConnectivityTested = true;
  }
};

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  async (config) => {
    // Test connectivity on first request
    await initializeBaseURL();
    
    console.log('🚀 API Request Interceptor:', {
      url: config.url,
      method: config.method,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL}${config.url}`
    });
    
    const token = await AsyncStorage.getItem('authToken');
    console.log('🔑 Auth token available:', !!token);
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    console.log('📦 Request config:', {
      headers: config.headers,
      data: config.data
    });
    
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor to handle token expiration
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear storage
      await AsyncStorage.removeItem('authToken');
    }
    return Promise.reject(error);
  }
);

export default apiClient;