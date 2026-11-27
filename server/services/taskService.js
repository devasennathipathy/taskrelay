import Task from '../models/Task.js';
import { httpError } from '../middleware/errorMiddleware.js';

const round1 = (n) => Math.round(n * 10) / 10;

// Real stats for one student (parent). Used by dashboards AND by the AI summary
// so the numbers the teacher sees come from MongoDB, never from the model.
export async function computeStats(parentId) {
  const tasks = await Task.find({ parentId });
  const now = new Date();
  const completed = tasks.filter((t) => t.status === 'completed');
  const open = tasks.filter((t) => t.status !== 'completed');
  const overdue = open.filter((t) => t.dueDate && t.dueDate < now);
  const avgMinutes = completed.length
    ? round1(completed.reduce((s, t) => s + t.durationMinutes, 0) / completed.length)
    : 0;
  const nextDue = open.filter((t) => t.dueDate).sort((a, b) => a.dueDate - b.dueDate)[0]?.dueDate || null;
  return {
    total: tasks.length,
    completedCount: completed.length,
    pendingCount: open.length,
    overdueCount: overdue.length,
    avgMinutes,
    nextDue,
  };
}

export async function createTasks(teacher, parentId, items) {
  if (!Array.isArray(items) || !items.length) throw httpError(400, 'Provide at least one task');
  const docs = items.map((i) => {
    if (!i.title?.trim()) throw httpError(400, 'Every task needs a title');
    return {
      title: i.title,
      description: i.description || '',
      dueDate: i.dueDate || undefined,
      teacherId: teacher._id,
      parentId,
      status: 'pending_parent',
    };
  });
  return Task.insertMany(docs);
}

export async function releaseTasks(parentId, taskIds) {
  const res = await Task.updateMany(
    { _id: { $in: taskIds }, parentId, status: 'pending_parent' },
    { status: 'assigned_student' }
  );
  return res.modifiedCount;
}

// Replace one big task with smaller pending_parent sub-tasks (inherits due date).
export async function splitTask(parentId, taskId, titles) {
  const task = await Task.findOne({ _id: taskId, parentId, status: 'pending_parent' });
  if (!task) throw httpError(404, 'Task not found or already released');
  const clean = (titles || []).map((t) => t.trim()).filter(Boolean);
  if (clean.length < 2) throw httpError(400, 'Split into at least 2 sub-tasks');
  const subs = await Task.insertMany(
    clean.map((title) => ({
      title,
      description: `Part of: ${task.title}`,
      teacherId: task.teacherId,
      parentId,
      dueDate: task.dueDate,
      status: 'pending_parent',
    }))
  );
  await task.deleteOne();
  return subs;
}

// Tasks visible to a given role. Students only see what the parent released.
export function listTasks(role, user) {
  if (role === 'teacher') return Task.find({ teacherId: user._id }).sort({ createdAt: -1 });
  const filter = { parentId: user._id };
  if (role === 'student') filter.status = { $ne: 'pending_parent' };
  return Task.find(filter).sort({ createdAt: -1 });
}

async function findStudentTask(parentId, id) {
  const task = await Task.findOne({ _id: id, parentId, status: { $ne: 'pending_parent' } });
  if (!task) throw httpError(404, 'Task not found');
  return task;
}

const elapsed = (task) =>
  task.lastResumedAt ? Math.round((Date.now() - task.lastResumedAt.getTime()) / 1000) : 0;

export async function startTimer(parentId, id) {
  const task = await findStudentTask(parentId, id);
  if (task.status === 'completed') throw httpError(400, 'Task already completed');
  if (!task.startTime) task.startTime = new Date();
  task.lastResumedAt = new Date();
  task.status = 'in_progress';
  return task.save();
}

export async function pauseTimer(parentId, id) {
  const task = await findStudentTask(parentId, id);
  task.accumulatedSeconds += elapsed(task);
  task.lastResumedAt = null;
  task.durationMinutes = round1(task.accumulatedSeconds / 60);
  return task.save();
}

// Finishing logs endTime + exact duration. Works with or without the timer.
export async function completeTask(parentId, id) {
  const task = await findStudentTask(parentId, id);
  if (task.status === 'completed') return task;
  task.accumulatedSeconds += elapsed(task);
  task.lastResumedAt = null;
  task.endTime = new Date();
  task.completedAt = task.endTime;
  task.status = 'completed';
  task.durationMinutes = round1(task.accumulatedSeconds / 60);
  return task.save();
}

// Un-tick the checkbox: back to the student's to-do list, time kept.
export async function reopenTask(parentId, id) {
  const task = await findStudentTask(parentId, id);
  task.status = 'assigned_student';
  task.completedAt = undefined;
  task.endTime = undefined;
  return task.save();
}

export async function updateTask(parentId, id, { title, studentNotes }) {
  const task = await Task.findOne({ _id: id, parentId });
  if (!task) throw httpError(404, 'Task not found');
  if (title !== undefined) task.title = title;
  if (studentNotes !== undefined) task.studentNotes = studentNotes;
  return task.save();
}

export async function deleteTask(parentId, id) {
  const task = await Task.findOneAndDelete({ _id: id, parentId });
  if (!task) throw httpError(404, 'Task not found');
}
