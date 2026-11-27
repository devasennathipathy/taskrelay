import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Inbox, TrendingUp, MessageCircle, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/common/DashboardLayout.jsx';
import IncomingTaskQueue from '../components/parent/IncomingTaskQueue.jsx';
import StudentStatsCard from '../components/parent/StudentStatsCard.jsx';
import ParentChat from '../components/parent/ParentChat.jsx';
import PinLoginModal from '../components/student/PinLoginModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { taskApi, chatApi } from '../services/api.js';

const NAV = [
  { id: 'queue', label: 'Incoming tasks', icon: Inbox },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'chat', label: 'Update teacher', icon: MessageCircle },
];

export default function ParentDashboard() {
  const { user, switchToStudent } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [chats, setChats] = useState([]);
  const [showPin, setShowPin] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, s, c] = await Promise.all([taskApi.list(), taskApi.stats(), chatApi.list()]);
      setTasks(t); setStats(s); setChats(c);
    } catch (err) { toast.error(err.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const enterStudentMode = async (pin) => {
    try { await switchToStudent(pin); navigate('/student'); }
    catch (err) { toast.error(err.message); }
  };

  return (
    <DashboardLayout navItems={NAV} navRight={<button className="btn-ghost" onClick={() => setShowPin(true)}><GraduationCap className="h-4 w-4" /> Switch to Student Mode</button>}>
      <IncomingTaskQueue tasks={tasks.filter((t) => t.status === 'pending_parent')} onChange={load} />
      <StudentStatsCard studentName={user.studentName} stats={stats} tasks={tasks} />
      <ParentChat chats={chats} onSent={load} />
      {showPin && <PinLoginModal onSubmit={enterStudentMode} onClose={() => setShowPin(false)} />}
    </DashboardLayout>
  );
}
