const { asyncHandler } = require('../utils/asyncHandler');
const { createTaskSchema, updateTaskSchema } = require('../validation/task.validation');
const taskService = require('../services/task.service');
const { AppError } = require('../utils/AppError');

const create = asyncHandler(async (req, res) => {
  const payload = createTaskSchema.parse(req.body);
  const task = await taskService.createTask(req.user._id, payload);
  res.status(201).json({ task });
});

const list = asyncHandler(async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  if (status && !['pending', 'completed'].includes(status)) {
    throw new AppError('Invalid status filter', 400);
  }

  const tasks = await taskService.listTasks(req.user._id, { q, status });
  res.status(200).json({ tasks });
});

const getById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.user._id, req.params.id);
  res.status(200).json({ task });
});

const update = asyncHandler(async (req, res) => {
  const updates = updateTaskSchema.parse(req.body);
  const task = await taskService.updateTask(req.user._id, req.params.id, updates);
  res.status(200).json({ task });
});

const remove = asyncHandler(async (req, res) => {
  const result = await taskService.deleteTask(req.user._id, req.params.id);
  res.status(200).json(result);
});

module.exports = { create, list, getById, update, remove };
