const STYLES = {
  pending_parent: ['Awaiting parent', 'bg-amber-500/15 text-amber-300'],
  assigned_student: ['To do', 'bg-sky-500/15 text-sky-300'],
  in_progress: ['In progress', 'bg-indigo-500/15 text-indigo-300'],
  completed: ['Completed', 'bg-emerald-500/15 text-emerald-300'],
  overdue: ['Overdue', 'bg-rose-500/15 text-rose-300'],
  // AI provider badges
  groq: ['Groq', 'bg-orange-500/15 text-orange-300'],
  gemini: ['Gemini', 'bg-blue-500/15 text-blue-300'],
  nvidia: ['NVIDIA', 'bg-green-500/15 text-green-300'],
  fallback: ['Rule-based', 'bg-slate-500/20 text-slate-300'],
};

export default function StatusBadge({ type }) {
  const [label, cls] = STYLES[type] || [type, 'bg-slate-700 text-slate-300'];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{label}</span>;
}
