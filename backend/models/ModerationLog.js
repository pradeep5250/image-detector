const mongoose = require('mongoose');

const ModerationLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  contentType: { type: String, enum: ['text', 'image'], required: true },
  originalContent: { type: String, required: true },
  moderationAction: { type: String, enum: ['removed', 'filtered', 'allowed'], default: 'allowed' },
  detectionResult: { type: mongoose.Schema.Types.Mixed, required: true },
}, { timestamps: true });

module.exports = mongoose.model('ModerationLog', ModerationLogSchema);