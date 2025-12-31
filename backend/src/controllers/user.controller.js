const { asyncHandler } = require('../utils/asyncHandler');
const { updateProfileSchema } = require('../validation/user.validation');
const userService = require('../services/user.service');

const getMe = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user._id);
  res.status(200).json({ user });
});

const updateMe = asyncHandler(async (req, res) => {
  const updates = updateProfileSchema.parse(req.body);
  const user = await userService.updateProfile(req.user._id, updates);
  res.status(200).json({ user });
});

module.exports = { getMe, updateMe };
