const mongoose = require('mongoose');

const fraudRegistrySchema = new mongoose.Schema({
  upiId: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true // Indexed for lightning-fast lookups
  },
  reportCount: {
    type: Number,
    default: 1
  },
  reasons: [{
    type: String
  }],
  isVerifiedFraud: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('FraudRegistry', fraudRegistrySchema);