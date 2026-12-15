import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { Crown, Mail, Lock, User, Sparkles, ArrowRight } from 'lucide-react';
import api from '../api';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });

    try {
      if (mode === 'forgot') {
        const { data } = await api.post('/auth/forgot-password', { email: form.email });
        setMsg({ type: 'success', text: data.message });
      } else {
        const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
        const { data } = await api.post(endpoint, form);
        localStorage.setItem('token', data.token);
        onAuthSuccess(data.user);
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Something went wrong.' });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async (credentialResponse) => {
    try {
      const { data } = await api.post('/auth/google', {
        credential: credentialResponse.credential,
      });
      localStorage.setItem('token', data.token);
      onAuthSuccess(data.user);
    } catch {
      setMsg({ type: 'error', text: 'Google Sign-In failed. Check Client ID.' });
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-[#070711]">
      {/* Ambient Glowing Orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-500/20 rounded-full blur-[130px]" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-fuchsia-600/20 rounded-full blur-[130px]" />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 shadow-[0_0_30px_rgba(245,158,11,0.4)] mb-4">
            <Crown className="w-7 h-7 text-black" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            ROYAL CROWN
          </h1>
          <p className="text-slate-400 text-sm mt-1 flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Official King & Queen Voting Portal
          </p>
        </div>

        {/* Mode Switcher */}
        {mode !== 'forgot' && (
          <div className="grid grid-cols-2 p-1 rounded-xl bg-black/40 border border-white/10 mb-6">
            {['login', 'register'].map((tab) => (
              <button
                key={tab}
                onClick={() => { setMode(tab); setMsg({ type: '', text: '' }); }}
                className={`py-2 text-sm font-semibold rounded-lg capitalize transition-all ${
                  mode === tab
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-lg'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>
        )}

        {msg.text && (
          <div className={`mb-4 p-3 rounded-xl text-sm border ${
            msg.type === 'error'
              ? 'bg-red-500/10 border-red-500/30 text-red-300'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          }`}>
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Full Name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-amber-400 focus:outline-none text-sm"
              />
            </div>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="email"
              placeholder="Gmail Address"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-amber-400 focus:outline-none text-sm"
            />
          </div>

          {mode !== 'forgot' && (
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                placeholder="Password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-amber-400 focus:outline-none text-sm"
              />
            </div>
          )}

          {mode === 'login' && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-xs text-amber-400 hover:underline"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-black font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition shadow-[0_0_25px_rgba(245,158,11,0.3)] disabled:opacity-50"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Enter Voting Hall' : mode === 'register' ? 'Join & Vote' : 'Send Reset Link'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {mode === 'forgot' ? (
          <button
            onClick={() => setMode('login')}
            className="w-full mt-4 text-xs text-slate-400 hover:text-white"
          >
            ← Back to Sign In
          </button>
        ) : (
          <>
            <div className="flex items-center gap-3 my-6">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-slate-500 uppercase tracking-wider">or continue with</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="flex justify-center">
              <GoogleLogin onSuccess={handleGoogle} onError={() => setMsg({ type: 'error', text: 'Google Login Failed' })} theme="filled_black" shape="pill" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}