import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import CodeforcesProfile from '../components/CodeforcesProfile.jsx';
import { apiUrl } from '../lib/api.js';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      navigate('/login');
      return;
    }

    setUser(JSON.parse(storedUser));
    fetchChallenges(token);

    const interval = setInterval(() => {
      const currentToken = localStorage.getItem('token');
      if (currentToken) fetchChallenges(currentToken, false);
    }, 5000);

    return () => clearInterval(interval);
  }, [navigate]);

  const fetchChallenges = async (token, showLoading = true) => {
    if (showLoading) setLoading(true);

    try {
      const response = await fetch(apiUrl('/api/challenges'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to fetch challenges');

      const data = await response.json();
      setChallenges(data.challenges || []);
    } catch (err) {
      setError('Error loading challenges');
      console.error(err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'WAITING': return { label: 'WAITING...', color: 'text-[#a1faff]', bg: 'bg-[#a1faff]/10', border: 'border-[#a1faff]', icon: 'sensors' };
      case 'IN_PROGRESS': return { label: 'IN PROGRESS', color: 'text-[#85adff]', bg: 'bg-[#85adff]/10', border: 'border-[#85adff]', icon: 'timer' };
      case 'FINISHED': return { label: 'FINISHED', color: 'text-[#c180ff]', bg: 'bg-[#c180ff]/10', border: 'border-[#c180ff]', icon: 'workspace_premium' };
      default: return { label: status, color: 'text-[#adaaad]', bg: 'bg-[#adaaad]/10', border: 'border-[#adaaad]', icon: 'circle' };
    }
  };

  const getActionLabel = (status) => {
    switch (status) {
      case 'WAITING': return { text: 'ENTER', icon: 'arrow_forward' };
      case 'IN_PROGRESS': return { text: 'RESUME', icon: 'play_arrow' };
      case 'FINISHED': return { text: 'REVIEW', icon: 'visibility' };
      default: return { text: 'VIEW', icon: 'arrow_forward' };
    }
  };

  return (
    <div className="min-h-screen bg-[#0e0e10] text-[#f9f5f8]">
      {/* TopNavBar */}
      <nav className="bg-[#0e0e10]/80 backdrop-blur-xl border-b border-white/5 shadow-[0_20px_40px_rgba(0,0,0,0.4)] fixed top-0 z-50 flex justify-between items-center w-full px-6 py-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 font-headline">AlgoArena</Link>
          <div className="hidden md:flex gap-6 font-headline text-sm font-semibold tracking-tight">
            <Link to="/dashboard" className="text-white border-b-2 border-blue-500 pb-1">Dashboard</Link>
            <Link to="/challenge/join" className="text-gray-400 hover:text-white transition-colors">Battles</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {user && (
            <span className="text-[#adaaad] text-sm font-medium hidden md:block">{user.codeforcesHandle}</span>
          )}
          <button onClick={handleLogout} className="p-2 text-[#adaaad] hover:bg-white/5 rounded-full transition-all duration-300 active:scale-90">
            <span className="material-symbols-outlined">logout</span>
          </button>
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#85adff]/20 bg-[#262528] flex items-center justify-center">
            <span className="material-symbols-outlined text-[#85adff]">person</span>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-6 max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Panel: User Profile */}
        <aside className="lg:col-span-3 space-y-6">
          <CodeforcesProfile />
        </aside>

        {/* Right Panel: Main Content */}
        <section className="lg:col-span-9 space-y-8">
          {/* Action Hub */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link to="/challenge/create" className="relative group h-32 rounded-2xl overflow-hidden flex items-center justify-center transition-all duration-300 hover:scale-[1.01] active:scale-95">
              <div className="absolute inset-0 velocity-gradient opacity-90 group-hover:opacity-100 transition-opacity"></div>
              <div className="absolute inset-0 bg-black/20"></div>
              <div className="relative z-10 flex flex-col items-center">
                <span className="material-symbols-outlined text-white text-3xl mb-1">swords</span>
                <span className="text-white font-headline font-extrabold text-xl tracking-tight uppercase">Create Battle</span>
              </div>
            </Link>
            <Link to="/challenge/join" className="relative group h-32 rounded-2xl overflow-hidden flex items-center justify-center glass-panel border border-[#85adff]/20 transition-all duration-300 hover:scale-[1.01] active:scale-95">
              <div className="absolute inset-0 bg-[#85adff]/5 group-hover:bg-[#85adff]/10 transition-colors"></div>
              <div className="relative z-10 flex flex-col items-center">
                <span className="material-symbols-outlined text-[#85adff] text-3xl mb-1">login</span>
                <span className="text-[#85adff] font-headline font-extrabold text-xl tracking-tight uppercase">Join Battle</span>
              </div>
            </Link>
          </div>

          {/* My Battles Section */}
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-2xl font-headline font-black tracking-tight text-[#f9f5f8] uppercase italic">My Battles</h2>
                <p className="text-[#adaaad] text-sm">Manage your active and past arenas</p>
              </div>
            </div>

            {error && (
              <div className="bg-[#9f0519]/20 border border-[#ff716c]/30 text-[#ff716c] px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-[#131315] rounded-2xl p-5 animate-pulse">
                    <div className="h-4 bg-[#262528] rounded w-1/3 mb-3"></div>
                    <div className="h-5 bg-[#262528] rounded w-2/3 mb-4"></div>
                    <div className="h-12 bg-[#262528] rounded"></div>
                  </div>
                ))}
              </div>
            ) : challenges.length === 0 ? (
              <div className="text-center py-16 glass-panel rounded-2xl">
                <span className="material-symbols-outlined text-[#adaaad] text-5xl mb-4">swords</span>
                <p className="text-[#adaaad] mb-6">You don't have any challenges yet</p>
                <Link to="/challenge/create" className="velocity-gradient text-[#002c66] px-6 py-3 rounded-full font-headline font-bold glow-primary transition-all active:scale-95 inline-flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">add</span>
                  Create Your First Battle
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {challenges.map((challenge) => {
                  const statusConfig = getStatusConfig(challenge.status);
                  const action = getActionLabel(challenge.status);
                  return (
                    <div key={challenge.id} className={`bg-[#131315] rounded-2xl p-5 border-t-2 ${statusConfig.border} hover:bg-[#1f1f22] transition-all group`}>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className={`text-[10px] ${statusConfig.color} font-black tracking-widest uppercase`}>Room #{challenge.code}</span>
                          <h3 className="font-headline font-bold text-[#f9f5f8] group-hover:text-[#85adff] transition-colors">
                            Battle {challenge.code}
                          </h3>
                        </div>
                        <span className={`material-symbols-outlined ${statusConfig.color} ${challenge.status === 'IN_PROGRESS' ? 'animate-pulse' : ''}`} style={challenge.status === 'FINISHED' ? { fontVariationSettings: "'FILL' 1" } : {}}>
                          {statusConfig.icon}
                        </span>
                      </div>

                      <div className="flex gap-4 mb-6">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-[#adaaad] uppercase tracking-widest font-bold">Difficulty</span>
                          <span className="text-sm font-semibold">{challenge.difficultyMin}-{challenge.difficultyMax}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-[#adaaad] uppercase tracking-widest font-bold">Problems</span>
                          <span className="text-sm font-semibold">{String(challenge.problemCount).padStart(2, '0')}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-[#adaaad] uppercase tracking-widest font-bold">Duration</span>
                          <span className="text-sm font-semibold">{challenge.durationMinutes}m</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-4 border-t border-[#48474a]/10">
                        <span className={`text-xs font-medium ${statusConfig.color} ${statusConfig.bg} px-2 py-0.5 rounded`}>
                          {statusConfig.label}
                        </span>
                        <Link to={challenge.status === 'FINISHED' ? `/challenge/${challenge.id}/results` : `/challenge/${challenge.id}`}
                          className={`${statusConfig.color} text-xs font-bold flex items-center gap-1 group/btn`}>
                          {action.text} <span className="material-symbols-outlined text-sm group-hover/btn:translate-x-1 transition-transform">{action.icon}</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0e0e10]/95 backdrop-blur-xl border-t border-white/5 flex justify-around py-3 z-50">
        <Link to="/dashboard" className="flex flex-col items-center text-[#85adff]">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>dashboard</span>
          <span className="text-[10px] font-bold mt-1">Home</span>
        </Link>
        <Link to="/challenge/join" className="flex flex-col items-center text-[#adaaad]">
          <span className="material-symbols-outlined">swords</span>
          <span className="text-[10px] font-bold mt-1">Battles</span>
        </Link>
        <Link to="/dashboard" className="flex flex-col items-center text-[#adaaad]">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold mt-1">Profile</span>
        </Link>
      </nav>
    </div>
  );
}
