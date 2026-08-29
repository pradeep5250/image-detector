// textModeration.js
// robust bad-word filter with simple obfuscation handling

// Regex patterns to catch common profanities and light obfuscations
const bannedPatterns = [
  /f+[\W_]*u+[\W_]*c+[\W_]*k+/gi,
  /s+[\W_]*h+[\W_]*i+[\W_]*t+/gi,
  /b+[\W_]*i+[\W_]*t+[\W_]*c+[\W_]*h+/gi,
  /a+[\W_]*s+[\W_]*s+[\W_]*(h+[\W_]*o+[\W_]*l+[\W_]*e+)*/gi,
  /d+[\W_]*i+[\W_]*c+[\W_]*k+/gi,
  /c+[\W_]*u+[\W_]*n+[\W_]*t+/gi,
  /b+[\W_]*a+[\W_]*s+[\W_]*t+[\W_]*a+[\W_]*r+[\W_]*d+/gi,
  /s+[\W_]*l+[\W_]*u+[\W_]*t+/gi,
  /w+[\W_]*h+[\W_]*o+[\W_]*r+[\W_]*e+/gi,
  /m+[\W_]*o+[\W_]*t+[\W_]*h+[\W_]*e+[\W_]*r+[\W_]*f+[\W_]*u+[\W_]*c+[\W_]*k+[\W_]*e+[\W_]*r+/gi,
  /a+[\W_]*s+[\W_]*s+/gi,
  /r+[\W_]*e+[\W_]*t+[\W_]*a+[\W_]*r+[\W_]*d+/gi,
  /f+[\W_]*a+[\W_]*g+[\W_]*g+[\W_]*o+[\W_]*t+/gi,
  // legacy list
  /\bbadword\b/gi,
  /\bstupid\b/gi,
  /\bidiot\b/gi,
  /\boffensive\b/gi
];

module.exports = {
  sanitize: (text) => {
    const original = typeof text === 'string' ? text : String(text ?? '');
    let filtered = original;
    let action = 'allowed';

    for (const re of bannedPatterns) {
      if (re.test(filtered)) {
        filtered = filtered.replace(re, '***');
        action = 'filtered';
      }
    }

    return { original, filtered, action };
  }
};