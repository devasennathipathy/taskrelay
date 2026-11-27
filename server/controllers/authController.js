import * as authService from '../services/authService.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// Controllers only translate HTTP <-> service calls (SRP).
export const register = asyncHandler(async (req, res) => res.status(201).json(await authService.register(req.body)));
export const login = asyncHandler(async (req, res) => res.json(await authService.login(req.body)));
export const studentLogin = asyncHandler(async (req, res) => res.json(await authService.studentLogin(req.body)));
export const studentSwitch = asyncHandler(async (req, res) =>
  res.json(await authService.studentSwitch(req.user._id, req.body.pin)));
export const me = (req, res) => res.json({ id: req.user._id, name: req.user.name, role: req.role, studentName: req.user.studentName });
export const students = asyncHandler(async (req, res) => res.json(await authService.listLinkedStudents(req.user._id)));
