import { useEffect, useState } from 'react';
import { Play, Pause, Check, Pencil, Trash2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../common/StatusBadge.jsx';
import { taskApi } from '../../services/api.js';
import { fmtClock, fmtDate, isOverdue } from '../../utils/format.js';

// Seconds on the clock = saved seconds + time since the last Start.
const secondsNow = (t) =>
  t.accumulatedSeconds + (t.lastResumedAt ? Math.max(0, Math.round((Date.now() - new Date(t.lastResumedAt)) / 1000)) : 0);

export default function TaskTimerCard({ task, onChange }) {
  const [, tick] = useState(0);
  const [notes, setNotes] = useState(task.studentNotes);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const running = Boolean(task.lastResumedAt);
  const done = task.status === 'completed';

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  // One wrapper for every action: call API, refresh, toast on error (DRY).
  const act = (fn, successMsg) => async () => {
    try { await fn(); if (successMsg) toast.success(successMsg); onChange(); }
    catch (err) { toast.error(err.message); }
  };

  const saveNotes = () => taskApi.update(task._id, { studentNotes: notes });
  const finish = async () => { if (notes !== task.studentNotes) await saveNotes(); await taskApi.complete(task._id); };

  return (
    <div className={`card space-y-2 ${done ? 'opacity-70' : ''}`}>
      <div className="flex items-start gap-3">
        <input type="checkbox" className="mt-1 h-5 w-5 cursor-pointer" checked={done}
          onChange={act(() => (done ? taskApi.reopen(task._id) : finish()), done ? '' : 'Great job!')} />
        <div className="flex-1">
          {editing ? (
            <div className="flex gap-2">
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
              <button className="btn-primary" onClick={act(async () => { await taskApi.update(task._id, { title }); setEditing(false); })}><Save className="h-4 w-4" /></button>
            </div>
          ) : (
            <p className={`font-medium ${done ? 'line-through' : ''}`}>{task.title}</p>
          )}
          <p className="text-sm text-slate-400">{task.description} {task.dueDate && `- Due ${fmtDate(task.dueDate)}`}</p>
        </div>
        {isOverdue(task) ? <StatusBadge type="overdue" /> : <StatusBadge type={task.status} />}
        <button className="text-slate-400 hover:text-white" onClick={() => setEditing(!editing)}><Pencil className="h-4 w-4" /></button>
        <button className="text-rose-400" onClick={act(() => taskApi.remove(task._id), 'Task deleted')}><Trash2 className="h-4 w-4" /></button>
      </div>
      <input className="input" placeholder="Short note (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== task.studentNotes && act(saveNotes)()} />
      <div className="flex items-center gap-3">
        <span className="font-mono text-xl tabular-nums">{fmtClock(secondsNow(task))}</span>
        {!done && (running
          ? <button className="btn-ghost" onClick={act(() => taskApi.pause(task._id))}><Pause className="h-4 w-4" /> Pause</button>
          : <button className="btn-primary" onClick={act(() => taskApi.start(task._id))}><Play className="h-4 w-4" /> {task.accumulatedSeconds ? 'Resume' : 'Start'}</button>)}
        {!done && <button className="btn-ghost" onClick={act(finish, 'Task done!')}><Check className="h-4 w-4" /> Done</button>}
        {done && <span className="text-sm text-emerald-400">Took {task.durationMinutes} min</span>}
      </div>
    </div>
  );
}
