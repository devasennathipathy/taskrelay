import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ role: 'parent', name: '', email: '', password: '', studentName: '', studentPin: '', teacherEmail: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const isParent = form.role === 'parent';

  const submit = async (e) => {
    e.preventDefault();
    try {
      const user = await register(form);
      navigate(`/${user.role}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-3">
        <h1 className="text-xl font-bold">Create account</h1>
        <select className="input" value={form.role} onChange={set('role')}>
          <option value="parent">Parent</option>
          <option value="teacher">Teacher</option>
        </select>
        <input className="input" required placeholder="Your name" value={form.name} onChange={set('name')} />
        <input className="input" type="email" required placeholder="Email" value={form.email} onChange={set('email')} />
        <input className="input" type="password" required minLength={6} placeholder="Password (min 6)" value={form.password} onChange={set('password')} />
        {isParent && (
          <>
            <input className="input" required placeholder="Student name" value={form.studentName} onChange={set('studentName')} />
            <input className="input" required inputMode="numeric" pattern="\d{4}" maxLength={4} placeholder="Student 4-digit PIN" value={form.studentPin} onChange={set('studentPin')} />
            <input className="input" type="email" required placeholder="Teacher's email" value={form.teacherEmail} onChange={set('teacherEmail')} />
          </>
        )}
        <button className="btn-primary w-full">Register</button>
        <p className="text-center text-sm text-slate-400">Have an account? <Link className="text-indigo-400" to="/login">Login</Link></p>
      </form>
    </div>
  );
}
