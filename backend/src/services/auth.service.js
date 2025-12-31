const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
const { User } = require('../models/User');
const { AppError } = require('../utils/AppError');
const { signAccessToken } = require('./token.service');

function appendAuthLog(message) {
  const filePath = path.resolve(__dirname, '..', '..', '..', 'logs', 'auth.log');
  const line = `[${new Date().toISOString()}] ${message}\n`;
  try {
    fs.appendFile(filePath, line, { encoding: 'utf8' }, () => {});
  } catch {
    // ignore logging errors
  }
}

async function register({ name, email, password }) {
  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw new AppError('Email already in use', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });

  const token = signAccessToken(user._id);

  appendAuthLog(`REGISTER success email=${user.email} userId=${user._id}`);

  return {
    token,
    user: { id: user._id, name: user.name, email: user.email },
  };
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    appendAuthLog(`LOGIN failed email=${email} reason=invalid_credentials`);
    throw new AppError('Invalid credentials', 401);
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    appendAuthLog(`LOGIN failed email=${email} userId=${user._id} reason=invalid_credentials`);
    throw new AppError('Invalid credentials', 401);
  }

  const token = signAccessToken(user._id);
  appendAuthLog(`LOGIN success email=${user.email} userId=${user._id}`);
  return {
    token,
    user: { id: user._id, name: user.name, email: user.email },
  };
}

module.exports = { register, login };
