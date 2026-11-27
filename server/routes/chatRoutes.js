import { Router } from 'express';
import * as c from '../controllers/chatController.js';
import { protect, restrict } from '../middleware/authMiddleware.js';

const r = Router();
r.use(protect);
r.post('/', restrict(['parent']), c.send);
r.get('/', restrict(['teacher', 'parent']), c.list);
export default r;
