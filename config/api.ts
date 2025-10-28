import { Platform } from 'react-native';
import { DEV_CONFIG, getPrimaryDevURL, isBackendRunning } from './dev-config';

// Determine the appropriate base URL based on environment
const getBaseURL = () => {
  if (__DEV__) {
    return getPrimaryDevURL();
  }
  
  // Production environment
  return 'https://your-production-api.com';
};

// Function to test connectivity to different URLs
export const testConnectivity = async () => {
  if (!__DEV__ || !DEV_CONFIG.AUTO_DETECT_BACKEND) {
    return getBaseURL();
  }
  
  console.log('🔍 Testing backend connectivity...');
  
  // First try the primary URL
  const primaryURL = getPrimaryDevURL();
  if (await isBackendRunning(primaryURL)) {
    console.log(`✅ Primary backend connected: ${primaryURL}`);
    return primaryURL;
  }
  
  // Try fallback URLs
  for (const url of DEV_CONFIG.FALLBACK_URLS) {
    if (url === primaryURL) continue; // Skip already tested primary URL
    
    if (await isBackendRunning(url)) {
      console.log(`✅ Fallback backend connected: ${url}`);
      return url;
    }
    console.log(`❌ Backend not available: ${url}`);
  }
  
  console.warn('⚠️ No backend server found, using primary URL anyway');
  return primaryURL;
};

// For physical devices, you can override the base URL
// Uncomment and update the IP address below for physical device testing
// const PHYSICAL_DEVICE_IP = '192.168.1.100'; // Replace with your computer's IP
// if (__DEV__ && Platform.OS === 'android') {
//   return `http://${PHYSICAL_DEVICE_IP}:5000`;
// }

// API Configuration
export const API_CONFIG = {
  BASE_URL: getBaseURL(),
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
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
    UPCOMING: '/payment/upcoming',
    HISTORY: '/payment/history',
    GET: (id: string) => `/payment/${id}`,
    INITIALIZE: (equbId: string) => `/payment/initialize/${equbId}`,
    VERIFY: (txRef: string) => `/payment/verify/${txRef}`,
    METHODS: '/payment/methods',
  },
};

