import { Task } from './task.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const buildTaskFilter = (user, status) => {
  const filter = {};
  if (status) filter.status = status;

  if (user.role !== 'admin') {
    filter.owner = user.id;
  }

  return filter;
};

export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({ ...req.body, owner: req.user.id });

  res.status(201).json({
    success: true,
    message: 'Task created',
    data: task
  });
});

export const listTasks = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const skip = (page - 1) * limit;
  const filter = buildTaskFilter(req.user, req.query.status);

  const [items, total] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Task.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    data: {
      items,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (req.user.role !== 'admin' && task.owner.toString() !== req.user.id) {
    throw new ApiError(403, 'Forbidden: task does not belong to you');
  }

  res.status(200).json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (req.user.role !== 'admin' && task.owner.toString() !== req.user.id) {
    throw new ApiError(403, 'Forbidden: task does not belong to you');
  }

  Object.assign(task, req.body);
  await task.save();

  res.status(200).json({
    success: true,
    message: 'Task updated',
    data: task
  });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (req.user.role !== 'admin' && task.owner.toString() !== req.user.id) {
    throw new ApiError(403, 'Forbidden: task does not belong to you');
  }

  await task.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Task deleted'
  });
});
