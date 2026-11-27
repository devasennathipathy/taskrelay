import { useState } from 'react';
import { Inbox, Scissors, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import SplitTaskModal from './SplitTaskModal.jsx';
import { taskApi } from '../../services/api.js';
import { fmtDate } from '../../utils/format.js';

export default function IncomingTaskQueue({ tasks, onChange }) {
  const [selected, setSelected] = useState([]);
  const [splitting, setSplitting] = useState(null);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const release = async (ids) => {
    if (!ids.length) return;
    try {
      await taskApi.release(ids);
      toast.success(`Released ${ids.length} task(s) to your child`);
      setSelected([]);
      onChange();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <section id="queue" className="card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold"><Inbox className="h-5 w-5 text-amber-400" /> Incoming teacher tasks ({tasks.length})</h2>
        <div className="flex gap-2">
          <button className="btn-ghost" disabled={!tasks.length} onClick={() => release(tasks.slice(0, 2).map((t) => t._id))}>Release next 2</button>
          <button className="btn-primary" disabled={!selected.length} onClick={() => release(selected)}><Send className="h-4 w-4" /> Release selected ({selected.length})</button>
        </div>
      </div>
      {tasks.map((t) => (
        <div key={t._id} className="flex items-center gap-3 rounded-lg border border-slate-800 p-3">
          <input type="checkbox" className="h-4 w-4" checked={selected.includes(t._id)} onChange={() => toggle(t._id)} />
          <div className="flex-1 text-sm">
            <p className="font-medium">{t.title}</p>
            <p className="text-slate-400">{t.description || 'No description'} - Due {fmtDate(t.dueDate)}</p>
          </div>
          <button className="btn-ghost" onClick={() => setSplitting(t)}><Scissors className="h-4 w-4" /> Split</button>
        </div>
      ))}
      {!tasks.length && <p className="text-sm text-slate-500">Nothing waiting. New tasks from the teacher appear here.</p>}
      {splitting && <SplitTaskModal task={splitting} onClose={() => setSplitting(null)} onDone={onChange} />}
    </section>
  );
}
