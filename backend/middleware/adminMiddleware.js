const User = require('../models/User');

module.exports = async function(req, res, next) {
  // This middleware should run *after* the standard auth middleware,
  // which is expected to attach the user object to the request.
  if (!req.user) {
    return res.status(401).json({ message: 'Authorization denied, user not found.' });
  }

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }
    next();
  } catch (err) {
    res.status(500).json({ message: 'Server error while verifying admin role.' });
  }
};