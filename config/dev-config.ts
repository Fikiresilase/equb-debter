// Development configuration
// Update these settings based on your development setup

export const DEV_CONFIG = {
  // Your computer's IP address on the local network
  // Find this by running `ipconfig` on Windows or `ifconfig` on Mac/Linux
  LOCAL_IP: '192.168.1.4',
  
  // Backend port
  BACKEND_PORT: '5000',
  
  // Whether to auto-detect the working backend URL
  AUTO_DETECT_BACKEND: true,
  
  // Fallback URLs to try when auto-detection is enabled
  FALLBACK_URLS: [
    'http://192.168.1.4:5000',  // Local network IP
    'http://localhost:5000',    // Localhost
    'http://127.0.0.1:5000',   // Explicit localhost
    'http://10.0.2.2:5000',    // Android emulator
  ],
  
  // Enable detailed API logging
  ENABLE_API_LOGGING: true,
  
  // Connection timeout in milliseconds
  CONNECTION_TIMEOUT: 5000,
};

// Helper function to get the primary development URL
export const getPrimaryDevURL = () => {
  return `http://${DEV_CONFIG.LOCAL_IP}:${DEV_CONFIG.BACKEND_PORT}`;
};

// Helper function to check if backend is running
export const isBackendRunning = async (url: string): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), DEV_CONFIG.CONNECTION_TIMEOUT);
    
    const response = await fetch(`${url}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    return false;
  }
};

export default DEV_CONFIG;
