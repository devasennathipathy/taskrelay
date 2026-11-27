import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, studentLogin } = useAuth();
  const navigate = useNavigate();
  const [studentMode, setStudentMode] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', pin: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = studentMode
        ? await studentLogin({ email: form.email, pin: form.pin })
        : await login({ email: form.email, password: form.password });
      navigate(`/${user.role}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <div>
          <h1 className="text-2xl font-bold">TaskRelay</h1>
          <p className="text-sm text-slate-400">Teacher - Parent - Student progress portal</p>
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-800 p-1 text-sm">
          {[['Teacher / Parent', false], ['Student PIN', true]].map(([label, val]) => (
            <button type="button" key={label} onClick={() => setStudentMode(val)}
              className={`rounded-md py-1.5 ${studentMode === val ? 'bg-indigo-600 text-white' : 'text-slate-300'}`}>
              {label}
            </button>
          ))}
        </div>
        <input className="input" type="email" required placeholder={studentMode ? 'Parent email' : 'Email'} value={form.email} onChange={set('email')} />
        {studentMode ? (
          <input className="input tracking-[0.5em]" inputMode="numeric" maxLength={4} required placeholder="4-digit PIN" value={form.pin} onChange={set('pin')} />
        ) : (
          <input className="input" type="password" required placeholder="Password" value={form.password} onChange={set('password')} />
        )}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in...' : studentMode ? 'Open student board' : 'Login'}</button>
        <p className="text-center text-sm text-slate-400">New here? <Link className="text-indigo-400" to="/register">Create account</Link></p>
      </form>
    </div>
  );
}
