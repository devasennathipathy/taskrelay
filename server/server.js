import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();
// Auth uses a Bearer token (no cookies), so allowing any origin is safe here.
app.use(cors({ origin: true }));
app.use(express.json());

// Connect before every request. connectDB() reuses the open connection, which
// is what makes this work on Vercel's serverless functions as well as locally.
app.use(async (_req, _res, next) => {
  try { await connectDB(); next(); } catch (err) { next(err); }
});

app.get('/', (_req, res) => res.json({ name: 'TaskRelay API', ok: true }));
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/chat', chatRoutes);
app.use(notFound);
app.use(errorHandler);

// Locally: start the server. On Vercel: the exported app is the function.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`TaskRelay API on port ${PORT}`)))
    .catch((err) => { console.error(err.message); process.exit(1); });
}

export default app;
