import { useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../common/StatusBadge.jsx';
import { chatApi } from '../../services/api.js';
import { fmtDateTime } from '../../utils/format.js';

export default function ParentChat({ chats, onSent }) {
  const [message, setMessage] = useState('');
  const [simulate, setSimulate] = useState('none');
  const [busy, setBusy] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setBusy(true);
    try {
      const chat = await chatApi.send(message, simulate);
      toast.success(`Summary sent to teacher via ${chat.aiProviderUsed}`);
      setMessage('');
      onSent();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  return (
    <section id="chat" className="card space-y-3">
      <h2 className="flex items-center gap-2 font-semibold"><MessageCircle className="h-5 w-5 text-emerald-400" /> Update the teacher</h2>
      <div className="max-h-72 space-y-2 overflow-y-auto rounded-lg bg-slate-950 p-3">
        {[...chats].reverse().map((c) => (
          <div key={c._id} className="ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-emerald-900/50 p-2 text-sm">
            <p>{c.rawMessage}</p>
            <p className="mt-1 flex items-center justify-end gap-2 text-xs text-slate-400">{fmtDateTime(c.createdAt)} <StatusBadge type={c.aiProviderUsed} /></p>
          </div>
        ))}
        {!chats.length && <p className="text-sm text-slate-500">Type in English, Tamil or Tanglish. The AI turns it into a short summary for the teacher.</p>}
      </div>
      <form onSubmit={send} className="space-y-2">
        <div className="flex gap-2">
          <input className="input" placeholder="e.g. Rahul 2 task mudichitan, baaki naalaikku..." value={message} onChange={(e) => setMessage(e.target.value)} />
          <button className="btn-primary" disabled={busy}><Send className="h-4 w-4" /></button>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-400">
          Test AI Failover:
          <select className="rounded bg-slate-800 px-2 py-1" value={simulate} onChange={(e) => setSimulate(e.target.value)}>
            <option value="none">Off (normal)</option>
            <option value="groq">Groq fails</option>
            <option value="groq_and_gemini">Groq + Gemini fail</option>
          </select>
        </label>
      </form>
    </section>
  );
}
