import { Router } from 'express';
import * as c from '../controllers/authController.js';
import { protect, restrict } from '../middleware/authMiddleware.js';

const r = Router();
r.post('/register', c.register);
r.post('/login', c.login);
r.post('/student-login', c.studentLogin);
r.post('/student-switch', protect, restrict(['parent']), c.studentSwitch);
r.get('/me', protect, c.me);
r.get('/students', protect, restrict(['teacher']), c.students);
export default r;
