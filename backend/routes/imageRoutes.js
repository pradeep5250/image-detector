const express = require('express');
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/authMiddleware');
const { analyzeImage } = require('../services/deepfakeDetector');
const ModerationLog = require('../models/ModerationLog');

const router = express.Router();

// configure multer to save uploads under /uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + '_' + file.originalname)
});
const upload = multer({ storage });

// POST /api/analyze/image
router.post('/analyze', auth, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  try {
    const result = await analyzeImage(req.file.path);

    // result now may include nudity detection as well
    /*
      example result format:
      {
        probabilityFake: 0.23,
        isDeepfake: false,
        probabilityNude: 0.88,
        isNude: true
      }
    */

    // persist log
    await ModerationLog.create({
      userId: req.user._id,
      contentType: 'image',
      originalContent: req.file.filename,
      detectionResult: result
    });

    res.json({ success: true, result });
  } catch (err) {
    console.error('Image analysis failed', err);
    res.status(500).json({ message: 'Analysis error' });
  }
});

module.exports = router;