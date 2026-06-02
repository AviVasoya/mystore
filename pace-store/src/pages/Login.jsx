import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { toast } from 'react-hot-toast';

export default function Login() {
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const { settings } = useStore();
  const navigate = useNavigate();
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === 'login') { await login(form.email, form.password); toast.success('Welcome back!'); }
      else { await register(form.email, form.password, form.name); toast.success('Account created!'); }
      navigate('/');
    } catch (err) { toast.error(err.message || 'Error'); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 page-enter">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-serif text-3xl tracking-widest block mb-2">{settings.storeName}</Link>
          <p className="text-[var(--muted)] text-sm">{tab === 'login' ? 'Welcome back' : 'Create your account'}</p>
        </div>
        <div className="card p-8">
          <div className="flex rounded-lg overflow-hidden border border-[var(--border)] mb-6">
            {['login','register'].map(t => (
              <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2.5 text-sm font-medium transition-colors ${tab === t ? 'bg-[var(--primary)] text-[var(--bg)]' : 'hover:bg-[var(--surface)]'}`}>
                {t === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'register' && <input required placeholder="Full Name" value={form.name} onChange={set('name')} className="input-base" />}
            <input type="email" required placeholder="Email" value={form.email} onChange={set('email')} className="input-base" />
            <input type="password" required placeholder="Password" value={form.password} onChange={set('password')} className="input-base" minLength={6} />
            <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center py-3">
              {loading ? 'Please wait...' : tab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
