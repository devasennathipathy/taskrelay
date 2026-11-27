import { useState } from 'react';
import { Bot } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';
import { fmtDateTime } from '../../utils/format.js';

function SummaryCard({ chat }) {
  const [showRaw, setShowRaw] = useState(false);
  const s = chat.aiSummary;
  const rows = [['Progress', s.progress], ['Pending / Due', s.pending], ['Parent note', s.parentNote], ['Action needed', s.actionNeeded]];
  return (
    <div className="card space-y-2">
      <div className="flex items-center justify-between">
        <p className="font-medium">{chat.parentId?.studentName || 'Student'}</p>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <StatusBadge type={chat.aiProviderUsed} /> {fmtDateTime(chat.createdAt)}
        </div>
      </div>
      <dl className="space-y-1 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-2">
            <dt className="w-28 shrink-0 text-slate-500">{k}</dt>
            <dd className={k === 'Action needed' && v !== 'None' ? 'text-amber-300' : ''}>{v}</dd>
          </div>
        ))}
      </dl>
      <button className="text-xs text-indigo-400" onClick={() => setShowRaw(!showRaw)}>{showRaw ? 'Hide' : 'View'} raw message</button>
      {showRaw && <p className="rounded-lg bg-slate-800 p-2 text-sm text-slate-300">{chat.rawMessage}</p>}
    </div>
  );
}

export default function AiSummaryFeed({ chats }) {
  return (
    <section id="summaries" className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Bot className="h-5 w-5 text-indigo-400" /> AI summaries from parents</h2>
      {chats.length ? chats.map((c) => <SummaryCard key={c._id} chat={c} />) : <p className="text-sm text-slate-500">No parent updates yet.</p>}
    </section>
  );
}
