const mongoose = require('mongoose');
const { Task } = require('../models/Task');
const { AppError } = require('../utils/AppError');

async function createTask(userId, payload) {
  const task = await Task.create({
    title: payload.title,
    description: payload.description || '',
    status: payload.status || 'pending',
    userId,
  });
  return task;
}

async function listTasks(userId, { q, status }) {
  const filter = { userId: new mongoose.Types.ObjectId(userId) };

  if (status) {
    filter.status = status;
  }

  if (q) {
    filter.title = { $regex: q, $options: 'i' };
  }

  return Task.find(filter).sort({ createdAt: -1 });
}

async function getTaskById(userId, taskId) {
  const task = await Task.findById(taskId);
  if (!task) throw new AppError('Task not found', 404);
  if (String(task.userId) !== String(userId)) throw new AppError('Forbidden', 403);
  return task;
}

async function updateTask(userId, taskId, updates) {
  const existing = await Task.findById(taskId);
  if (!existing) throw new AppError('Task not found', 404);
  if (String(existing.userId) !== String(userId)) throw new AppError('Forbidden', 403);

  const task = await Task.findByIdAndUpdate(taskId, { $set: updates }, { new: true, runValidators: true });
  if (!task) throw new AppError('Task not found', 404);
  return task;
}

async function deleteTask(userId, taskId) {
  const existing = await Task.findById(taskId);
  if (!existing) throw new AppError('Task not found', 404);
  if (String(existing.userId) !== String(userId)) throw new AppError('Forbidden', 403);

  await Task.deleteOne({ _id: taskId });
  return { deleted: true };
}

module.exports = { createTask, listTasks, getTaskById, updateTask, deleteTask };
