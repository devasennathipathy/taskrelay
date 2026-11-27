import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { httpError } from '../middleware/errorMiddleware.js';

// role: 'teacher' | 'parent' | 'student'. Student tokens point at the parent id.
export const signToken = (userId, role) =>
  jwt.sign({ id: userId, role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (u) => ({
  id: u._id, name: u.name, email: u.email, role: u.role, studentName: u.studentName,
});

export async function register({ name, email, password, role, studentName, studentPin, teacherEmail }) {
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  if (!['teacher', 'parent'].includes(role)) throw httpError(400, 'Role must be teacher or parent');
  const data = { name, email, role, password: await bcrypt.hash(password, 10) };
  if (role === 'parent') {
    if (!studentName || !/^\d{4}$/.test(String(studentPin))) {
      throw httpError(400, 'Parents need a student name and a 4-digit PIN');
    }
    const teacher = await User.findOne({ email: (teacherEmail || '').toLowerCase(), role: 'teacher' });
    if (!teacher) throw httpError(400, 'No teacher found with that email');
    Object.assign(data, {
      studentName,
      studentPin: await bcrypt.hash(String(studentPin), 10),
      assignedTeacher: teacher._id,
    });
  }
  const user = await User.create(data);
  return { token: signToken(user._id, user.role), user: publicUser(user) };
}

export async function login({ email, password }) {
  const user = await User.findOne({ email: (email || '').toLowerCase() });
  if (!user || !(await user.matchPassword(password || ''))) throw httpError(401, 'Invalid email or password');
  return { token: signToken(user._id, user.role), user: publicUser(user) };
}

// Student mode from the login screen: parent email + PIN.
export async function studentLogin({ email, pin }) {
  const parent = await User.findOne({ email: (email || '').toLowerCase(), role: 'parent' });
  if (!parent || !(await parent.matchPin(pin))) throw httpError(401, 'Invalid email or PIN');
  return studentSession(parent);
}

// Student mode from inside the Parent dashboard: re-check the PIN for the signed-in parent.
export async function studentSwitch(parentId, pin) {
  const parent = await User.findById(parentId);
  if (!parent || !(await parent.matchPin(pin))) throw httpError(401, 'Wrong PIN');
  return studentSession(parent);
}

const studentSession = (parent) => ({
  token: signToken(parent._id, 'student'),
  user: { id: parent._id, name: parent.studentName, email: parent.email, role: 'student', studentName: parent.studentName },
});

export const listLinkedStudents = (teacherId) =>
  User.find({ role: 'parent', assignedTeacher: teacherId }).select('name email studentName');
