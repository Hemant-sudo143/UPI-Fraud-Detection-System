import apiClient from './apiClient';

export const upiService = {
  checkFraudRisk: async (upiId, amount = 1500, networkType = '4G') => {
    try {
      const response = await apiClient.post('/scan', { upiId, amount, networkType });
      return response.data;
    } catch (error) {
      console.error('API Error while checking UPI:', error);
      throw error;
    }
  },

  reportUpiId: async (upiId, reason) => {
    try {
      const response = await apiClient.post('/report', { upiId, reason });
      return response.data;
    } catch (error) {
      console.error('API Error while reporting UPI:', error);
      throw error;
    }
  },
};