export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'No due date';

export const fmtDateTime = (d) =>
  new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const isOverdue = (task) => task.status !== 'completed' && task.dueDate && new Date(task.dueDate) < new Date();

// 75 seconds -> "01:15"
export const fmtClock = (secs) => {
  const m = Math.floor(secs / 60), s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

// Consecutive days (ending today or yesterday) with at least one completed task.
export function calcStreak(tasks) {
  const days = new Set(tasks.filter((t) => t.completedAt).map((t) => new Date(t.completedAt).toDateString()));
  let streak = 0;
  const d = new Date();
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
}
