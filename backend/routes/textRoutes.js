const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/authMiddleware');
const { analyzeText } = require('../services/deepfakeDetector');
const ModerationLog = require('../models/ModerationLog');

const router = express.Router();

// POST /api/analyze/text
router.post(
  '/analyze',
  auth,
  [body('text').isString().isLength({ min: 1 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { text } = req.body;
      const result = await analyzeText(text);

      await ModerationLog.create({
        userId: req.user._id,
        contentType: 'text',
        originalContent: text,
        detectionResult: result
      });

      res.json({ success: true, result });
    } catch (err) {
      console.error('Text analysis failed', err);
      res.status(500).json({ message: 'Analysis error' });
    }
  }
);

module.exports = router;