import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from './apiClient'; 


interface SignInPayload {
  phone: string;
  password: string;
}

interface SignUpPayload {
  name: string;
  phone: string;
  password: string;
}

interface AuthResponse {
  token: string;
  [key: string]: any; 
}


export const signIn = async (phoneNumber: string, password: string): Promise<AuthResponse> => {
  try {
    const payload: SignInPayload = { phone: phoneNumber, password };
    const response = await apiClient.post('/auth/sign-in', payload);
    const { data } = response.data;
    if (data.token) {
      await AsyncStorage.setItem('authToken', data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data.user));
    }
    return response.data;
  } catch (error) {
    handleError(error);
    throw error; 
  }
};

export const signUp = async (userData: SignUpPayload): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post('/auth/sign-up', userData);
    const { data } = response.data;
    if (data.token) {
      await AsyncStorage.setItem('authToken', data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data.user));
    }
    return response.data;
  } catch (error) {
    handleError(error);
    throw error; 
  }
};


const handleError = (error: any): never => {
  console.error('Auth Service Error:', error);
  
  if (error.response) {
    // Server responded with error status
    const message = error.response.data?.message || `Server error: ${error.response.status}`;
    const err = new Error(message);
    (err as any).statusCode = error.response.status;
    throw err;
  } else if (error.request) {
    // Network error (no response received)
    throw new Error('Network error. Please check your internet connection.');
  } else {
    // Other error
    throw new Error(error.message || 'An unexpected error occurred');
  }
};

export default apiClient;