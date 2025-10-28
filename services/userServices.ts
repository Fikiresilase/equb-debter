import apiClient from './apiClient';

export interface User {
  _id: string;
  name: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserResponse {
  success: boolean;
  message?: string;
  data?: User | User[];
}

// Enhanced error handling function
const handleUserError = (error: any, operation: string): never => {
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

// Get all users (for member selection)
export const getAllUsers = async (): Promise<UserResponse> => {
  try {
    const response = await apiClient.get('/user');
    return response.data;
  } catch (error: any) {
    handleUserError(error, 'Get Users');
  }
};

// Get user by ID
export const getUserById = async (userId: string): Promise<UserResponse> => {
  try {
    const response = await apiClient.get(`/user/${userId}`);
    return response.data;
  } catch (error: any) {
    handleUserError(error, 'Get User Details');
  }
};

// Get current user profile
export const getCurrentUser = async (): Promise<UserResponse> => {
  try {
    // Assuming we store user ID in AsyncStorage during login
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const userData = await AsyncStorage.getItem('userData');
    
    if (!userData) {
      throw new Error('User data not found');
    }
    
    const user = JSON.parse(userData);
    return await getUserById(user._id);
  } catch (error: any) {
    handleUserError(error, 'Get Current User');
  }
};

// Search users by name or phone
export const searchUsers = async (query: string): Promise<User[]> => {
  try {
    const response = await getAllUsers();
    const users = Array.isArray(response.data) ? response.data : [];
    
    if (!query.trim()) return users;
    
    return users.filter(user => 
      user.name.toLowerCase().includes(query.toLowerCase()) ||
      user.phone.includes(query)
    );
  } catch (error: any) {
    console.error('Search users error:', error);
    return [];
  }
};

export default {
  getAllUsers,
  getUserById,
  getCurrentUser,
  searchUsers,
};
