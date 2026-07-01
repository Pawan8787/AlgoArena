import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiUrl } from '../lib/api.js';

export default function ChallengeCreate() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    difficultyMin: 800, difficultyMax: 1600, problemCount: 3, durationMinutes: 60
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: parseInt(value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.difficultyMin > formData.difficultyMax) {
      setError('Minimum difficulty cannot be greater than maximum difficulty');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }

      const response = await fetch(apiUrl('/api/challenges'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to create challenge');

      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create challenge');
    } finally {
      setLoading(false);
    }
  };

  const difficulties = [
    { value: 800, label: '800 (Div. 2, A)' }, { value: 1000, label: '1000 (Div. 2, A-B)' },
    { value: 1200, label: '1200 (Div. 2, B)' }, { value: 1400, label: '1400 (Div. 2, B-C)' },
    { value: 1600, label: '1600 (Div. 2, C)' }, { value: 1800, label: '1800 (Div. 2, C-D)' },
    { value: 2000, label: '2000 (Div. 1, A)' }, { value: 2200, label: '2200 (Div. 1, A-B)' },
    { value: 2400, label: '2400 (Div. 1, B)' }, { value: 2600, label: '2600 (Div. 1, C)' },
    { value: 2800, label: '2800 (Div. 1, D)' }, { value: 3000, label: '3000+ (Div. 1, D-E)' }
  ];

  const durations = [
    { value: 30, label: '30 Minutes' }, { value: 45, label: '45 Minutes' },
    { value: 60, label: '60 Minutes' }, { value: 90, label: '90 Minutes' },
    { value: 120, label: '120 Minutes' }, { value: 180, label: '180 Minutes' }
  ];

  const problemCounts = [1, 2, 3, 4, 5];

  return (
    <div className="min-h-screen bg-[#0e0e10] text-[#f9f5f8]">
      {/* TopNavBar */}
      <nav className="bg-[#0e0e10]/80 backdrop-blur-xl border-b border-white/5 shadow-[0_20px_40px_rgba(0,0,0,0.4)] sticky top-0 z-50 flex justify-between items-center w-full px-6 py-4">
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

      <main className="flex-grow max-w-4xl mx-auto px-6 py-12 flex flex-col items-center">
        {/* Header */}
        <header className="w-full max-w-4xl mb-12 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#85adff]/10 text-[#85adff] mb-4">
            <span className="material-symbols-outlined text-sm">swords</span>
            <span className="text-xs font-bold uppercase tracking-wider font-headline">New Tournament</span>
          </div>
          <h1 className="text-5xl font-black font-headline tracking-tighter mb-4 text-white">Create Your Battle</h1>
          <p className="text-[#adaaad] text-lg max-w-2xl">Configure the arena parameters. Invite your rivals. May the fastest algorithm win.</p>
        </header>

        {/* Create Battle Form */}
        <div className="w-full max-w-4xl glass-panel rounded-2xl p-8 md:p-12 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#c180ff]/10 blur-[100px] rounded-full"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#85adff]/10 blur-[100px] rounded-full"></div>

          {error && (
            <div className="relative z-10 bg-[#9f0519]/20 border border-[#ff716c]/30 text-[#ff716c] px-4 py-3 rounded-xl mb-6 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Left Column */}
            <div className="space-y-10">
              {/* Difficulty Range */}
              <div className="space-y-4">
                <label className="text-white font-bold font-headline tracking-tight uppercase text-sm">Minimum Difficulty</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-4 flex items-center text-[#adaaad] group-focus-within:text-[#85adff] transition-colors">
                    <span className="material-symbols-outlined">speed</span>
                  </div>
                  <select name="difficultyMin" value={formData.difficultyMin} onChange={handleChange}
                    className="w-full bg-black border-0 rounded-xl py-4 pl-12 pr-4 text-[#f9f5f8] appearance-none focus:ring-1 focus:ring-[#85adff] transition-all cursor-pointer">
                    {difficulties.map(d => <option key={`min-${d.value}`} value={d.value}>{d.label}</option>)}
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-[#adaaad]">
                    <span className="material-symbols-outlined">expand_more</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-white font-bold font-headline tracking-tight uppercase text-sm">Maximum Difficulty</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-4 flex items-center text-[#adaaad] group-focus-within:text-[#85adff] transition-colors">
                    <span className="material-symbols-outlined">speed</span>
                  </div>
                  <select name="difficultyMax" value={formData.difficultyMax} onChange={handleChange}
                    className="w-full bg-black border-0 rounded-xl py-4 pl-12 pr-4 text-[#f9f5f8] appearance-none focus:ring-1 focus:ring-[#85adff] transition-all cursor-pointer">
                    {difficulties.map(d => <option key={`max-${d.value}`} value={d.value}>{d.label}</option>)}
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-[#adaaad]">
                    <span className="material-symbols-outlined">expand_more</span>
                  </div>
                </div>
              </div>

              {/* Number of Problems */}
              <div className="space-y-4">
                <label className="text-white font-bold font-headline tracking-tight uppercase text-sm">Number of Problems</label>
                <div className="grid grid-cols-5 gap-3">
                  {problemCounts.map(c => (
                    <button key={c} type="button" onClick={() => setFormData(prev => ({ ...prev, problemCount: c }))}
                      className={`py-3 rounded-xl font-bold transition-all ${formData.problemCount === c
                        ? 'velocity-gradient text-[#002c66] shadow-lg shadow-[#85adff]/20'
                        : 'bg-[#262528] border border-[#48474a]/30 text-[#f9f5f8] hover:bg-[#2c2c2f]'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-10">
              {/* Duration */}
              <div className="space-y-4">
                <label className="text-white font-bold font-headline tracking-tight uppercase text-sm">Duration</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-4 flex items-center text-[#adaaad] group-focus-within:text-[#85adff] transition-colors">
                    <span className="material-symbols-outlined">timer</span>
                  </div>
                  <select name="durationMinutes" value={formData.durationMinutes} onChange={handleChange}
                    className="w-full bg-black border-0 rounded-xl py-4 pl-12 pr-4 text-[#f9f5f8] appearance-none focus:ring-1 focus:ring-[#85adff] transition-all cursor-pointer">
                    {durations.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-[#adaaad]">
                    <span className="material-symbols-outlined">expand_more</span>
                  </div>
                </div>
              </div>

              {/* Summary Card */}
              <div className="bg-black/50 p-6 rounded-xl border border-[#48474a]/20 space-y-3">
                <h3 className="text-sm font-headline font-bold text-[#adaaad] uppercase tracking-widest">Battle Preview</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#adaaad]">Difficulty</span>
                    <span className="font-semibold text-[#85adff]">{formData.difficultyMin} - {formData.difficultyMax}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#adaaad]">Problems</span>
                    <span className="font-semibold">{formData.problemCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#adaaad]">Duration</span>
                    <span className="font-semibold">{formData.durationMinutes} minutes</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA - spans full width */}
            <div className="md:col-span-2 mt-4 pt-8 border-t border-[#48474a]/10 flex flex-col items-center">
              <button type="submit" disabled={loading}
                className="velocity-gradient glow-primary w-full md:w-auto px-16 py-5 rounded-full text-[#002c66] font-black font-headline text-xl tracking-tighter transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50">
                {loading ? 'Creating...' : 'Create Battle 🚀'}
              </button>
              <p className="mt-4 text-[#adaaad] text-xs font-medium tracking-wide">
                <Link to="/dashboard" className="underline hover:text-[#85adff]">Cancel and go back</Link>
              </p>
            </div>
          </form>
        </div>

        {/* Bottom Info Cards */}
        <div className="w-full max-w-4xl mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: 'bolt', color: 'text-[#85adff]', title: 'Instant Lobby', desc: 'Servers spin up in under 2 seconds for immediate action.' },
            { icon: 'groups', color: 'text-[#c180ff]', title: '1v1 Battles', desc: 'Challenge a friend to head-to-head competitive coding.' },
            { icon: 'monitoring', color: 'text-[#00e5ee]', title: 'Real-time Tracking', desc: 'Live submission tracking and progress monitoring.' },
          ].map(info => (
            <div key={info.title} className="p-6 bg-[#131315] rounded-2xl flex items-start gap-4">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1", color: info.color === 'text-[#85adff]' ? '#85adff' : info.color === 'text-[#c180ff]' ? '#c180ff' : '#00e5ee' }}>{info.icon}</span>
              <div>
                <h4 className="font-bold text-sm text-white">{info.title}</h4>
                <p className="text-xs text-[#adaaad]">{info.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
