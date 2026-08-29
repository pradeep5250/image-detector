const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/authMiddleware');
const imageMod = require('../services/imageModeration');
const textMod = require('../services/textModeration');
const deepfake = require('../services/deepfakeDetector');
const ModerationLog = require('../models/ModerationLog');
const notification = require('../utils/notificationService');

const router = express.Router();

// set up upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + '_' + file.originalname)
});
const upload = multer({ storage });

// POST image-check
router.post('/image-check', auth, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No image provided' });
  try {
    // Run NSFW (category/score) and Deepfake (score/isDeepfake)
    const nsfwRaw = await imageMod.analyze(req.file.path);
    const deep = await deepfake.analyzeImage(req.file.path);
    const aiGen = await deepfake.detectAiGenerated(req.file.path);

    const topLabel = nsfwRaw.label || nsfwRaw.category || 'safe';
    let topScore = (typeof nsfwRaw.score === 'number' && !Number.isNaN(nsfwRaw.score)) ? nsfwRaw.score : 0;
    topScore = Math.min(Math.max(topScore, 0), 1);
    const labels = ['safe','nude','sexual','adult','gore','violence','blood'];
    const others = labels.filter(l => l !== topLabel);
    const rem = Math.max(0, 1 - topScore);
    const dist = others.length ? (rem / others.length) : 0;
    const classes = [{ label: topLabel, score: topScore }, ...others.map(l => ({ label: l, score: dist }))];

    const nsfw = {
      label: topLabel,
      score: topScore,
      classes,
      policy: { threshold: 0.7, removeLabels: ['nude','sexual','adult','gore','violence','blood'] },
      explanation: topLabel !== 'safe' && topScore >= 0.7
        ? `High confidence ${topLabel} (${(topScore*100).toFixed(2)}%)`
        : `Low NSFW probability (${(topScore*100).toFixed(2)}%)`
    };

    // Determine action
    let action = 'allowed';
    const nsfwRemove = imageMod.shouldRemove(nsfwRaw);
    const deepfakeFlag = !!deep.isDeepfake;
    const aiGenFlag = !!aiGen.isAiGenerated;

    if (nsfwRemove) {
      // Delete violating content
      fs.unlink(req.file.path, () => {});
      action = 'removed';
      await notification.notifyUser(
        req.user._id,
        'Your image was removed because it violated community guidelines.'
      );
    } else if (deepfakeFlag) {
      // Strict enforcement: remove suspected deepfake images
      fs.unlink(req.file.path, () => {});
      action = 'removed';
      await notification.notifyUser(
        req.user._id,
        'Your image was removed due to suspected deepfake content.'
      );
    } else if (aiGenFlag) {
      // Remove AI generated content
      fs.unlink(req.file.path, () => {});
      action = 'removed';
      await notification.notifyUser(
        req.user._id,
        'Your image was removed because it was identified as AI-generated content.'
      );
    }

    const detectionResult = {
      nsfw,
      deepfake: {
        score: typeof deep.probabilityFake === 'number' ? deep.probabilityFake : (deep.score ?? 0),
        isDeepfake: !!deep.isDeepfake
      },
      aiGenerated: {
        score: aiGen.score,
        isAiGenerated: aiGen.isAiGenerated
      }
    };

    await ModerationLog.create({
      userId: req.user._id,
      contentType: 'image',
      originalContent: req.file.filename,
      moderationAction: action,
      detectionResult
    });

    res.json({ success: true, action, result: detectionResult });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Image moderation failed' });
  }
});

// POST text-check
router.post('/text-check', auth, [body('text').isString().isLength({ min: 1 })], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { text } = req.body;
  const { original, filtered, action } = await textMod.sanitize(text);

  if (action === 'filtered') {
    await notification.notifyUser(req.user._id, 'Your text was modified because it violated community guidelines.');
  }

  await ModerationLog.create({
    userId: req.user._id,
    contentType: 'text',
    originalContent: original,
    moderationAction: action,
    detectionResult: { filtered }
  });

  res.json({ success: true, text: filtered, action });
});

module.exports = router;