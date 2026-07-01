import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { apiUrl } from '../lib/api.js';

export default function ChallengeResults() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (!token || !storedUser) { navigate('/login'); return; }

    setUser(JSON.parse(storedUser));
    fetchChallenge(token, id);
  }, [navigate, id]);

  const fetchChallenge = async (token, challengeId) => {
    setLoading(true);
    try {
      const response = await fetch(apiUrl(`/api/challenges/${challengeId}`), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch challenge results');
      const data = await response.json();
      setChallenge(data.challenge);
    } catch (err) {
      setError('Error loading challenge results');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getSubmissionForProblem = (problemId, userId) => {
    if (!challenge) return null;
    return challenge.submissions.find(
      sub => sub.problemId === problemId && sub.userId === userId && sub.verdict === 'OK'
    );
  };

  const getSolvedCount = (userId) => {
    if (!challenge) return 0;
    const unique = new Set(challenge.submissions.filter(s => s.userId === userId && s.verdict === 'OK').map(s => s.problemId));
    return unique.size;
  };

  const getTimeDiff = (sub1, sub2) => {
    if (!sub1 && !sub2) return null;
    if (sub1 && !sub2) return { text: 'N/A', color: 'text-[#a1faff]' };
    if (!sub1 && sub2) return { text: 'N/A', color: 'text-[#ff716c]' };
    const diff = new Date(sub1.submissionTime).getTime() - new Date(sub2.submissionTime).getTime();
    const diffSec = Math.floor(Math.abs(diff) / 1000);
    const min = Math.floor(diffSec / 60).toString().padStart(2, '0');
    const sec = (diffSec % 60).toString().padStart(2, '0');
    return {
      text: `${diff <= 0 ? '-' : '+'}${min}:${sec}`,
      color: diff <= 0 ? 'text-[#a1faff]' : 'text-[#ff716c]'
    };
  };

  const getSubmissionTimestamp = (submission) => {
    if (!challenge?.startTime || !submission) return '—';
    const diffMs = new Date(submission.submissionTime).getTime() - new Date(challenge.startTime).getTime();
    const min = Math.floor(diffMs / 60000).toString().padStart(2, '0');
    const sec = Math.floor((diffMs % 60000) / 1000).toString().padStart(2, '0');
    return `${min}:${sec}`;
  };

  if (loading) return (
    <div className="min-h-screen bg-[#0e0e10] p-4">
      <div className="max-w-4xl mx-auto pt-8 text-[#adaaad] flex items-center gap-3">
        <div className="w-5 h-5 rounded-full border-2 border-[#85adff]/20 border-t-[#85adff] animate-spin"></div>
        Loading challenge results...
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#0e0e10] p-4">
      <div className="max-w-4xl mx-auto pt-8">
        <div className="bg-[#9f0519]/20 border border-[#ff716c]/30 text-[#ff716c] px-4 py-3 rounded-xl mb-4">{error}</div>
        <Link to="/dashboard" className="velocity-gradient text-[#002c66] px-4 py-2 rounded-xl font-bold">Back to Dashboard</Link>
      </div>
    </div>
  );

  if (!challenge) return (
    <div className="min-h-screen bg-[#0e0e10] p-4">
      <div className="max-w-4xl mx-auto pt-8">
        <p className="text-[#adaaad]">Challenge not found</p>
        <Link to="/dashboard" className="velocity-gradient text-[#002c66] px-4 py-2 rounded-xl font-bold mt-4 inline-block">Back to Dashboard</Link>
      </div>
    </div>
  );

  if (challenge.status !== 'FINISHED') {
    return (
      <div className="min-h-screen bg-[#0e0e10] p-4">
        <div className="max-w-4xl mx-auto pt-8">
          <div className="bg-[#85adff]/10 border border-[#85adff]/30 text-[#85adff] px-4 py-3 rounded-xl mb-4">This challenge is not yet completed.</div>
          <Link to={`/challenge/${challenge.id}`} className="velocity-gradient text-[#002c66] px-4 py-2 rounded-xl font-bold mt-4 inline-block">Go to Challenge Room</Link>
        </div>
      </div>
    );
  }

  const isWinner = user && challenge.winner && challenge.winner.id === user.id;
  const creatorSolved = getSolvedCount(challenge.createdBy.id);
  const opponentSolved = challenge.joinedBy ? getSolvedCount(challenge.joinedBy.id) : 0;
  const mySolved = user ? getSolvedCount(user.id) : 0;

  const getDuration = () => {
    if (!challenge.startTime || !challenge.endTime) return '—';
    const diffMs = new Date(challenge.endTime).getTime() - new Date(challenge.startTime).getTime();
    const min = Math.floor(diffMs / 60000);
    const sec = Math.floor((diffMs % 60000) / 1000);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0e0e10] text-[#f9f5f8]">
      {/* TopNavBar */}
      <nav className="bg-[#0e0e10]/80 backdrop-blur-xl border-b border-white/5 shadow-[0_20px_40px_rgba(0,0,0,0.4)] fixed top-0 z-50 flex justify-between items-center w-full px-6 py-4">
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

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto relative">
        {/* Celebratory Background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] pointer-events-none -z-10" style={{ background: 'radial-gradient(circle at center, rgba(133, 173, 255, 0.15) 0%, transparent 70%)' }}></div>

        {/* Header */}
        <header className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#a1faff]/10 text-[#a1faff] text-xs font-bold uppercase tracking-widest mb-4">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
            {isWinner ? 'Victory Achieved' : 'Battle Complete'}
          </div>
          <h1 className="font-headline text-5xl md:text-7xl font-extrabold tracking-tighter mb-4">
            BATTLE <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#85adff] to-[#c180ff]">COMPLETE</span>
          </h1>
          {challenge.winner && (
            <p className="text-[#adaaad] max-w-2xl mx-auto text-lg">
              {isWinner
                ? <>You dominated the arena! Congratulations on your victory! 🎉</>
                : <>Winner: <span className="text-[#f9f5f8] font-bold">{challenge.winner.codeforcesHandle}</span></>
              }
            </p>
          )}
        </header>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Winner Card */}
          <div className="glass-panel p-8 rounded-2xl flex flex-col justify-between min-h-[240px] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-8xl">military_tech</span>
            </div>
            <div>
              <p className="text-[#adaaad] font-headline font-bold uppercase tracking-widest text-xs mb-2">Outcome</p>
              <h2 className="text-4xl font-headline font-extrabold">{isWinner ? 'WINNER' : challenge.winner ? 'DEFEATED' : 'DRAW'}</h2>
            </div>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${isWinner ? 'bg-[#85adff]/10 text-[#85adff]' : 'bg-[#ff716c]/10 text-[#ff716c]'}`}>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{isWinner ? 'trending_up' : 'trending_down'}</span>
              </div>
              <span className="text-xl font-headline font-bold">{challenge.winner?.codeforcesHandle || 'No winner'}</span>
            </div>
          </div>

          {/* Duration Card */}
          <div className="bg-[#131315] p-8 rounded-2xl flex flex-col justify-between min-h-[240px]">
            <div>
              <p className="text-[#adaaad] font-headline font-bold uppercase tracking-widest text-xs mb-2">Time Elapsed</p>
              <h2 className="text-4xl font-headline font-extrabold">{getDuration()}</h2>
            </div>
            <div className="flex flex-col gap-1">
              <div className="h-1.5 w-full bg-[#262528] rounded-full overflow-hidden">
                <div className="h-full bg-[#c180ff]" style={{ width: challenge.startTime && challenge.endTime ? `${Math.min(100, ((new Date(challenge.endTime).getTime() - new Date(challenge.startTime).getTime()) / (challenge.durationMinutes * 60000)) * 100)}%` : '0%' }}></div>
              </div>
              <span className="text-xs text-[#adaaad]">of {challenge.durationMinutes} min allowed</span>
            </div>
          </div>

          {/* Problems Solved Card */}
          <div className="bg-[#131315] p-8 rounded-2xl flex flex-col justify-between min-h-[240px]">
            <div>
              <p className="text-[#adaaad] font-headline font-bold uppercase tracking-widest text-xs mb-2">Your Score</p>
              <h2 className="text-4xl font-headline font-extrabold">{mySolved} / {challenge.problemCount}</h2>
            </div>
            <div className="flex gap-2">
              {mySolved === challenge.problemCount && <div className="px-3 py-1 rounded-full bg-[#a1faff]/10 text-[#a1faff] text-xs font-bold">FLAWLESS</div>}
              {isWinner && <div className="px-3 py-1 rounded-full bg-white/5 text-[#adaaad] text-xs font-bold">CHAMPION</div>}
            </div>
          </div>
        </div>

        {/* Battle Breakdown Table */}
        {challenge.problems && challenge.joinedBy && (
          <div className="bg-[#131315] rounded-2xl overflow-hidden mb-12">
            <div className="px-8 py-6 border-b border-white/5 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <h3 className="font-headline font-bold text-xl">Battle Breakdown</h3>
              <div className="flex gap-8">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#85adff] shadow-[0_0_10px_rgba(133,173,255,0.5)]"></div>
                  <span className="text-sm font-semibold">{challenge.createdBy.codeforcesHandle}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#ff716c] shadow-[0_0_10px_rgba(255,113,108,0.5)]"></div>
                  <span className="text-sm font-semibold">{challenge.joinedBy.codeforcesHandle}</span>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#19191c]/50 text-[#adaaad] text-xs font-bold uppercase tracking-widest">
                    <th className="px-8 py-4">Problem</th>
                    <th className="px-8 py-4">{challenge.createdBy.codeforcesHandle}</th>
                    <th className="px-8 py-4">{challenge.joinedBy.codeforcesHandle}</th>
                    <th className="px-8 py-4 text-right">Time Diff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {challenge.problems.map((problem) => {
                    const creatorSub = getSubmissionForProblem(problem.id, challenge.createdBy.id);
                    const opponentSub = getSubmissionForProblem(problem.id, challenge.joinedBy.id);
                    const diff = getTimeDiff(creatorSub, opponentSub);

                    return (
                      <tr key={problem.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex flex-col">
                            <a href={`https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`} target="_blank" rel="noopener noreferrer"
                              className="font-bold text-[#f9f5f8] hover:text-[#85adff]">{problem.contestId}{problem.index} - {problem.title}</a>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          {creatorSub ? (
                            <div className="flex items-center gap-2 text-[#a1faff]">
                              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                              <span className="font-mono text-sm">{getSubmissionTimestamp(creatorSub)}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-[#ff716c]">
                              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>cancel</span>
                              <span className="font-mono text-sm">Not solved</span>
                            </div>
                          )}
                        </td>
                        <td className="px-8 py-6">
                          {opponentSub ? (
                            <div className="flex items-center gap-2 text-[#a1faff]">
                              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                              <span className="font-mono text-sm">{getSubmissionTimestamp(opponentSub)}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-[#ff716c]">
                              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>cancel</span>
                              <span className="font-mono text-sm">Not solved</span>
                            </div>
                          )}
                        </td>
                        <td className="px-8 py-6 text-right">
                          {diff ? <span className={`font-bold ${diff.color}`}>{diff.text}</span> : <span className="text-[#767577]">—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Action Bar */}
        <footer className="flex flex-col md:flex-row items-center justify-center gap-4 py-8">
          <Link to="/challenge/create" className="velocity-gradient px-12 py-4 rounded-full font-headline font-bold text-[#002c66] hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(133,173,255,0.3)] flex items-center gap-2">
            <span className="material-symbols-outlined">restart_alt</span>
            New Battle
          </Link>
          <Link to="/dashboard" className="glass-panel px-12 py-4 rounded-full font-headline font-bold text-[#f9f5f8] hover:bg-[#262528] transition-all flex items-center gap-2">
            <span className="material-symbols-outlined">dashboard</span>
            Back to Dashboard
          </Link>
        </footer>
      </main>
    </div>
  );
}
