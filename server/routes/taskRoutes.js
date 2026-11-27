import { Router } from 'express';
import * as c from '../controllers/taskController.js';
import { protect, restrict } from '../middleware/authMiddleware.js';

const r = Router();
r.use(protect);
r.get('/', c.list);
r.post('/', restrict(['teacher']), c.create);
r.get('/overview', restrict(['teacher']), c.overview);
r.get('/stats', restrict(['parent', 'student']), c.stats);
r.post('/release', restrict(['parent']), c.release);
r.post('/:id/split', restrict(['parent']), c.split);
r.post('/:id/start', restrict(['student']), c.start);
r.post('/:id/pause', restrict(['student']), c.pause);
r.post('/:id/complete', restrict(['student']), c.complete);
r.post('/:id/reopen', restrict(['student']), c.reopen);
r.patch('/:id', restrict(['parent', 'student']), c.update);
r.delete('/:id', restrict(['parent', 'student']), c.remove);
export default r;
