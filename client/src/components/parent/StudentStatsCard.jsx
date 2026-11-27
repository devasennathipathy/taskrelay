import { CheckCircle2 } from 'lucide-react';
import { fmtDateTime } from '../../utils/format.js';

// Progress panel: headline stats plus every completed task with duration and notes.
export default function StudentStatsCard({ studentName, stats, tasks }) {
  const done = tasks.filter((t) => t.status === 'completed');
  const items = [['Completed', stats?.completedCount ?? 0], ['Pending', stats?.pendingCount ?? 0], ['Overdue', stats?.overdueCount ?? 0], ['Avg mins', stats?.avgMinutes ?? 0]];
  return (
    <section id="progress" className="card space-y-3">
      <h2 className="font-semibold">{studentName}'s progress</h2>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {items.map(([k, v]) => (
          <div key={k} className="rounded-lg bg-slate-800/60 p-3"><p className="text-xs text-slate-400">{k}</p><p className="text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <ul className="space-y-2 text-sm">
        {done.map((t) => (
          <li key={t._id} className="flex gap-2 rounded-lg border border-slate-800 p-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <p>{t.title} <span className="text-slate-400">- {t.durationMinutes} min</span></p>
              {t.studentNotes && <p className="text-slate-400">Note: {t.studentNotes}</p>}
              <p className="text-xs text-slate-500">Finished {fmtDateTime(t.completedAt)}</p>
            </div>
          </li>
        ))}
        {!done.length && <li className="text-slate-500">No completed tasks yet.</li>}
      </ul>
    </section>
  );
}
