import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import api from '../api';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/auth/reset-password/${token}`, { password });
      setStatus(data.message);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setStatus(err.response?.data?.message || 'Reset failed.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#070711] p-4">
      <form onSubmit={handleReset} className="w-full max-w-md p-8 rounded-3xl bg-white/[0.04] border border-white/10 space-y-4">
        <h2 className="text-2xl font-bold text-amber-400">Set New Password</h2>
        {status && <p className="text-sm text-emerald-300">{status}</p>}
        <div className="relative">
          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="password"
            placeholder="Enter new password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm"
          />
        </div>
        <button className="w-full py-3 rounded-xl bg-amber-400 text-black font-bold text-sm">
          Update Password
        </button>
      </form>
    </div>
  );
}