// Deepfake detector client that calls the external ML service (Python)
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const ML_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

module.exports = {
  analyzeImage: async function(filePath) {
    try {
      // Send the image file to the ML service and return normalized result
      const form = new FormData();
      form.append('image', fs.createReadStream(filePath));
      const { data } = await axios.post(`${ML_URL}/deepfake`, form, {
        headers: form.getHeaders(),
        timeout: 20000
      });
      // Expect data: { score: 0..1, isDeepfake: boolean }
      const score = (typeof data?.score === 'number' && !Number.isNaN(data.score)) ? data.score : 0;
      const isDeepfake = typeof data?.isDeepfake === 'boolean' ? data.isDeepfake : (score >= 0.5);
      return { probabilityFake: score, score, isDeepfake };
    } catch (err) {
      console.error('Deepfake ML service unavailable, skipping check:', err.message);
      return { probabilityFake: 0, score: 0, isDeepfake: false };
    }
  },

  detectAiGenerated: async function(filePath) {
    try {
      const form = new FormData();
      form.append('image', fs.createReadStream(filePath));
      const { data } = await axios.post(`${ML_URL}/ai-generated`, form, {
        headers: form.getHeaders(),
        timeout: 20000
      });
      const score = (typeof data?.score === 'number' && !Number.isNaN(data.score)) ? data.score : 0;
      const isAiGenerated = typeof data?.isAiGenerated === 'boolean' ? data.isAiGenerated : (score >= 0.6);
      return { score, isAiGenerated };
    } catch (err) {
      console.error('AI-Gen ML service unavailable, skipping check:', err.message);
      return { score: 0, isAiGenerated: false };
    }
  },

  analyzeText: async function(text) {
    // Keep existing stub for toxicity unless wired to ML service
    let toxicityScore = Math.random();
    if (typeof toxicityScore !== 'number' || Number.isNaN(toxicityScore)) toxicityScore = 0;
    return { toxicityScore, isToxic: toxicityScore > 0.7 };
  }
};