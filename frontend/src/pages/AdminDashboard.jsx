import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Crown, Users, RefreshCw, ArrowLeft, Trophy,
  Power, Trash2, AlertTriangle, Shield, UserPlus, X,
} from 'lucide-react';
import api from '../api';

const MAJORS = ['CEIT', 'Civil', 'EC', 'EP', 'Mech'];

export default function AdminDashboard({ user }) {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('WHOLE');

  // Reset Modal States
  const [showResetModal, setShowResetModal] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [resetting, setResetting] = useState(false);

  // Manage Admins Modal States
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [admins, setAdmins] = useState([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminMsg, setAdminMsg] = useState({ type: '', text: '' });
  const [adminLoading, setAdminLoading] = useState(false);

  const currentUserId = user?.id || user?._id;

  const fetchResults = async () => {
    const res = await api.get('/admin/results');
    setData(res.data);
  };

  const fetchAdmins = async () => {
    try {
      const res = await api.get('/admin/admins');
      setAdmins(res.data.admins);
    } catch {
      setAdminMsg({ type: 'error', text: 'Could not load admin list.' });
    }
  };

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 10000);
    return () => clearInterval(interval);
  }, []);

  const openAdminModal = () => {
    setAdminMsg({ type: '', text: '' });
    setNewAdminEmail('');
    setShowAdminModal(true);
    fetchAdmins();
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    setAdminLoading(true);
    setAdminMsg({ type: '', text: '' });
    try {
      const res = await api.post('/admin/admins', { email: newAdminEmail });
      setAdminMsg({ type: 'success', text: res.data.message });
      setNewAdminEmail('');
      fetchAdmins();
    } catch (err) {
      setAdminMsg({ type: 'error', text: err.response?.data?.message || 'Failed to add admin.' });
    } finally {
      setAdminLoading(false);
    }
  };

  const handleRemoveAdmin = async (id) => {
    setAdminMsg({ type: '', text: '' });
    try {
      const res = await api.delete(`/admin/admins/${id}`);
      setAdminMsg({ type: 'success', text: res.data.message });
      fetchAdmins();
    } catch (err) {
      setAdminMsg({ type: 'error', text: err.response?.data?.message || 'Failed to remove admin.' });
    }
  };

  const toggleSetting = async (key) => {
    const updated = { [key]: !data.settings[key] };
    const res = await api.patch('/admin/settings', updated);
    setData((prev) => ({ ...prev, settings: res.data.settings }));
  };

  const handleResetVotes = async () => {
    if (confirmText !== 'RESET') return;
    setResetting(true);
    try {
      await api.delete('/admin/reset-votes');
      setShowResetModal(false);
      setConfirmText('');
      fetchResults();
    } catch {
      alert('Failed to reset votes.');
    } finally {
      setResetting(false);
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-[#070711] text-white flex items-center justify-center">
        Loading Dashboard...
      </div>
    );
  }

  const renderBars = (items, colorClass, labelPrefix = '') => {
    const maxVotes = Math.max(...items.map((i) => i.votes), 1);
    if (items.length === 0) return <p className="text-sm text-slate-500 py-6">No votes recorded yet.</p>;

    return (
      <div className="space-y-4">
        {items.map((item, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="flex justify-between text-sm font-semibold">
              <span className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded-md bg-white/10 text-slate-300">#{idx + 1}</span>
                {labelPrefix}{item.label}
              </span>
              <span className="text-amber-300">{item.votes} votes</span>
            </div>
            <div className="h-3 rounded-full bg-white/5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                style={{ width: `${(item.votes / maxVotes) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  const kingList = tab === 'WHOLE'
    ? data.wholeKings.map((x) => ({ label: x._id, votes: x.votes }))
    : data.majorKings
        .filter((x) => x._id.major === tab)
        .map((x) => ({ label: `Contestant #${x._id.number}`, votes: x.votes }));

  const queenList = tab === 'WHOLE'
    ? data.wholeQueens.map((x) => ({ label: x._id, votes: x.votes }))
    : data.majorQueens
        .filter((x) => x._id.major === tab)
        .map((x) => ({ label: `Contestant #${x._id.number}`, votes: x.votes }));

  return (
    <div className="min-h-screen bg-[#070711] text-white p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-400">Admin Live Telemetry</h1>
              <p className="text-xs text-slate-400">Auto-refreshes every 10 seconds</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={fetchResults}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm flex items-center gap-2 hover:bg-white/10"
            >
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <button
              onClick={openAdminModal}
              className="px-4 py-2 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-300 text-sm font-semibold flex items-center gap-2 hover:bg-amber-400/20 transition"
            >
              <Shield className="w-4 h-4" /> Manage Admins
            </button>
            <button
              onClick={() => setShowResetModal(true)}
              className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-semibold flex items-center gap-2 hover:bg-red-500/20 transition"
            >
              <Trash2 className="w-4 h-4" /> Reset Voting
            </button>
          </div>
        </div>

        {/* Stat & Controls */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center gap-4">
            <Users className="w-10 h-10 text-amber-400 p-2 rounded-xl bg-amber-400/10" />
            <div>
              <p className="text-xs text-slate-400">Registered Voters</p>
              <p className="text-2xl font-extrabold">{data.totalUsers}</p>
            </div>
          </div>

          <button
            onClick={() => toggleSetting('isMajorVotingOpen')}
            className={`p-5 rounded-2xl border flex items-center justify-between transition ${
              data.settings.isMajorVotingOpen
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-red-500/10 border-red-500/30'
            }`}
          >
            <div className="text-left">
              <p className="text-xs text-slate-300">King & Queen Voting</p>
              <p className="text-lg font-bold">{data.settings.isMajorVotingOpen ? 'OPEN' : 'CLOSED'}</p>
            </div>
            <Power className="w-6 h-6" />
          </button>

          <button
            onClick={() => toggleSetting('isWholeVotingOpen')}
            className={`p-5 rounded-2xl border flex items-center justify-between transition ${
              data.settings.isWholeVotingOpen
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-red-500/10 border-red-500/30'
            }`}
          >
            <div className="text-left">
              <p className="text-xs text-slate-300">The Whole Voting</p>
              <p className="text-lg font-bold">{data.settings.isWholeVotingOpen ? 'OPEN' : 'CLOSED'}</p>
            </div>
            <Power className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('WHOLE')}
            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 ${
              tab === 'WHOLE' ? 'bg-fuchsia-500 text-white' : 'bg-white/5 text-slate-400'
            }`}
          >
            <Trophy className="w-4 h-4" /> The Whole
          </button>
          {MAJORS.map((m) => (
            <button
              key={m}
              onClick={() => setTab(m)}
              className={`px-4 py-2 rounded-xl text-sm font-bold ${
                tab === m ? 'bg-amber-400 text-black' : 'bg-white/5 text-slate-400'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Leaderboards */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-white/[0.03] border border-amber-400/20">
            <h2 className="text-xl font-bold text-amber-300 mb-6 flex items-center gap-2">
              <Crown className="w-5 h-5" /> {tab === 'WHOLE' ? 'The Whole King' : `${tab} King`} Standings
            </h2>
            {renderBars(kingList, 'bg-gradient-to-r from-amber-400 to-yellow-500')}
          </div>

          <div className="p-6 rounded-3xl bg-white/[0.03] border border-rose-400/20">
            <h2 className="text-xl font-bold text-rose-300 mb-6 flex items-center gap-2">
              <Crown className="w-5 h-5" /> {tab === 'WHOLE' ? 'The Whole Queen' : `${tab} Queen`} Standings
            </h2>
            {renderBars(queenList, 'bg-gradient-to-r from-rose-400 to-fuchsia-500')}
          </div>
        </div>
      </div>

      {/* Manage Admins Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#0f1021] border border-amber-400/30 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-amber-400">
                <Shield className="w-6 h-6" />
                <h3 className="text-xl font-bold">Manage Admins</h3>
              </div>
              <button
                onClick={() => setShowAdminModal(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {adminMsg.text && (
              <div className={`p-3 rounded-xl text-xs font-medium border ${
                adminMsg.type === 'error'
                  ? 'bg-red-500/10 border-red-500/30 text-red-300'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              }`}>
                {adminMsg.text}
              </div>
            )}

            {/* Add Admin Form */}
            <form onSubmit={handleAddAdmin} className="flex gap-2">
              <input
                type="email"
                required
                placeholder="Enter registered Gmail..."
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-amber-400 focus:outline-none text-sm"
              />
              <button
                disabled={adminLoading}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                <UserPlus className="w-4 h-4" /> Add
              </button>
            </form>

            {/* Current Admins List */}
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                Current Admins ({admins.length})
              </p>
              {admins.map((a) => {
                const isMe = a._id === currentUserId;
                return (
                  <div
                    key={a._id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/10"
                  >
                    <div>
                      <p className="text-sm font-bold flex items-center gap-2">
                        {a.name}
                        {isMe && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400">{a.email}</p>
                    </div>

                    {!isMe && (
                      <button
                        onClick={() => handleRemoveAdmin(a._id)}
                        className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#0f1021] border border-red-500/30 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <div className="p-2.5 rounded-xl bg-red-500/10">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Start a New Voting Event?</h3>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              This will permanently clear <span className="text-white font-semibold">all King & Queen votes and The Whole votes</span> so everyone can vote again. Registered user accounts will remain safe.
            </p>

            <div>
              <label className="block text-xs text-slate-400 mb-2">
                Type <span className="text-red-400 font-bold">RESET</span> to confirm:
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="RESET"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none text-sm font-mono tracking-widest"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => { setShowResetModal(false); setConfirmText(''); }}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                disabled={confirmText !== 'RESET' || resetting}
                onClick={handleResetVotes}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold disabled:opacity-40 transition"
              >
                {resetting ? 'Resetting...' : 'Clear All Votes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}