import apiClient from './apiClient';
import { ENDPOINTS } from '../config/api';

export interface Payment {
  _id: string;
  equb: {
    _id: string;
    name: string;
    round: string;
    currentRound: number;
  };
  baseAmount: number;
  additionalAmount?: number;
  round: number;
  equbParticipator: {
    _id: string;
    name: string;
    phone: string;
  };
  paymentStatus?: 'pending' | 'success' | 'failed' | 'canceled';
  chapaTransactionRef?: string;
  chapaCheckoutUrl?: string;
  paymentReference?: string;
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentInitializationResponse {
  success: boolean;
  data?: {
    paymentId: string;
    paymentReference: string;
    txRef: string;
    checkoutUrl: string;
    amount: number;
    currency: string;
    equbName: string;
    round: number;
  };
  error?: string;
  message?: string;
}

export interface CreatePaymentPayload {
  equb: string;
  baseAmount: number;
  additionalAmount?: number;
  round: number;
}

export interface PaymentResponse {
  success: boolean;
  message?: string;
  data?: Payment | Payment[];
}

// Enhanced error handling function
const handlePaymentError = (error: any, operation: string): never => {
  console.error(`${operation} error:`, error);
  
  if (error.response) {
    const message = error.response.data?.message || `Failed to ${operation.toLowerCase()}`;
    const err = new Error(message);
    (err as any).statusCode = error.response.status;
    throw err;
  } else if (error.request) {
    throw new Error('Network error. Please check your internet connection.');
  } else {
    throw new Error(error.message || `An unexpected error occurred during ${operation.toLowerCase()}`);
  }
};

// Create a new payment
export const createPayment = async (paymentData: CreatePaymentPayload): Promise<PaymentResponse> => {
  try {
    console.log('Creating payment with data:', paymentData);
    const response = await apiClient.post(ENDPOINTS.PAYMENT.CREATE, paymentData);
    return response.data;
  } catch (error: any) {
    handlePaymentError(error, 'Create Payment');
  }
};

// Get upcoming payments for the authenticated user
export const getUpcomingPayments = async (params?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<PaymentResponse> => {
  try {
    console.log('Fetching upcoming payments with params:', params);
    
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const url = `${ENDPOINTS.PAYMENT.UPCOMING}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get(url);
    
    return response.data;
  } catch (error: any) {
    console.error('Get Upcoming Payments error:', error);
    // Return fallback data if API fails
    return {
      success: true,
      data: [],
      message: 'No upcoming payments available at the moment'
    };
  }
};

// Get user's payment history
export const getUserPayments = async (params?: {
  page?: number;
  limit?: number;
}): Promise<PaymentResponse> => {
  try {
    console.log('Fetching user payment history with params:', params);
    
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const url = `${ENDPOINTS.PAYMENT.HISTORY}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get(url);
    
    return response.data;
  } catch (error: any) {
    console.error('Get User Payments error:', error);
    // Return fallback data if API fails
    return {
      success: true,
      data: [],
      message: 'No payment history available at the moment'
    };
  }
};

// Get payments for a specific equb
export const getEqubPayments = async (equbId: string): Promise<PaymentResponse> => {
  try {
    console.log('📡 Fetching payments for equb:', equbId);
    
    // Call the actual backend endpoint
    const response = await apiClient.get(`/payment/equb/${equbId}`);
    
    console.log('✅ Equb payments fetched:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Get Equb Payments error:', error);
    
    // For development - return empty data if endpoint doesn't exist yet
    if (error.response?.status === 404 || error.response?.status === 501) {
      console.warn('⚠️ Equb payments endpoint not implemented yet, returning empty data');
      return {
        success: true,
        data: [],
        message: 'Equb payments endpoint not yet implemented in backend'
      };
    }
    
    handlePaymentError(error, 'Get Equb Payments');
  }
};

// Get payment by ID
export const getPaymentById = async (paymentId: string): Promise<PaymentResponse> => {
  try {
    // This would require a new endpoint in the backend
    const response = await apiClient.get(`/payment/${paymentId}`);
    return response.data;
  } catch (error: any) {
    handlePaymentError(error, 'Get Payment Details');
  }
};

// Calculate total amount for payment
export const calculatePaymentTotal = (baseAmount: number, additionalAmount?: number): number => {
  return baseAmount + (additionalAmount || 0);
};

// Validate payment data
export const validatePaymentData = (paymentData: CreatePaymentPayload): string | null => {
  if (!paymentData.equb) {
    return 'Equb selection is required';
  }
  
  if (!paymentData.baseAmount || paymentData.baseAmount <= 0) {
    return 'Base amount must be greater than 0';
  }
  
  if (!paymentData.round || paymentData.round < 1) {
    return 'Round number is required and must be at least 1';
  }
  
  if (paymentData.additionalAmount && paymentData.additionalAmount < 0) {
    return 'Additional amount cannot be negative';
  }
  
  return null;
};

// Initialize payment with Chapa for an equb
export const initializePayment = async (
  equbId: string, 
  additionalAmount: number = 0
): Promise<PaymentInitializationResponse> => {
  try {
    console.log('🚀 initializePayment called with:', { equbId, additionalAmount });
    
    // Check if apiClient is available
    console.log('📡 API Client available:', !!apiClient);
    
    // Build the endpoint URL
    const endpoint = ENDPOINTS.PAYMENT.INITIALIZE(equbId);
    console.log('🔗 Payment endpoint URL:', endpoint);
    
    // Prepare request data
    const requestData = {
      additionalAmount
    };
    console.log('📦 Request data:', requestData);
    
    // Check base URL from apiClient
    console.log('🌐 API Base URL:', apiClient.defaults?.baseURL);
    
    console.log('⏳ Making API request to:', endpoint);
    
    const response = await apiClient.post(endpoint, requestData);
    
    console.log('✅ Payment initialization successful:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Initialize Payment error:', error);
    console.error('❌ Error details:', {
      message: error.message,
      code: error.code,
      response: error.response?.data,
      status: error.response?.status,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        baseURL: error.config?.baseURL,
        data: error.config?.data
      }
    });
    
    if (error.response) {
      return {
        success: false,
        error: error.response.data?.message || 'Failed to initialize payment',
        message: error.response.data?.message
      };
    } else if (error.request) {
      console.error('🚫 Network request failed - no response received');
      return {
        success: false,
        error: 'Network error. Please check your internet connection.',
        message: 'Network error'
      };
    } else {
      console.error('⚠️ Request setup error:', error.message);
      return {
        success: false,
        error: error.message || 'An unexpected error occurred',
        message: 'Unexpected error'
      };
    }
  }
};

// Open payment URL in browser or webview
export const openPaymentUrl = async (checkoutUrl: string): Promise<void> => {
  try {
    const { Linking } = await import('react-native');
    
    // Check if the URL can be opened
    const canOpen = await Linking.canOpenURL(checkoutUrl);
    
    if (canOpen) {
      await Linking.openURL(checkoutUrl);
    } else {
      throw new Error('Cannot open payment URL');
    }
  } catch (error: any) {
    console.error('Open Payment URL error:', error);
    throw new Error('Failed to open payment page. Please try again.');
  }
};

// Verify payment status
export const verifyPayment = async (txRef: string): Promise<PaymentResponse> => {
  try {
    console.log('Verifying payment:', txRef);
    
    const response = await apiClient.get(ENDPOINTS.PAYMENT.VERIFY(txRef));
    return response.data;
  } catch (error: any) {
    handlePaymentError(error, 'Verify Payment');
  }
};

// Update payment status (for admin/collector use)
export const updatePaymentStatus = async (
  paymentId: string, 
  status: 'paid' | 'pending' | 'failed'
): Promise<PaymentResponse> => {
  try {
    console.log('Updating payment status:', paymentId, status);
    
    const response = await apiClient.patch(
      ENDPOINTS.PAYMENT.GET(paymentId), 
      { status }
    );
    return response.data;
  } catch (error: any) {
    handlePaymentError(error, 'Update Payment Status');
  }
};

// Get supported payment methods
export const getPaymentMethods = async (): Promise<PaymentResponse> => {
  try {
    const response = await apiClient.get(ENDPOINTS.PAYMENT.METHODS);
    return response.data;
  } catch (error: any) {
    console.error('Get Payment Methods error:', error);
    // Return fallback data if API fails
    return {
      success: true,
      data: [],
      message: 'Payment methods not available at the moment'
    };
  }
};

export default {
  createPayment,
  getUpcomingPayments,
  getUserPayments,
  getEqubPayments,
  getPaymentById,
  calculatePaymentTotal,
  validatePaymentData,
  initializePayment,
  openPaymentUrl,
  verifyPayment,
  updatePaymentStatus,
  getPaymentMethods,
};
