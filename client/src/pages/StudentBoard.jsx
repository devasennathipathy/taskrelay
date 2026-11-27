import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import TaskTimerCard from '../components/student/TaskTimerCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { taskApi } from '../services/api.js';
import { calcStreak } from '../utils/format.js';

export default function StudentBoard() {
  const { user, exitStudentMode } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);

  const load = useCallback(async () => {
    try { setTasks(await taskApi.list()); } catch (err) { toast.error(err.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const todo = tasks.filter((t) => t.status !== 'completed');
  const done = tasks.filter((t) => t.status === 'completed');
  const pct = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;

  const exit = () => { const u = exitStudentMode(); navigate(u ? `/${u.role}` : '/login'); };

  return (
    <div className="mx-auto min-h-screen max-w-2xl space-y-5 p-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Hi {user.studentName}!</h1>
          <p className="text-sm text-slate-400">Focus mode: one task at a time.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 rounded-full bg-orange-500/15 px-3 py-1 text-orange-300"><Flame className="h-4 w-4" /> {calcStreak(tasks)} day streak</span>
          <button className="btn-ghost" onClick={exit}><LogOut className="h-4 w-4" /> Exit</button>
        </div>
      </header>
      <div className="card">
        <div className="mb-1 flex justify-between text-sm"><span>Progress</span><span>{done.length}/{tasks.length} done</span></div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-800"><div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} /></div>
      </div>
      <section className="space-y-3">
        <h2 className="font-semibold">To do ({todo.length})</h2>
        {todo.map((t) => <TaskTimerCard key={t._id} task={t} onChange={load} />)}
        {!todo.length && <p className="text-sm text-slate-500">All caught up!</p>}
      </section>
      {done.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold">Completed ({done.length})</h2>
          {done.map((t) => <TaskTimerCard key={t._id} task={t} onChange={load} />)}
        </section>
      )}
    </div>
  );
}
