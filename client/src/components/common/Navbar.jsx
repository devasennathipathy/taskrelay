import { LogOut, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Navbar({ right }) {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-2 font-semibold">
        <Send className="h-5 w-5 text-indigo-400" /> TaskRelay
      </div>
      <div className="flex items-center gap-3 text-sm">
        {right}
        <span className="hidden text-slate-400 sm:inline">{user?.name} <span className="capitalize">({user?.role})</span></span>
        <button className="btn-ghost" onClick={logout}><LogOut className="h-4 w-4" /> Logout</button>
      </div>
    </header>
  );
}
