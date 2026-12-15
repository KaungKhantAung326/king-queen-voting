import { useEffect, useState } from 'react';
import { Crown, Sparkles, CheckCircle2, Trophy, LogOut, ShieldCheck, Lock, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api';

const MAJORS = ['CEIT', 'Civil', 'EC', 'EP', 'Mech'];

export default function VotingPage({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('CEIT');
  const [majorVotes, setMajorVotes] = useState([]);
  const [wholeVote, setWholeVote] = useState(null);
  const [settings, setSettings] = useState({
    isMajorVotingOpen: true,
    isWholeVotingOpen: true,
  });

  const [kingInput, setKingInput] = useState('');
  const [queenInput, setQueenInput] = useState('');
  const [wholeKing, setWholeKing] = useState(null);
  const [wholeQueen, setWholeQueen] = useState(null);
  const [toast, setToast] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchStatus = async () => {
    const { data } = await api.get('/votes/status');
    setMajorVotes(data.majorVotes);
    setWholeVote(data.wholeVote);
    setSettings(data.settings);
  };

  useEffect(() => { fetchStatus(); }, []);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: '', text: '' }), 3500);
  };

  // ဂဏန်းအပေါင်း (1 နှင့်အထက်) မည်သည့်နံပါတ်မဆို လက်ခံရန်
  const handleNumberChange = (value, setter) => {
    if (value === '') return setter('');
    if (!/^\d+$/.test(value)) return;
    const num = parseInt(value, 10);
    if (num >= 1) setter(String(num));
  };

  const currentMajorVoted = majorVotes.find((v) => v.major === activeTab);
  const completedCount = majorVotes.length + (wholeVote ? 1 : 0);

  const submitMajorVote = async () => {
    const kNum = parseInt(kingInput, 10);
    const qNum = parseInt(queenInput, 10);

    if (!kNum || !qNum) {
      return showToast('error', 'Please enter both King and Queen contestant numbers.');
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/votes/major', {
        major: activeTab,
        kingNumber: kNum,
        queenNumber: qNum,
      });
      showToast('success', data.message);
      setKingInput('');
      setQueenInput('');
      fetchStatus();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Vote failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const submitWholeVote = async () => {
    if (!wholeKing || !wholeQueen) {
      return showToast('error', 'Please select both Whole King and Whole Queen.');
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/votes/whole', {
        wholeKingMajor: wholeKing,
        wholeQueenMajor: wholeQueen,
      });
      showToast('success', data.message);
      fetchStatus();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Vote failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const isBallotReady = Boolean(kingInput && queenInput);

  return (
    <div className="min-h-screen bg-[#070711] text-white relative overflow-x-hidden pb-20">
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-rose-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Navbar */}
      <nav className="sticky top-0 z-30 backdrop-blur-xl bg-[#070711]/80 border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center shadow-lg">
              <Crown className="w-5 h-5 text-black" />
            </div>
            <span className="font-extrabold tracking-wide bg-gradient-to-r from-amber-200 to-yellow-500 bg-clip-text text-transparent">
              ROYAL CROWN
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="px-3.5 py-1.5 rounded-lg bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-semibold flex items-center gap-1.5 hover:bg-amber-400/20"
              >
                <ShieldCheck className="w-4 h-4" /> Admin Panel
              </Link>
            )}
            <button
              onClick={onLogout}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 pt-8 relative z-10">
        {/* Progress Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-400 font-semibold mb-1">
              Welcome, {user.name}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold">Cast Your Royal Ballots</h1>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center gap-3">
            <span className="text-xs text-slate-400">Ballots Completed</span>
            <span className="text-lg font-extrabold text-amber-400">{completedCount} / 6</span>
          </div>
        </div>

        {/* Toast Notification */}
        {toast.text && (
          <div className={`mb-6 p-4 rounded-2xl border text-sm font-medium ${
            toast.type === 'error'
              ? 'bg-red-500/10 border-red-500/30 text-red-300'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          }`}>
            {toast.text}
          </div>
        )}

        {/* 6 Category Tabs */}
        <div className="flex flex-wrap gap-2.5 mb-8">
          {MAJORS.map((m) => {
            const isVoted = majorVotes.some((v) => v.major === m);
            return (
              <button
                key={m}
                onClick={() => { setActiveTab(m); setKingInput(''); setQueenInput(''); }}
                className={`px-5 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2 transition-all border ${
                  activeTab === m
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black border-transparent shadow-[0_0_25px_rgba(245,158,11,0.35)]'
                    : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                {m}
                {isVoted && <CheckCircle2 className={`w-4 h-4 ${activeTab === m ? 'text-black' : 'text-emerald-400'}`} />}
              </button>
            );
          })}

          <button
            onClick={() => setActiveTab('WHOLE')}
            className={`px-5 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2 transition-all border ${
              activeTab === 'WHOLE'
                ? 'bg-gradient-to-r from-fuchsia-500 via-rose-500 to-amber-500 text-white border-transparent shadow-[0_0_25px_rgba(236,72,153,0.4)]'
                : 'bg-fuchsia-500/10 border-fuchsia-400/30 text-fuchsia-300 hover:bg-fuchsia-500/20'
            }`}
          >
            <Trophy className="w-4 h-4" /> The Whole King & Queen
            {wholeVote && <CheckCircle2 className="w-4 h-4 text-emerald-300" />}
          </button>
        </div>

        {/* VOTING VIEW */}
        {activeTab !== 'WHOLE' ? (
          <div className="rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/10 p-6 sm:p-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">{activeTab}</h2>
                <p className="text-sm text-slate-400">
                  Enter the contestant tag number for King and Queen.
                </p>
              </div>
              {!settings.isMajorVotingOpen && (
                <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> Voting Closed
                </span>
              )}
            </div>

            {currentMajorVoted ? (
              /* Sealed Ticket View */
              <div className="max-w-lg mx-auto rounded-3xl bg-gradient-to-br from-emerald-950/40 via-[#0d0e1f] to-amber-950/30 border border-emerald-500/30 p-8 text-center space-y-5 shadow-2xl">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-emerald-400 font-bold">Official Ballot Sealed</p>
                  <h3 className="text-2xl font-extrabold mt-1">{activeTab}</h3>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/25">
                    <p className="text-xs text-amber-300 uppercase tracking-wider">King</p>
                    <p className="text-3xl font-black text-amber-400 mt-1">#{currentMajorVoted.kingNumber}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/25">
                    <p className="text-xs text-rose-300 uppercase tracking-wider">Queen</p>
                    <p className="text-3xl font-black text-rose-400 mt-1">#{currentMajorVoted.queenNumber}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Direct Number Input Boxes */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* King Input Card */}
                  <div className="p-6 rounded-3xl bg-gradient-to-b from-amber-500/[0.09] to-black/20 border border-amber-400/25 hover:border-amber-400/50 transition">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-amber-300 flex items-center gap-2">
                        <Crown className="w-5 h-5" /> {activeTab} King
                      </h3>
                    </div>

                    <div className="relative flex items-center">
                      <span className="absolute left-5 text-3xl font-black text-amber-400/70 select-none">#</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="00"
                        maxLength={4}
                        disabled={!settings.isMajorVotingOpen}
                        value={kingInput}
                        onChange={(e) => handleNumberChange(e.target.value, setKingInput)}
                        className="w-full pl-14 pr-6 py-5 rounded-2xl bg-black/40 border border-amber-400/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 focus:outline-none text-4xl font-black tracking-wider text-amber-300 placeholder:text-white/15 transition"
                      />
                    </div>
                  </div>

                  {/* Queen Input Card */}
                  <div className="p-6 rounded-3xl bg-gradient-to-b from-rose-500/[0.09] to-black/20 border border-rose-400/25 hover:border-rose-400/50 transition">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-rose-300 flex items-center gap-2">
                        <Sparkles className="w-5 h-5" /> {activeTab} Queen
                      </h3>
                    </div>

                    <div className="relative flex items-center">
                      <span className="absolute left-5 text-3xl font-black text-rose-400/70 select-none">#</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="00"
                        maxLength={4}
                        disabled={!settings.isMajorVotingOpen}
                        value={queenInput}
                        onChange={(e) => handleNumberChange(e.target.value, setQueenInput)}
                        className="w-full pl-14 pr-6 py-5 rounded-2xl bg-black/40 border border-rose-400/30 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20 focus:outline-none text-4xl font-black tracking-wider text-rose-300 placeholder:text-white/15 transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Ballot Ticket Bar */}
                <div className={`relative rounded-3xl p-6 border transition-all duration-300 ${
                  isBallotReady
                    ? 'bg-gradient-to-r from-amber-500/15 via-[#121226] to-rose-500/15 border-amber-400/40 shadow-[0_0_40px_rgba(245,158,11,0.15)]'
                    : 'bg-white/[0.02] border-dashed border-white/15'
                }`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        isBallotReady ? 'bg-amber-400 text-black' : 'bg-white/5 text-slate-500'
                      }`}>
                        <Ticket className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400 font-bold">
                          {activeTab}
                        </p>
                        <div className="flex items-center gap-4 mt-1 text-lg sm:text-xl font-extrabold">
                          <span className={kingInput ? 'text-amber-400' : 'text-slate-600'}>
                            KING {kingInput ? `#${kingInput}` : '--'}
                          </span>
                          <span className="text-slate-600">•</span>
                          <span className={queenInput ? 'text-rose-400' : 'text-slate-600'}>
                            QUEEN {queenInput ? `#${queenInput}` : '--'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      disabled={!settings.isMajorVotingOpen || !isBallotReady || submitting}
                      onClick={submitMajorVote}
                      className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-black font-extrabold text-sm hover:opacity-95 transition shadow-[0_0_30px_rgba(245,158,11,0.35)] disabled:opacity-35 disabled:shadow-none cursor-pointer disabled:cursor-not-allowed"
                    >
                      {submitting ? 'Sealing Ballot...' : `Confirm & Seal ${activeTab} Vote`}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* THE WHOLE KING & QUEEN VIEW */
          <div className="rounded-3xl bg-gradient-to-br from-fuchsia-950/30 via-white/[0.03] to-amber-950/30 backdrop-blur-xl border border-amber-400/20 p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-extrabold bg-gradient-to-r from-amber-300 via-rose-300 to-fuchsia-400 bg-clip-text text-transparent">
                  The Whole King & Queen Grand Finale
                </h2>
                <p className="text-sm text-slate-400">Choose your winner for The Whole King (Boy) and The Whole Queen (Girl).</p>
              </div>
              {!settings.isWholeVotingOpen && (
                <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> Voting Closed
                </span>
              )}
            </div>

            {wholeVote ? (
              <div className="py-12 text-center space-y-3">
                <Trophy className="w-14 h-14 text-amber-400 mx-auto" />
                <h3 className="text-xl font-bold">Grand Finale Ballot Sealed!</h3>
                <p className="text-slate-300 text-sm">
                  Whole King: <span className="text-amber-400 font-bold">{wholeVote.wholeKingMajor}</span> • Whole Queen:{' '}
                  <span className="text-rose-400 font-bold">{wholeVote.wholeQueenMajor}</span>
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-8">
                {/* Whole King */}
                <div className="p-6 rounded-2xl bg-black/30 border border-amber-400/20">
                  <h3 className="text-lg font-bold text-amber-300 mb-4">👑 The Whole King (Boy)</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {MAJORS.map((m) => (
                      <button
                        key={m}
                        onClick={() => setWholeKing(m)}
                        className={`py-3.5 px-5 rounded-xl font-bold text-left flex items-center justify-between border transition-all ${
                          wholeKing === m
                            ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black border-transparent shadow-lg'
                            : 'bg-white/5 border-white/10 hover:border-amber-400/40'
                        }`}
                      >
                        <span>{m}</span>
                        {wholeKing === m && <CheckCircle2 className="w-5 h-5" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Whole Queen */}
                <div className="p-6 rounded-2xl bg-black/30 border border-rose-400/20">
                  <h3 className="text-lg font-bold text-rose-300 mb-4">✨ The Whole Queen (Girl)</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {MAJORS.map((m) => (
                      <button
                        key={m}
                        onClick={() => setWholeQueen(m)}
                        className={`py-3.5 px-5 rounded-xl font-bold text-left flex items-center justify-between border transition-all ${
                          wholeQueen === m
                            ? 'bg-gradient-to-r from-rose-400 to-fuchsia-500 text-white border-transparent shadow-lg'
                            : 'bg-white/5 border-white/10 hover:border-rose-400/40'
                        }`}
                      >
                        <span>{m}</span>
                        {wholeQueen === m && <CheckCircle2 className="w-5 h-5" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2 flex justify-end">
                  <button
                    disabled={!settings.isWholeVotingOpen || !wholeKing || !wholeQueen || submitting}
                    onClick={submitWholeVote}
                    className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-rose-500 to-amber-500 text-white font-extrabold text-sm shadow-xl disabled:opacity-40"
                  >
                    {submitting ? 'Sealing Ballot...' : 'Seal Grand Finale Vote'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}