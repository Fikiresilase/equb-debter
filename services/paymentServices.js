import api from './api';
import * as WebBrowser from 'expo-web-browser';

/**
 * Initialize Chapa payment for an equb
 * @param {string} equbId - The ID of the equb
 * @param {number} additionalAmount - Optional additional amount (default: 0)
 * @returns {Promise<Object>} - Payment initialization response
 */
export const initializePayment = async (equbId, additionalAmount = 0) => {
    try {
        const response = await api.post(`/payments/initialize/${equbId}`, {
            additionalAmount
        });
        
        return {
            success: true,
            data: response.data.data,
            message: response.data.message
        };
    } catch (error) {
        console.error('Payment initialization error:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message,
            details: error.response?.data
        };
    }
};

/**
 * Verify Chapa payment using transaction reference
 * @param {string} txRef - Transaction reference from Chapa
 * @returns {Promise<Object>} - Payment verification response
 */
export const verifyPayment = async (txRef) => {
    try {
        const response = await api.get(`/payments/verify/${txRef}`);
        
        return {
            success: true,
            data: response.data.data,
            message: response.data.message
        };
    } catch (error) {
        console.error('Payment verification error:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message,
            details: error.response?.data
        };
    }
};

/**
 * Get supported payment methods
 * @returns {Promise<Object>} - Payment methods response
 */
export const getPaymentMethods = async () => {
    try {
        const response = await api.get('/payments/methods');
        
        return {
            success: true,
            data: response.data.data,
            message: response.data.message
        };
    } catch (error) {
        console.error('Get payment methods error:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message,
            details: error.response?.data
        };
    }
};

/**
 * Get user's payment history
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 20)
 * @returns {Promise<Object>} - Payment history response
 */
export const getPaymentHistory = async (page = 1, limit = 20) => {
    try {
        const response = await api.get(`/payments/history?page=${page}&limit=${limit}`);
        
        return {
            success: true,
            data: response.data.data,
            pagination: response.data.pagination,
            message: response.data.message
        };
    } catch (error) {
        console.error('Get payment history error:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message,
            details: error.response?.data
        };
    }
};

/**
 * Get upcoming payments for the user
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Upcoming payments response
 */
export const getUpcomingPayments = async (options = {}) => {
    try {
        const { startDate, endDate, limit = 50 } = options;
        
        let query = `?limit=${limit}`;
        if (startDate) query += `&startDate=${startDate}`;
        if (endDate) query += `&endDate=${endDate}`;
        
        const response = await api.get(`/payments/upcoming${query}`);
        
        return {
            success: true,
            data: response.data.data,
            message: response.data.message
        };
    } catch (error) {
        console.error('Get upcoming payments error:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message,
            details: error.response?.data
        };
    }
};

/**
 * Get payment by ID
 * @param {string} paymentId - Payment ID
 * @returns {Promise<Object>} - Payment details response
 */
export const getPaymentById = async (paymentId) => {
    try {
        const response = await api.get(`/payments/${paymentId}`);
        
        return {
            success: true,
            data: response.data.data,
            message: response.data.message
        };
    } catch (error) {
        console.error('Get payment by ID error:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message,
            details: error.response?.data
        };
    }
};

/**
 * Get payments for a specific equb
 * @param {string} equbId - Equb ID
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Equb payments response
 */
export const getEqubPayments = async (equbId, options = {}) => {
    try {
        const { page = 1, limit = 20 } = options;
        
        const response = await api.get(`/equbs/${equbId}/payments?page=${page}&limit=${limit}`);
        
        return {
            success: true,
            data: response.data.data,
            pagination: response.data.pagination,
            message: response.data.message
        };
    } catch (error) {
        console.error('Get equb payments error:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message,
            details: error.response?.data
        };
    }
};

/**
 * Open Chapa payment URL using WebBrowser
 * @param {string} checkoutUrl - Chapa checkout URL
 * @returns {Promise} - WebBrowser result
 */
export const openPaymentUrl = async (checkoutUrl) => {
    if (!checkoutUrl) {
        console.error('No checkout URL provided');
        return null;
    }
    
    try {
        console.log('Opening payment URL:', checkoutUrl);
        
        // Open the URL in the device's browser
        const result = await WebBrowser.openBrowserAsync(checkoutUrl, {
            toolbarColor: '#52D6C0',
            controlsColor: '#ffffff',
            showTitle: true,
            presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
        });
        
        console.log('WebBrowser result:', result);
        return result;
    } catch (error) {
        console.error('Failed to open payment URL:', error);
        return null;
    }
};

/**
 * Format currency for display
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (default: 'ETB')
 * @returns {string} - Formatted currency string
 */
export const formatCurrency = (amount, currency = 'ETB') => {
    if (typeof amount !== 'number') {
        amount = parseFloat(amount) || 0;
    }
    
    return `${amount.toLocaleString()} ${currency}`;
};

/**
 * Get payment status color for UI
 * @param {string} status - Payment status
 * @returns {string} - Color code for the status
 */
export const getPaymentStatusColor = (status) => {
    switch (status?.toLowerCase()) {
        case 'success':
            return '#27ae60'; // Green
        case 'pending':
            return '#f39c12'; // Orange
        case 'failed':
            return '#e74c3c'; // Red
        case 'canceled':
        case 'cancelled':
            return '#95a5a6'; // Gray
        default:
            return '#3498db'; // Blue
    }
};

/**
 * Get payment status display text
 * @param {string} status - Payment status
 * @returns {string} - Display text for the status
 */
export const getPaymentStatusText = (status) => {
    switch (status?.toLowerCase()) {
        case 'success':
            return 'Completed';
        case 'pending':
            return 'Pending';
        case 'failed':
            return 'Failed';
        case 'canceled':
        case 'cancelled':
            return 'Cancelled';
        default:
            return 'Unknown';
    }
};
