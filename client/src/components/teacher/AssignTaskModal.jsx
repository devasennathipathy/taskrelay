import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal.jsx';
import { taskApi } from '../../services/api.js';

const blank = () => ({ title: '', description: '', dueDate: '' });

export default function AssignTaskModal({ students, onClose, onDone }) {
  const [parentId, setParentId] = useState(students[0]?._id || '');
  const [rows, setRows] = useState([blank()]);
  const [busy, setBusy] = useState(false);

  const change = (i, k, v) => setRows(rows.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await taskApi.create(parentId, rows);
      toast.success(`${rows.length} task(s) sent to the parent`);
      onDone();
      onClose();
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Assign tasks" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <select className="input" value={parentId} onChange={(e) => setParentId(e.target.value)} required>
          {students.map((s) => <option key={s._id} value={s._id}>{s.studentName} (parent: {s.name})</option>)}
        </select>
        {rows.map((r, i) => (
          <div key={i} className="space-y-2 rounded-lg border border-slate-800 p-3">
            <div className="flex gap-2">
              <input className="input" required placeholder={`Task ${i + 1} title`} value={r.title} onChange={(e) => change(i, 'title', e.target.value)} />
              {rows.length > 1 && (
                <button type="button" className="btn-danger" onClick={() => setRows(rows.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4" /></button>
              )}
            </div>
            <input className="input" placeholder="Description (optional)" value={r.description} onChange={(e) => change(i, 'description', e.target.value)} />
            <input className="input" type="date" value={r.dueDate} onChange={(e) => change(i, 'dueDate', e.target.value)} />
          </div>
        ))}
        <div className="flex justify-between">
          <button type="button" className="btn-ghost" onClick={() => setRows([...rows, blank()])}><Plus className="h-4 w-4" /> Add another task</button>
          <button className="btn-primary" disabled={busy || !parentId}>Send {rows.length} task(s)</button>
        </div>
      </form>
    </Modal>
  );
}
