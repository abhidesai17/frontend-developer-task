const { z } = require('zod');

const updateProfileSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  email: z.string().email().max(200).optional(),
});

module.exports = { updateProfileSchema };
