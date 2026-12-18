const jwt = require('jsonwebtoken');
const User = require('../models/User');

const USER_BLOCKED_MESSAGE =
  'Your trial period has expired. Please contact Kodbrand at kod.brand@gmail.com or +91 9678007291.';

let warnedMissingSecret = false;

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production' && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn('[Auth Warning] JWT_SECRET is not configured in environment variables.');
  }
  return process.env.JWT_SECRET || 'sunx_fallback_dev_secret_change_in_prod';
};

/**
 * Verifies Bearer JWT and checks live user status in MongoDB (so blocked/deleted users are rejected immediately).
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.'
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token missing.'
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, getJwtSecret());
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid token. Please log in again.'
      });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists.'
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        code: 'USER_BLOCKED',
        message: USER_BLOCKED_MESSAGE
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Restricts route access to superadmin accounts only.
 */
const requireSuperadmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'superadmin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Superadmin privileges required.'
    });
  }
  next();
};

module.exports = {
  protect,
  requireSuperadmin,
  getJwtSecret,
  USER_BLOCKED_MESSAGE
};
