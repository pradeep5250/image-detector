const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');
const ModerationLog = require('../models/ModerationLog');

// @route   GET /api/admin/logs
// @desc    Get all moderation logs for the admin panel
// @access  Private (Admin Only)
router.get('/logs', [auth, admin], async (req, res) => {
  try {
    const logs = await ModerationLog.find()
      .populate('userId', 'username email role') // Fetch user's username, email, and role
      .sort({ createdAt: -1 }); // Show newest logs first
    res.json(logs);
  } catch (err) {
    console.error('Admin log fetch error:', err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;