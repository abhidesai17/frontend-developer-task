const { User } = require('../models/User');
const { AppError } = require('../utils/AppError');

async function getProfile(userId) {
  const user = await User.findById(userId).select('_id name email createdAt updatedAt');
  if (!user) throw new AppError('User not found', 404);
  return user;
}

async function updateProfile(userId, updates) {
  if (updates.email) {
    const existing = await User.findOne({ email: updates.email, _id: { $ne: userId } }).lean();
    if (existing) throw new AppError('Email already in use', 409);
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { new: true, runValidators: true }
  ).select('_id name email createdAt updatedAt');

  if (!user) throw new AppError('User not found', 404);
  return user;
}

module.exports = { getProfile, updateProfile };
