const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

function signAccessToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

module.exports = { signAccessToken };
