const FraudRegistry = require('../models/FraudRegistry');
const ScanLog = require('../models/ScanLog');
const mlService = require('../services/mlService');

const processScan = async (req, res, next) => {
  try {
    const { upiId, amount = 1500, networkType = '4G' } = req.body;
    const cleanUpi = upiId.toLowerCase().trim();

    let finalVerdict;

    // STEP 1: Check Database Override (Community Blocklist)
    const knownScammer = await FraudRegistry.findOne({ upiId: cleanUpi });

    if (knownScammer) {
      // Deterministic Match - Bypass AI entirely
      finalVerdict = {
        upiId: cleanUpi,
        risk: 'HIGH',
        confidence: 99.9,
        message: `Blocked: This UPI ID has been reported ${knownScammer.reportCount} times by the community.`,
        source: 'MongoDB Global Registry'
      };
    } else {
      // STEP 2: Send to Python ML Engine for algorithmic probability
      finalVerdict = await mlService.getMlPrediction(cleanUpi, amount, networkType);
    }

    // STEP 3: Log the telemetry
    await ScanLog.create({
      upiId: cleanUpi,
      amount,
      networkType,
      riskLevel: finalVerdict.risk,
      confidenceScore: finalVerdict.confidence,
      source: finalVerdict.source
    });

    // STEP 4: Return to React Native App
    res.status(200).json(finalVerdict);

  } catch (error) {
    next(error);
  }
};

module.exports = { processScan };