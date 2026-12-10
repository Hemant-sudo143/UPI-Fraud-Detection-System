const mongoose = require('mongoose');

const scanLogSchema = new mongoose.Schema({
  upiId: { type: String, required: true },
  amount: { type: Number },
  networkType: { type: String },
  riskLevel: { type: String, enum: ['LOW', 'MODERATE', 'HIGH'], required: true },
  confidenceScore: { type: Number },
  source: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('ScanLog', scanLogSchema);