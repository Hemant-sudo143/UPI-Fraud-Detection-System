const validateUpiRequest = (req, res, next) => {
  const { upiId } = req.body;
  if (!upiId || !upiId.includes('@')) {
    return res.status(400).json({ error: 'Invalid UPI ID format provided.' });
  }
  next();
};

module.exports = { validateUpiRequest };