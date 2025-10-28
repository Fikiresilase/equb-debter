import { Platform } from 'react-native';
import { getNetworkStateAsync } from 'expo-network';

// Configuration for different environments
const API_ENDPOINTS = {
  development: {
    ios: 'http://localhost:5000',
    android: 'http://10.0.2.2:5000', // Android emulator
    web: 'http://localhost:5000',
    // For physical Android devices, use your computer's IP
    androidPhysical: 'http://192.168.1.100:5000', // Replace with your actual IP
  },
  production: 'https://your-production-api.com',
};

// Function to detect if running on physical device
const isPhysicalDevice = async () => {
  if (Platform.OS !== 'android') return false;
  
  try {
    const networkState = await getNetworkStateAsync();
    // This is a simple heuristic - in a real app you might want more sophisticated detection
    return networkState.type !== 'NONE';
  } catch {
    return false;
  }
};

// Get base URL with device detection
const getBaseURL = async () => {
  if (!__DEV__) {
    return API_ENDPOINTS.production;
  }

  if (Platform.OS === 'ios') {
    return API_ENDPOINTS.development.ios;
  } else if (Platform.OS === 'android') {
    const isPhysical = await isPhysicalDevice();
    return isPhysical 
      ? API_ENDPOINTS.development.androidPhysical 
      : API_ENDPOINTS.development.android;
  } else {
    return API_ENDPOINTS.development.web;
  }
};

// Synchronous version for immediate use
const getBaseURLSync = () => {
  if (!__DEV__) {
    return API_ENDPOINTS.production;
  }

  switch (Platform.OS) {
    case 'ios':
      return API_ENDPOINTS.development.ios;
    case 'android':
      return API_ENDPOINTS.development.android; // Default to emulator
    default:
      return API_ENDPOINTS.development.web;
  }
};

// API Configuration
export const API_CONFIG = {
  BASE_URL: getBaseURLSync(), // Use sync version for immediate availability
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
};

// Function to update base URL after app initialization
export const updateAPIConfig = async () => {
  const newBaseURL = await getBaseURL();
  API_CONFIG.BASE_URL = newBaseURL;
  console.log('API Base URL updated to:', newBaseURL);
};

export const ENDPOINTS = {
  AUTH: {
    SIGN_IN: '/auth/sign-in',
    SIGN_UP: '/auth/sign-up',
  },
  EQUB: {
    CREATE: '/equb',
    GET: (id: string) => `/equb/${id}`,
    EDIT: '/equb',
    PARTICIPATED: '/equb/participated',
    COLLECTED: '/equb/collected',
  },
  PAYMENT: {
    CREATE: '/payment',
  },
};

export default API_CONFIG;
