const { asyncHandler } = require('../utils/asyncHandler');
const { registerSchema, loginSchema } = require('../validation/auth.validation');
const authService = require('../services/auth.service');

const register = asyncHandler(async (req, res) => {
  const payload = registerSchema.parse(req.body);
  const result = await authService.register(payload);
  res.status(201).json(result);
});

const login = asyncHandler(async (req, res) => {
  const payload = loginSchema.parse(req.body);
  const result = await authService.login(payload);
  res.status(200).json(result);
});

module.exports = { register, login };
