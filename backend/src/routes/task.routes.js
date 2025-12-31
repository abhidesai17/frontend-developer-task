const express = require('express');
const taskController = require('../controllers/task.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, taskController.list);
router.post('/', protect, taskController.create);
router.get('/:id', protect, taskController.getById);
router.patch('/:id', protect, taskController.update);
router.delete('/:id', protect, taskController.remove);

module.exports = router;
