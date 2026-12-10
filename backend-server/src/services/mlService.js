const axios = require('axios');
const logger = require('../utils/logger');

const getMlPrediction = async (upiId, amount, networkType) => {
  try {
    const mlUrl = `${process.env.ML_ENGINE_URL}/predict`;
    const payload = { upiId, amount, networkType };
    
    const response = await axios.post(mlUrl, payload);
    return response.data; // Returns { risk, confidence, message, source }
    
  } catch (error) {
    logger.error(`ML Engine Communication Failed: ${error.message}`);
    // Failsafe: If Python is offline, default to MODERATE risk so app doesn't crash
    return {
      risk: 'MODERATE',
      confidence: 50.0,
      message: 'AI Engine unreachable. Proceed with caution.',
      source: 'System Failsafe'
    };
  }
};

module.exports = { getMlPrediction };