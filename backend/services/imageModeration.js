// imageModeration.js
// NSFW detection via external ML service (Python)
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const ML_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';
const REMOVE_LABELS = ['nude', 'sexual', 'adult', 'gore', 'violence', 'blood'];

module.exports = {
  analyze: async (filePath) => {
    try {
      const form = new FormData();
      form.append('image', fs.createReadStream(filePath));
      const { data } = await axios.post(`${ML_URL}/nsfw`, form, {
        headers: form.getHeaders(),
        timeout: 20000
      });
      const category = typeof data?.label === 'string' ? data.label : 'safe';
      const score = (typeof data?.score === 'number' && !Number.isNaN(data.score)) ? data.score : 0;
      return { category, score };
    } catch (err) {
      console.error('NSFW ML service unavailable, skipping check:', err.message);
      return { category: 'safe', score: 0 };
    }
  },

  // determines if content should be removed based on category and threshold
  shouldRemove: (result) => {
    const label = result?.category || 'safe';
    const score = (typeof result?.score === 'number' && !Number.isNaN(result.score)) ? result.score : 0;
    return REMOVE_LABELS.includes(label) && score >= 0.7;
  }
};