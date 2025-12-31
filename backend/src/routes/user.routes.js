const express = require('express');
const userController = require('../controllers/user.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/me', protect, userController.getMe);
router.patch('/me', protect, userController.updateMe);

module.exports = router;
