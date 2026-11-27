import * as taskService from '../services/taskService.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

export const create = asyncHandler(async (req, res) => {
  const { parentId, tasks } = req.body;
  const parent = await User.findOne({ _id: parentId, role: 'parent', assignedTeacher: req.user._id });
  if (!parent) return res.status(404).json({ message: 'Student not linked to you' });
  res.status(201).json(await taskService.createTasks(req.user, parent._id, tasks));
});

export const list = asyncHandler(async (req, res) => res.json(await taskService.listTasks(req.role, req.user)));

export const stats = asyncHandler(async (req, res) => res.json(await taskService.computeStats(req.user._id)));

// Teacher command center: one stats row per linked student.
export const overview = asyncHandler(async (req, res) => {
  const parents = await User.find({ role: 'parent', assignedTeacher: req.user._id }).select('studentName name');
  const rows = await Promise.all(
    parents.map(async (p) => ({ parentId: p._id, studentName: p.studentName, parentName: p.name, ...(await taskService.computeStats(p._id)) }))
  );
  res.json(rows);
});

export const release = asyncHandler(async (req, res) =>
  res.json({ released: await taskService.releaseTasks(req.user._id, req.body.taskIds || []) }));

export const split = asyncHandler(async (req, res) =>
  res.status(201).json(await taskService.splitTask(req.user._id, req.params.id, req.body.titles)));

export const start = asyncHandler(async (req, res) => res.json(await taskService.startTimer(req.user._id, req.params.id)));
export const pause = asyncHandler(async (req, res) => res.json(await taskService.pauseTimer(req.user._id, req.params.id)));
export const complete = asyncHandler(async (req, res) => res.json(await taskService.completeTask(req.user._id, req.params.id)));
export const reopen = asyncHandler(async (req, res) => res.json(await taskService.reopenTask(req.user._id, req.params.id)));
export const update = asyncHandler(async (req, res) => res.json(await taskService.updateTask(req.user._id, req.params.id, req.body)));
export const remove = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.user._id, req.params.id);
  res.json({ message: 'Deleted' });
});
