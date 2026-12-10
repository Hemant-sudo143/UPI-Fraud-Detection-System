const FraudRegistry = require('../models/FraudRegistry');

const submitReport = async (req, res, next) => {
  try {
    const { upiId, reason } = req.body;
    const cleanUpi = upiId.toLowerCase().trim();

    // Find existing scammer or create new entry
    let scammer = await FraudRegistry.findOne({ upiId: cleanUpi });

    if (scammer) {
      scammer.reportCount += 1;
      if (reason) scammer.reasons.push(reason);
      await scammer.save();
    } else {
      await FraudRegistry.create({
        upiId: cleanUpi,
        reasons: reason ? [reason] : []
      });
    }

    res.status(200).json({ success: true, message: 'Threat logged successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitReport };