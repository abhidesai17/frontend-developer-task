const bcrypt = require('bcrypt');
const { User } = require('../models/User');
const { AppError } = require('../utils/AppError');
const { signAccessToken } = require('./token.service');

async function register({ name, email, password }) {
  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw new AppError('Email already in use', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });

  const token = signAccessToken(user._id);

  return {
    token,
    user: { id: user._id, name: user.name, email: user.email },
  };
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new AppError('Invalid credentials', 401);
  }

  const token = signAccessToken(user._id);
  return {
    token,
    user: { id: user._id, name: user.name, email: user.email },
  };
}

module.exports = { register, login };
