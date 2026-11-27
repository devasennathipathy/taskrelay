import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Task from '../models/Task.js';
import ChatUpdate from '../models/ChatUpdate.js';
import { computeStats } from '../services/taskService.js';
import { ruleBasedSummary } from '../services/aiService.js';

const day = 24 * 60 * 60 * 1000;
const inDays = (n) => new Date(Date.now() + n * day);

await connectDB();
await Promise.all([User.deleteMany({}), Task.deleteMany({}), ChatUpdate.deleteMany({})]);

const password = await bcrypt.hash('password123', 10);
const teacher = await User.create({ name: 'Ms. Priya', email: 'teacher@taskrelay.com', password, role: 'teacher' });
const parent = await User.create({
  name: 'Mr. Kumar', email: 'parent@taskrelay.com', password, role: 'parent',
  studentName: 'Rahul', studentPin: await bcrypt.hash('1234', 10), assignedTeacher: teacher._id,
});

const base = { teacherId: teacher._id, parentId: parent._id };
await Task.insertMany([
  { ...base, title: 'Maths: Fractions worksheet', description: 'Page 24, Q1-10', dueDate: inDays(2), status: 'completed',
    accumulatedSeconds: 1500, durationMinutes: 25, startTime: inDays(-1), endTime: inDays(-1), completedAt: inDays(-1), studentNotes: 'Q7 was tricky' },
  { ...base, title: 'Science: Plant diagram', description: 'Label parts of a plant', dueDate: inDays(1), status: 'completed',
    accumulatedSeconds: 900, durationMinutes: 15, startTime: inDays(-1), endTime: inDays(-1), completedAt: inDays(-1) },
  { ...base, title: 'English: Write a paragraph', description: 'My favourite festival', dueDate: inDays(3), status: 'assigned_student' },
  { ...base, title: 'Tamil: Read chapter 3', dueDate: inDays(-1), status: 'assigned_student' },
  { ...base, title: 'Social: Map of India', description: 'Mark all states', dueDate: inDays(5), status: 'pending_parent' },
  { ...base, title: 'Maths: Multiplication tables 11-15', dueDate: inDays(4), status: 'pending_parent' },
]);

const message = 'Sir, Rahul 2 task mudichitan, Tamil reading innum pending. Weekend la finish pannuvan.';
const stats = await computeStats(parent._id);
await ChatUpdate.create({
  parentId: parent._id, teacherId: teacher._id, rawMessage: message,
  aiSummary: {
    ...ruleBasedSummary(message, stats, 'Rahul'),
    parentNote: 'Rahul finished 2 tasks; Tamil reading is pending and he will finish it over the weekend.',
    actionNeeded: 'Follow up on the overdue Tamil reading task',
  },
  aiProviderUsed: 'groq',
  statsSnapshot: { completed: stats.completedCount, pending: stats.pendingCount, avgMinutes: stats.avgMinutes, overdue: stats.overdueCount },
});

console.log('Seeded. teacher@taskrelay.com / parent@taskrelay.com, password123, student PIN 1234');
await mongoose.disconnect();
