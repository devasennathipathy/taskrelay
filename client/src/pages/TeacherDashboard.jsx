import { useCallback, useEffect, useState } from 'react';
import { LayoutDashboard, Bot, Users, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/common/DashboardLayout.jsx';
import AssignTaskModal from '../components/teacher/AssignTaskModal.jsx';
import AiSummaryFeed from '../components/teacher/AiSummaryFeed.jsx';
import NeedsAttentionBanner from '../components/teacher/NeedsAttentionBanner.jsx';
import { authApi, taskApi, chatApi } from '../services/api.js';
import { fmtDate } from '../utils/format.js';

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'summaries', label: 'AI summaries', icon: Bot },
];

export default function TeacherDashboard() {
  const [students, setStudents] = useState([]);
  const [overview, setOverview] = useState([]);
  const [chats, setChats] = useState([]);
  const [showAssign, setShowAssign] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, o, c] = await Promise.all([authApi.students(), taskApi.overview(), chatApi.list()]);
      setStudents(s); setOverview(o); setChats(c);
    } catch (err) { toast.error(err.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const sum = (k) => overview.reduce((n, s) => n + s[k], 0);
  const cards = [['Students', overview.length], ['Completed', sum('completedCount')], ['Pending', sum('pendingCount')], ['Overdue', sum('overdueCount')]];

  return (
    <DashboardLayout navItems={NAV} navRight={<button className="btn-primary" onClick={() => setShowAssign(true)}><Plus className="h-4 w-4" /> Assign tasks</button>}>
      <section id="overview" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="card"><p className="text-sm text-slate-400">{label}</p><p className="text-3xl font-bold">{value}</p></div>
        ))}
      </section>
      <NeedsAttentionBanner overview={overview} />
      <section id="students" className="card overflow-x-auto">
        <h2 className="mb-2 font-semibold">Students</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500"><tr><th className="py-1">Student</th><th>Done</th><th>Pending</th><th>Overdue</th><th>Avg mins</th><th>Next due</th></tr></thead>
          <tbody>
            {overview.map((s) => (
              <tr key={s.parentId} className="border-t border-slate-800">
                <td className="py-2">{s.studentName}</td><td>{s.completedCount}</td><td>{s.pendingCount}</td>
                <td className={s.overdueCount ? 'text-rose-400' : ''}>{s.overdueCount}</td><td>{s.avgMinutes}</td><td>{s.nextDue ? fmtDate(s.nextDue) : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <AiSummaryFeed chats={chats} />
      {showAssign && <AssignTaskModal students={students} onClose={() => setShowAssign(false)} onDone={load} />}
    </DashboardLayout>
  );
}
