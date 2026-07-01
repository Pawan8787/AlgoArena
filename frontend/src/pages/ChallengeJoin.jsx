import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiUrl } from '../lib/api.js';

export default function ChallengeJoin() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code || code.trim().length === 0) { setError('Please enter a challenge code'); return; }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }

      const response = await fetch(apiUrl('/api/challenges/join'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ code })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to join challenge');

      navigate(`/challenge/${data.challenge.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join challenge');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e0e10] text-[#f9f5f8] flex flex-col">
      {/* TopNavBar */}
      <nav className="bg-[#0e0e10]/80 backdrop-blur-xl border-b border-white/5 shadow-[0_20px_40px_rgba(0,0,0,0.4)] flex justify-between items-center w-full px-6 py-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 font-headline">AlgoArena</Link>
          <div className="hidden md:flex gap-6 font-headline text-sm font-semibold tracking-tight">
            <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors">Dashboard</Link>
            <span className="text-white border-b-2 border-blue-500 pb-1">Battles</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="text-[#85adff] text-sm font-semibold hover:underline flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">arrow_back</span> Dashboard
          </Link>
        </div>
      </nav>

      <main className="flex-grow flex items-center justify-center relative overflow-hidden px-4">
        {/* Background Glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#85adff]/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#c180ff]/10 rounded-full blur-[120px]"></div>
        </div>

        <div className="w-full max-w-xl relative z-10">
          {/* Header */}
          <div className="text-center mb-12 space-y-4">
            <h1 className="text-5xl md:text-6xl font-black font-headline tracking-tighter">
              READY TO <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#85adff] to-[#c180ff]">ENTER?</span>
            </h1>
            <p className="text-[#adaaad] text-lg font-medium max-w-md mx-auto">
              The arena is active. Input your private room code to join the live execution challenge.
            </p>
          </div>

          {/* Join Card */}
          <div className="glass-panel ghost-border p-8 rounded-2xl shadow-2xl space-y-8">
            {error && (
              <div className="bg-[#9f0519]/20 border border-[#ff716c]/30 text-[#ff716c] px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-[#adaaad] ml-1">Room Protocol Code</label>
                <div className="relative group">
                  <input
                    type="text" value={code} onChange={handleChange}
                    placeholder="ABC123" maxLength={6} required
                    className="w-full bg-black border-0 focus:ring-2 focus:ring-[#85adff] rounded-xl px-6 py-5 text-3xl font-headline font-extrabold tracking-[0.5em] text-center text-[#85adff] placeholder:text-[#48474a] focus:placeholder:opacity-0 transition-all uppercase"
                  />
                  <div className="absolute inset-x-0 -bottom-1 h-[2px] bg-gradient-to-r from-transparent via-[#85adff]/50 to-transparent scale-x-0 group-focus-within:scale-x-100 transition-transform duration-500"></div>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full py-5 rounded-xl bg-gradient-to-r from-[#85adff] to-[#c180ff] text-[#002c66] font-headline font-extrabold text-xl tracking-tight flex items-center justify-center gap-3 group transition-all duration-300 hover:scale-[1.02] active:scale-95 glow-secondary disabled:opacity-50">
                <span>{loading ? 'Joining...' : 'Join Arena'}</span>
                {!loading && <span className="material-symbols-outlined font-bold group-hover:translate-x-1 transition-transform">bolt</span>}
              </button>
            </form>

            <div className="flex items-center justify-between pt-4 border-t border-[#48474a]/20">
              <Link to="/dashboard" className="text-[#adaaad] hover:text-white transition-colors flex items-center gap-2 text-sm font-semibold">
                <span className="material-symbols-outlined text-lg">arrow_back</span>
                Back
              </Link>
              <Link to="/challenge/create" className="text-[#adaaad] hover:text-white transition-colors flex items-center gap-2 text-sm font-semibold">
                Create Private Room
                <span className="material-symbols-outlined text-lg">add_circle</span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-8 text-center text-[#adaaad]/30 text-xs font-semibold tracking-widest uppercase">
        © {new Date().getFullYear()} AlgoArena. All transmission rights reserved.
      </footer>

      <div className="fixed bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#85adff]/20 via-[#c180ff]/40 to-[#85adff]/20 opacity-30"></div>
    </div>
  );
}
