const jwt = require('jsonwebtoken');
const User = require('../models/User');

// middleware to verify JWT and optionally check roles
module.exports = async function (req, res, next) {
  const authHeader = req.header('Authorization');
  if (!authHeader) return res.status(401).json({ message: 'Access denied. No token provided.' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access denied. Malformed token.' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) return res.status(401).json({ message: 'Invalid token.' });
    req.user = user;
    next();
  } catch (err) {
    console.error('JWT verification failed', err);
    res.status(400).json({ message: 'Invalid token.' });
  }
};