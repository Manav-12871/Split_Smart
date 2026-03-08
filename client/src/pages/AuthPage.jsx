import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as apiLogin, register as apiRegister } from '../api/auth';

export default function AuthPage() {
    const [tab, setTab] = useState('login'); // 'login' | 'register'
    const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', upi_id: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const set = (key) => (e) => {
        setForm((f) => ({ ...f, [key]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (tab === 'register') {
            if (!form.name.trim()) return setError('Name is required.');
            if (form.password !== form.confirm) return setError('Passwords do not match.');
            if (form.password.length < 6) return setError('Password must be at least 6 characters.');
            if (form.upi_id && !form.upi_id.includes('@')) return setError('Please enter a valid UPI ID (e.g. name@okicici).');
        }

        setLoading(true);
        try {
            let res;
            if (tab === 'login') {
                res = await apiLogin(form.email, form.password);
            } else {
                res = await apiRegister(form.name, form.email, form.password, form.upi_id);
            }

            // Safe extraction of token and user
            const responseData = res.data?.data || res.data;
            if (responseData && responseData.token && responseData.user) {
                login(responseData.user, responseData.token);
                navigate('/dashboard');
            } else {
                throw new Error('Invalid response from server');
            }
        } catch (err) {
            console.error('Auth Error:', err);
            const message = err.response?.data?.error || err.message || 'Something went wrong. Please try again.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left panel — branding */}
            <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #0a0a0f 60%, #0f0a1a 100%)' }}>
                {/* Glow orb */}
                <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full opacity-20 blur-3xl"
                    style={{ background: 'radial-gradient(circle, #6366f1, #7c3aed)' }} />
                <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full opacity-10 blur-3xl"
                    style={{ background: 'radial-gradient(circle, #7c3aed, #4f46e5)' }} />

                {/* Logo */}
                <div className="relative z-10 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center shadow-brand">
                        <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                        </svg>
                    </div>
                    <span className="text-xl font-extrabold text-white tracking-tight">
                        Split<span className="text-brand-400">Smart</span>
                    </span>
                </div>

                {/* Tagline */}
                <div className="relative z-10">
                    <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
                        Split expenses<br />
                        <span className="text-brand-400">smarter</span>, not harder.
                    </h1>
                    <p className="text-slate-400 text-base leading-relaxed max-w-sm">
                        Track shared costs, settle debts, and keep friendships intact — all in one place.
                    </p>

                    {/* Feature pills */}
                    <div className="flex flex-wrap gap-2 mt-8">
                        {['Equal splits', 'Custom splits', 'Balance tracking', 'Group management'].map((f) => (
                            <span key={f} className="badge bg-white/[0.08] text-slate-300 px-3 py-1.5 rounded-full text-xs font-medium">
                                ✓ {f}
                            </span>
                        ))}
                    </div>
                </div>

                <p className="text-xs text-slate-700 relative z-10">© 2025 SplitSmart</p>
            </div>

            {/* Right panel — form */}
            <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
                <div className="w-full max-w-md animate-slide-up">

                    {/* Mobile logo */}
                    <div className="flex lg:hidden items-center gap-2 mb-8">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                            </svg>
                        </div>
                        <span className="font-extrabold text-white">Split<span className="text-brand-400">Smart</span></span>
                    </div>

                    {/* Heading */}
                    <h2 className="text-2xl font-bold text-white mb-1">
                        {tab === 'login' ? 'Welcome back' : 'Create your account'}
                    </h2>
                    <p className="text-sm text-slate-500 mb-8">
                        {tab === 'login'
                            ? "Sign in to continue to your groups."
                            : "Start splitting expenses in seconds."}
                    </p>

                    {/* Tab switcher */}
                    <div className="flex p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] mb-6">
                        {['login', 'register'].map((t) => (
                            <button
                                key={t}
                                onClick={() => { setTab(t); setError(''); setForm({ name: '', email: '', password: '', confirm: '' }); }}
                                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${tab === t
                                    ? 'bg-brand-600 text-white shadow-brand'
                                    : 'text-slate-400 hover:text-slate-200'
                                    }`}
                            >
                                {t === 'login' ? 'Sign In' : 'Register'}
                            </button>
                        ))}
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {tab === 'register' && (
                            <div>
                                <label className="form-label">Full Name</label>
                                <input
                                    id="auth-name"
                                    type="text"
                                    autoComplete="name"
                                    placeholder="John Doe"
                                    className="form-input"
                                    value={form.name}
                                    onChange={set('name')}
                                    required
                                />
                            </div>
                        )}

                        <div>
                            <label className="form-label">Email</label>
                            <input
                                id="auth-email"
                                type="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                className="form-input"
                                value={form.email}
                                onChange={set('email')}
                                required
                            />
                        </div>

                        {tab === 'register' && (
                            <div>
                                <label className="form-label">UPI ID <span className="text-slate-500 font-normal">(Optional)</span></label>
                                <input
                                    id="auth-upi-id"
                                    type="text"
                                    placeholder="e.g. yourname@okicici"
                                    className="form-input"
                                    value={form.upi_id}
                                    onChange={set('upi_id')}
                                />
                            </div>
                        )}

                        <div>
                            <label className="form-label">Password</label>
                            <input
                                id="auth-password"
                                type="password"
                                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                                placeholder="••••••••"
                                className="form-input"
                                value={form.password}
                                onChange={set('password')}
                                required
                            />
                        </div>

                        {tab === 'register' && (
                            <div>
                                <label className="form-label">Confirm Password</label>
                                <input
                                    id="auth-confirm"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="••••••••"
                                    className="form-input"
                                    value={form.confirm}
                                    onChange={set('confirm')}
                                    required
                                />
                            </div>
                        )}

                        {/* Error */}
                        {error && (
                            <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-danger-400 text-sm animate-slide-up">
                                <svg className="w-4 h-4 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                                </svg>
                                {error}
                            </div>
                        )}

                        <button
                            id="auth-submit"
                            type="submit"
                            className="btn-primary w-full py-3 mt-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                            ) : (
                                tab === 'login' ? 'Sign In' : 'Create Account'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
