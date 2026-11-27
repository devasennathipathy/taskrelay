import { AlertTriangle } from 'lucide-react';

export default function NeedsAttentionBanner({ overview }) {
  const late = overview.filter((s) => s.overdueCount > 0);
  if (!late.length) return null;
  return (
    <div className="flex gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4">
      <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400" />
      <div className="text-sm">
        <p className="font-semibold text-rose-300">Needs attention</p>
        <p className="text-rose-200/80">
          {late.map((s) => `${s.studentName} (${s.overdueCount} overdue)`).join(', ')}
        </p>
      </div>
    </div>
  );
}
