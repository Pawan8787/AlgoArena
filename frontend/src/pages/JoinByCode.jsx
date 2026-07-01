import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { apiUrl } from '../lib/api.js';

export default function JoinByCode() {
  const navigate = useNavigate();
  const { code } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const joinChallenge = async () => {
      const token = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }

      try {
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
        setLoading(false);
      }
    };

    joinChallenge();
  }, [navigate, code]);

  if (loading && !error) {
    return (
      <div className="min-h-screen bg-[#0e0e10] flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#85adff]/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#c180ff]/10 rounded-full blur-[120px]"></div>
        <div className="glass-panel rounded-2xl p-8 max-w-md w-full text-center relative z-10 shadow-2xl">
          <span className="material-symbols-outlined text-[#85adff] text-5xl mb-4 animate-pulse">sensors</span>
          <h2 className="text-xl font-bold font-headline text-[#f9f5f8] mb-4">Joining Arena</h2>
          <p className="text-[#adaaad] mb-6">Connecting you to battle room: <span className="text-[#85adff] font-bold font-mono">{code}</span></p>
          <div className="flex justify-center">
            <div className="w-12 h-12 rounded-full border-2 border-[#85adff]/20 border-t-[#85adff] animate-spin"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0e0e10] flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#85adff]/10 rounded-full blur-[120px]"></div>
        <div className="glass-panel rounded-2xl p-8 max-w-md w-full relative z-10 shadow-2xl">
          <div className="text-center mb-6">
            <span className="material-symbols-outlined text-[#ff716c] text-5xl mb-4">error</span>
            <h2 className="text-xl font-bold font-headline text-[#f9f5f8] mb-2">Unable to Join Arena</h2>
          </div>
          <div className="bg-[#9f0519]/20 border border-[#ff716c]/30 text-[#ff716c] px-4 py-3 rounded-xl mb-6 text-sm">{error}</div>
          <div className="flex flex-col space-y-3">
            <Link to="/challenge/join" className="velocity-gradient text-[#002c66] px-4 py-3 rounded-xl font-bold text-center transition-all hover:scale-[1.02] active:scale-95">
              Try Different Code
            </Link>
            <Link to="/dashboard" className="glass-panel text-[#f9f5f8] px-4 py-3 rounded-xl font-bold text-center hover:bg-[#262528] transition-all">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
