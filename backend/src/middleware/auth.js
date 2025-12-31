const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');
const { User } = require('../models/User');

async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return next(new AppError('Missing or invalid Authorization header', 401));
    }

    let payload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET);
    } catch (err) {
      if (err && err.name === 'TokenExpiredError') {
        return next(new AppError('Token expired', 401));
      }
      return next(new AppError('Invalid token', 401));
    }

    const user = await User.findById(payload.sub).select('_id name email');
    if (!user) {
      return next(new AppError('Unauthorized', 401));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(new AppError('Unauthorized', 401));
  }
}

module.exports = { protect };
