import ChatUpdate from '../models/ChatUpdate.js';
import { computeStats } from '../services/taskService.js';
import { summarizeParentUpdate } from '../services/aiService.js';
import { asyncHandler, httpError } from '../middleware/errorMiddleware.js';

// Parent sends a casual message -> real stats + AI -> structured summary saved for the teacher.
export const send = asyncHandler(async (req, res) => {
  const { message, simulateFailure } = req.body;
  if (!message?.trim()) throw httpError(400, 'Message is empty');
  const stats = await computeStats(req.user._id);
  const { summary, provider } = await summarizeParentUpdate({
    message, stats, studentName: req.user.studentName, simulateFailure,
  });
  const chat = await ChatUpdate.create({
    parentId: req.user._id,
    teacherId: req.user.assignedTeacher,
    rawMessage: message,
    aiSummary: summary,
    aiProviderUsed: provider,
    statsSnapshot: { completed: stats.completedCount, pending: stats.pendingCount, avgMinutes: stats.avgMinutes, overdue: stats.overdueCount },
  });
  res.status(201).json(chat);
});

export const list = asyncHandler(async (req, res) => {
  const filter = req.role === 'teacher' ? { teacherId: req.user._id } : { parentId: req.user._id };
  const chats = await ChatUpdate.find(filter).sort({ createdAt: -1 }).limit(50).populate('parentId', 'studentName name');
  res.json(chats);
});
