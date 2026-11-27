import { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal.jsx';
import { taskApi } from '../../services/api.js';

export default function SplitTaskModal({ task, onClose, onDone }) {
  const [text, setText] = useState('');
  const titles = text.split('\n').map((t) => t.trim()).filter(Boolean);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await taskApi.split(task._id, titles);
      toast.success(`Split into ${titles.length} smaller tasks`);
      onDone();
      onClose();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <Modal title={`Split: ${task.title}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-sm text-slate-400">One sub-task per line. They stay in your queue until you release them.</p>
        <textarea className="input h-32" placeholder={'Questions 1-3\nQuestions 4-6\nQuestions 7-10'} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary w-full" disabled={titles.length < 2}>Split into {titles.length} tasks</button>
      </form>
    </Modal>
  );
}
