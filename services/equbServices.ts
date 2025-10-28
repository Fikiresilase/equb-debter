import apiClient from './apiClient';

export interface Equb {
  _id: string;
  name: string;
  price: number;
  amount: number;
  round: 'daily' | 'weekly' | 'monthly';
  roundCycle: string;
  currentRound: number;
  status: 'active' | 'canceled' | 'expired';
  startDate: string;
  endDate: string;
  equbCollector: {
    _id: string;
    name: string;
    phone: string;
  };
  equbParticipators: Array<{
    _id: string;
    name: string;
    phone: string;
  }>;
  winner?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEqubPayload {
  name: string;
  price: number;
  round: 'daily' | 'weekly' | 'monthly';
  roundCycle: string;
  equbParticipators: string[];
  startDate?: string;
}

export interface EditEqubPayload {
  equbId: string;
  name?: string;
  price?: number;
  round?: 'daily' | 'weekly' | 'monthly';
  equbParticipators?: string[];
}

export interface PaymentPayload {
  equb: string;
  baseAmount: number;
  additionalAmount?: number;
  round: number;
}

// Enhanced error handling function
const handleEqubError = (error: any, operation: string): never => {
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

// Create a new Equb
export const createEqub = async (equbData: CreateEqubPayload) => {
  try {
    console.log('Creating equb with data:', equbData);
    const response = await apiClient.post('/equb', equbData);
    return response.data;
  } catch (error: any) {
    handleEqubError(error, 'Create Equb');
  }
};

// Get a specific Equb by ID
export const getEqub = async (equbId: string) => {
  try {
    const response = await apiClient.get(`/equb/${equbId}`);
    return response.data;
  } catch (error: any) {
    handleEqubError(error, 'Get Equb Details');
  }
};

// Edit an existing Equb
export const editEqub = async (equbData: EditEqubPayload) => {
  try {
    const response = await apiClient.put('/equb', equbData);
    return response.data;
  } catch (error: any) {
    handleEqubError(error, 'Edit Equb');
  }
};

// Get Equbs where user is a participant
export const getParticipatedEqubs = async () => {
  try {
    const response = await apiClient.get('/equb/participated');
    return response.data;
  } catch (error: any) {
    handleEqubError(error, 'Get Participated Equbs');
  }
};

// Get Equbs where user is the collector
export const getCollectedEqubs = async () => {
  try {
    const response = await apiClient.get('/equb/collected');
    return response.data;
  } catch (error: any) {
    handleEqubError(error, 'Get Collected Equbs');
  }
};

// Create a payment
export const createPayment = async (paymentData: PaymentPayload) => {
  try {
    const response = await apiClient.post('/payment', paymentData);
    return response.data;
  } catch (error: any) {
    handleEqubError(error, 'Create Payment');
  }
};

// Additional service functions for better integration
export const joinEqub = async (equbId: string) => {
  try {
    const response = await apiClient.post(`/equb/${equbId}/join`);
    return response.data;
  } catch (error: any) {
    handleEqubError(error, 'Join Equb');
  }
};

export const leaveEqub = async (equbId: string) => {
  try {
    const response = await apiClient.post(`/equb/${equbId}/leave`);
    return response.data;
  } catch (error: any) {
    handleEqubError(error, 'Leave Equb');
  }
};

export const deleteEqub = async (equbId: string) => {
  try {
    const response = await apiClient.delete(`/equb/${equbId}`);
    return response.data;
  } catch (error: any) {
    handleEqubError(error, 'Delete Equb');
  }
};

export default {
  createEqub,
  getEqub,
  editEqub,
  getParticipatedEqubs,
  getCollectedEqubs,
  createPayment,
};

