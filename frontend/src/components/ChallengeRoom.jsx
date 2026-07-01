import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSocket } from '../lib/socket-context.jsx';
import { useToast } from '../lib/toast-context.jsx';
import { apiUrl } from '../lib/api.js';

export default function ChallengeRoom({ challenge, currentUser, onSubmit, timeLeft: propTimeLeft }) {
  const [submissionInput, setSubmissionInput] = useState('');
  const [selectedProblemId, setSelectedProblemId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(propTimeLeft);
  const [copiedCode, setCopiedCode] = useState(false);
  const [startingChallenge, setStartingChallenge] = useState(false);

  const { timeLeft: socketTimeLeft, solvedProblems } = useSocket();
  const { showToast } = useToast();

  useEffect(() => {
    if (socketTimeLeft !== null) setTimeLeft(socketTimeLeft);
    else if (propTimeLeft !== null) setTimeLeft(propTimeLeft);
  }, [socketTimeLeft, propTimeLeft]);

  useEffect(() => {
    if (challenge.joinedBy && challenge.status === 'WAITING' && isCreator) {
      showToast(`${challenge.joinedBy.codeforcesHandle} has joined your challenge!`, 'info');
    }
  }, [challenge.joinedBy, challenge.status]);

  const opponent = challenge.createdBy.id === currentUser.id ? challenge.joinedBy : challenge.createdBy;
  const isCreator = challenge.createdBy.id === currentUser.id;

  const formatTime = (seconds) => {
    if (seconds === null) return '--:--';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleStartChallenge = async () => {
    if (!isCreator || challenge.status !== 'WAITING' || !challenge.joinedBy) return;
    setStartingChallenge(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Not authenticated');

      const response = await fetch(apiUrl(`/api/challenges/${challenge.id}/start`), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to start challenge');
      }

      showToast('Challenge started! Get ready to code!', 'success');
      window.location.reload();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start challenge';
      setError(errorMessage);
      showToast(errorMessage, 'error');
    } finally {
      setStartingChallenge(false);
    }
  };

  const getSubmissionTimestamp = (submission) => {
    if (!challenge.startTime) return '';
    const startTime = new Date(challenge.startTime);
    const submissionTime = new Date(submission.submissionTime);
    const diffMs = submissionTime.getTime() - startTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffSecs = Math.floor((diffMs % 60000) / 1000);
    return `${diffMins.toString().padStart(2, '0')}:${diffSecs.toString().padStart(2, '0')}`;
  };

  const getSubmissionStatus = (problemId, userId) => {
    return challenge.submissions.find(sub => sub.problemId === problemId && sub.userId === userId && sub.verdict === 'OK');
  };

  const getSolvedCount = (userId) => {
    const uniqueProblemIds = new Set(challenge.submissions.filter(s => s.userId === userId && s.verdict === 'OK').map(s => s.problemId));
    return uniqueProblemIds.size;
  };

  const getUnsolvedProblems = () => {
    const solvedProblemIds = new Set(challenge.submissions.filter(s => s.userId === currentUser.id && s.verdict === 'OK').map(s => s.problemId));
    return challenge.problems.filter(p => !solvedProblemIds.has(p.id));
  };

  const extractSubmissionId = (url) => {
    const submissionRegex = /\/submission\/(\d+)/;
    const match = url.match(submissionRegex);
    if (match && match[1]) return parseInt(match[1], 10);
    return null;
  };

  const handleSubmissionSubmit = async () => {
    if (!selectedProblemId) { setError('Please select a problem'); showToast('Please select a problem', 'error'); return; }
    if (!submissionInput.trim()) { setError('Please enter a submission ID or URL'); showToast('Please enter a submission ID or URL', 'error'); return; }

    let submissionId = null;
    if (submissionInput.includes('codeforces.com')) {
      submissionId = extractSubmissionId(submissionInput);
    } else {
      const parsedId = parseInt(submissionInput.trim(), 10);
      if (!isNaN(parsedId)) submissionId = parsedId;
    }
    if (!submissionId) { setError('Invalid submission ID or URL'); showToast('Invalid submission ID or URL', 'error'); return; }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(selectedProblemId, submissionId);
      setSubmissionInput('');
      setSelectedProblemId('');
      showToast('Submission recorded! Checking verdict...', 'info');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit solution';
      setError(errorMessage);
      showToast(errorMessage, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(challenge.code);
    setCopiedCode(true);
    showToast('Challenge code copied to clipboard!', 'success');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const getProblemUrl = (problem) => `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-[calc(100vh-160px)]">
      {/* Player Sidebar (Left) */}
      <aside className="lg:col-span-3 flex flex-col gap-6">
        {/* You Card */}
        <div className="glass-panel p-6 rounded-2xl neon-border-top" style={{ boxShadow: '0 0 20px rgba(133, 173, 255, 0.2)' }}>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-[#85adff]/20 flex items-center justify-center border-2 border-[#85adff]">
                <span className="material-symbols-outlined text-[#85adff] text-2xl">person</span>
              </div>
              <div className="absolute -bottom-1 -right-1 bg-[#85adff] w-5 h-5 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-[12px] text-[#002c66]" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
              </div>
            </div>
            <div>
              <p className="text-[#adaaad] text-xs uppercase tracking-widest font-semibold">You</p>
              <h2 className="text-xl font-headline font-bold">{currentUser.codeforcesHandle}</h2>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-[#48474a]/20">
              <span className="text-[#adaaad] text-sm">Solved</span>
              <span className="text-[#f9f5f8] font-semibold">{getSolvedCount(currentUser.id)}/{challenge.problems.length}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-[#adaaad] text-sm">Status</span>
              <span className="bg-[#85adff]/10 text-[#85adff] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tighter">
                {challenge.status === 'IN_PROGRESS' ? 'Competing' : challenge.status === 'WAITING' ? 'Ready' : 'Done'}
              </span>
            </div>
          </div>
        </div>

        {/* Room Info */}
        <div className="bg-[#131315] p-6 rounded-2xl border border-[#48474a]/10">
          <h3 className="text-sm font-headline font-bold text-[#adaaad] uppercase tracking-widest mb-4">Room Info</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-[#adaaad]">Code</span>
              <button onClick={handleCopyCode} className="text-[#85adff] font-bold flex items-center gap-1 hover:underline">
                {challenge.code}
                <span className="material-symbols-outlined text-sm">{copiedCode ? 'check' : 'content_copy'}</span>
              </button>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#adaaad]">Timer</span>
              <span className="text-[#a1faff] font-bold font-mono">{formatTime(timeLeft)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#adaaad]">Difficulty</span>
              <span className="text-[#f9f5f8] font-semibold">{challenge.difficultyMin}-{challenge.difficultyMax}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Problem Table (Center) */}
      <section className="lg:col-span-6 flex flex-col gap-6">
        {/* Battle Room Header */}
        <div className="bg-[#19191c]/80 backdrop-blur-md rounded-2xl shadow-lg shadow-[#a1faff]/5 flex justify-between items-center px-6 py-3">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#a1faff]">timer</span>
            <span className="font-headline font-bold uppercase tracking-widest text-[#a1faff] text-sm">BATTLE ROOM #{challenge.code}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`font-headline font-bold uppercase tracking-widest ${timeLeft !== null && timeLeft < 60 ? 'text-[#ff716c] animate-pulse' : 'text-[#a1faff]'}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        {/* Waiting State */}
        {challenge.status === 'WAITING' && (
          <div className="glass-panel rounded-2xl p-8 text-center">
            {!challenge.joinedBy ? (
              <>
                <span className="material-symbols-outlined text-[#a1faff] text-5xl mb-4 animate-pulse">sensors</span>
                <h3 className="text-xl font-headline font-bold mb-2">Waiting for opponent...</h3>
                <p className="text-[#adaaad] mb-4">Share code <span className="text-[#85adff] font-bold font-mono">{challenge.code}</span> with a friend</p>
                <button onClick={handleCopyCode} className="velocity-gradient text-[#002c66] px-6 py-2 rounded-full font-bold text-sm glow-primary transition-all active:scale-95 inline-flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">content_copy</span>
                  Copy Code
                </button>
              </>
            ) : isCreator ? (
              <>
                {error && <div className="mb-4 p-3 bg-[#9f0519]/20 border border-[#ff716c]/30 text-[#ff716c] text-sm rounded-xl">{error}</div>}
                <span className="material-symbols-outlined text-[#a1faff] text-5xl mb-4">group</span>
                <h3 className="text-xl font-headline font-bold mb-2">{challenge.joinedBy.codeforcesHandle} has joined!</h3>
                <p className="text-[#adaaad] mb-6">You can now start the battle.</p>
                <button onClick={handleStartChallenge} disabled={startingChallenge}
                  className="velocity-gradient text-[#002c66] px-10 py-4 rounded-full font-headline font-extrabold text-lg glow-primary transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 inline-flex items-center gap-2">
                  {startingChallenge ? (
                    <><div className="w-5 h-5 rounded-full border-2 border-[#002c66]/20 border-t-[#002c66] animate-spin"></div> Starting...</>
                  ) : (
                    <><span className="material-symbols-outlined">play_arrow</span> Start Battle</>
                  )}
                </button>
              </>
            ) : (
              <>
                <div className="flex justify-center mb-4">
                  <div className="flex gap-2">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-3 h-3 bg-[#85adff] rounded-full animate-bounce" style={{ animationDelay: `${i * -0.15}s` }}></div>
                    ))}
                  </div>
                </div>
                <p className="text-[#adaaad]">Waiting for {challenge.createdBy.codeforcesHandle} to start the challenge...</p>
              </>
            )}
          </div>
        )}

        {/* Problem Table */}
        {challenge.status !== 'WAITING' && (
          <div className="glass-panel overflow-hidden rounded-2xl flex flex-col flex-1">
            <div className="p-6 bg-[#1f1f22]/50 border-b border-[#48474a]/20 flex justify-between items-center">
              <h3 className="font-headline font-extrabold text-xl tracking-tight">Arena Challenges</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[#adaaad] text-[10px] uppercase tracking-widest border-b border-[#48474a]/10">
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Problem</th>
                    <th className="px-6 py-4 font-semibold">You</th>
                    {opponent && <th className="px-6 py-4 font-semibold">Opponent</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#48474a]/5">
                  {challenge.problems.map((problem, index) => {
                    const yourSubmission = getSubmissionStatus(problem.id, currentUser.id);
                    const opponentSubmission = opponent ? getSubmissionStatus(problem.id, opponent.id) : null;
                    return (
                      <tr key={problem.id} className={`hover:bg-white/5 transition-colors group ${submitting && selectedProblemId === problem.id ? 'bg-[#85adff]/5' : ''}`}>
                        <td className="px-6 py-5">
                          {yourSubmission ? (
                            <span className="material-symbols-outlined text-[#85adff]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          ) : submitting && selectedProblemId === problem.id ? (
                            <span className="material-symbols-outlined text-[#767577] animate-pulse">pending</span>
                          ) : (
                            <span className="material-symbols-outlined text-[#767577]">circle</span>
                          )}
                        </td>
                        <td className="px-6 py-5">
                          <a href={getProblemUrl(problem)} target="_blank" rel="noopener noreferrer" className="font-bold text-[#f9f5f8] group-hover:text-[#85adff] transition-colors">
                            {problem.contestId}{problem.index} - {problem.title}
                          </a>
                        </td>
                        <td className="px-6 py-5">
                          {yourSubmission ? (
                            <span className="text-green-400 flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                              <span className="font-mono text-sm">{getSubmissionTimestamp(yourSubmission)}</span>
                            </span>
                          ) : (
                            <span className="text-[#767577]">—</span>
                          )}
                        </td>
                        {opponent && (
                          <td className="px-6 py-5">
                            {opponentSubmission ? (
                              <span className="text-green-400 flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                                <span className="font-mono text-sm">{getSubmissionTimestamp(opponentSubmission)}</span>
                              </span>
                            ) : (
                              <span className="text-[#767577]">—</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Submit Section */}
            {challenge.status === 'IN_PROGRESS' && timeLeft && timeLeft > 0 ? (
              <div className="p-6 bg-[#131315] border-t border-[#48474a]/20">
                <h3 className="text-sm font-headline font-bold text-[#adaaad] uppercase tracking-widest mb-3">Submit Solution</h3>
                {error && <div className="mb-3 p-2 bg-[#9f0519]/20 border border-[#ff716c]/30 text-[#ff716c] text-sm rounded-xl">{error}</div>}
                <div className="flex flex-col md:flex-row gap-3">
                  <select value={selectedProblemId} onChange={(e) => setSelectedProblemId(e.target.value)}
                    className="flex-1 bg-black border-0 focus:ring-1 focus:ring-[#85adff] rounded-xl p-3 text-[#f9f5f8] text-sm"
                    disabled={submitting || getUnsolvedProblems().length === 0}>
                    <option value="">Select a problem</option>
                    {getUnsolvedProblems().map((problem) => (<option key={problem.id} value={problem.id}>{problem.contestId}{problem.index} - {problem.title}</option>))}
                  </select>
                  <input type="text" value={submissionInput} onChange={(e) => setSubmissionInput(e.target.value)}
                    placeholder="Paste Codeforces submission URL"
                    className="flex-1 bg-black border-0 focus:ring-1 focus:ring-[#85adff] rounded-xl p-3 text-[#f9f5f8] text-sm placeholder:text-[#48474a]"
                    disabled={submitting || !selectedProblemId} />
                  <button onClick={handleSubmissionSubmit} disabled={submitting || !selectedProblemId || !submissionInput.trim()}
                    className="velocity-gradient text-[#002c66] px-6 py-3 rounded-xl font-bold text-sm hover:scale-105 transition-all glow-primary uppercase tracking-widest disabled:opacity-50">
                    {submitting ? 'Submitting...' : 'Submit'}
                  </button>
                </div>
                <p className="mt-2 text-xs text-[#767577]">
                  Enter the URL of your accepted Codeforces submission
                </p>
              </div>
            ) : challenge.status === 'FINISHED' ? (
              <div className="p-6 bg-[#131315] border-t border-[#48474a]/20 text-center">
                <div className="text-lg font-headline font-bold mb-3">Challenge Completed!</div>
                <Link to={`/challenge/${challenge.id}/results`}
                  className="velocity-gradient text-[#002c66] px-8 py-3 rounded-full font-bold glow-primary transition-all hover:scale-105 inline-flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">leaderboard</span>
                  View Results
                </Link>
              </div>
            ) : timeLeft === 0 ? (
              <div className="p-6 bg-[#131315] border-t border-[#48474a]/20 text-center">
                <div className="text-lg font-headline font-bold">Challenge Ended — Calculating Result...</div>
                <div className="mt-2 text-sm text-[#adaaad]">You will be redirected to the results page shortly.</div>
              </div>
            ) : null}
          </div>
        )}
      </section>

      {/* Opponent Sidebar (Right) */}
      <aside className="lg:col-span-3 flex flex-col gap-6">
        {opponent ? (
          <div className="glass-panel p-6 rounded-2xl neon-border-top" style={{ boxShadow: '0 0 20px rgba(193, 128, 255, 0.2)' }}>
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-[#c180ff]/20 flex items-center justify-center border-2 border-[#c180ff]">
                  <span className="material-symbols-outlined text-[#c180ff] text-2xl">person</span>
                </div>
                <div className="absolute -bottom-1 -right-1 bg-[#c180ff] w-5 h-5 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-[12px] text-[#33005b]" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                </div>
              </div>
              <div>
                <p className="text-[#adaaad] text-xs uppercase tracking-widest font-semibold">Opponent</p>
                <h2 className="text-xl font-headline font-bold">{opponent.codeforcesHandle}</h2>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-[#48474a]/20">
                <span className="text-[#adaaad] text-sm">Solved</span>
                <span className="text-[#f9f5f8] font-semibold">{getSolvedCount(opponent.id)}/{challenge.problems.length}</span>
              </div>
              {challenge.status === 'IN_PROGRESS' && (
                <div className="flex items-center gap-2 py-2">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-1.5 h-1.5 bg-[#c180ff] rounded-full animate-bounce" style={{ animationDelay: `${i * -0.15}s` }}></div>
                    ))}
                  </div>
                  <span className="text-[#c180ff] text-xs italic font-medium">Solving...</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="glass-panel p-6 rounded-2xl text-center">
            <span className="material-symbols-outlined text-[#adaaad] text-4xl mb-3">person_search</span>
            <p className="text-[#adaaad] text-sm">Waiting for opponent to join...</p>
          </div>
        )}
      </aside>
    </div>
  );
}
