import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useSocket } from '../lib/socket-context.jsx';
import ChallengeRoom from '../components/ChallengeRoom.jsx';
import { apiUrl } from '../lib/api.js';

export default function Challenge() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(null);
  const [serverTime, setServerTime] = useState(null);
  const [timeDiff, setTimeDiff] = useState(0);
  const fetchTimeRef = useRef(0);

  const {
    joinChallengeRoom, markProblemSolved,
    timeLeft: socketTimeLeft, solvedProblems,
    challengeEnded, winner: socketWinner, timeDiff: socketTimeDiff
  } = useSocket();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (!token || !storedUser) { navigate('/login'); return; }

    setUser(JSON.parse(storedUser));
    fetchChallenge(token, id);

    const pollInterval = setInterval(() => {
      const currentToken = localStorage.getItem('token');
      if (currentToken && challenge?.status === 'WAITING') {
        fetchChallenge(currentToken, id, false);
      } else {
        clearInterval(pollInterval);
      }
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [navigate, id, challenge?.status]);

  useEffect(() => {
    if (challenge?.code && challenge.status === 'IN_PROGRESS') {
      joinChallengeRoom(challenge.code);
    }
  }, [joinChallengeRoom, challenge?.code, challenge?.status]);

  useEffect(() => {
    if (challenge && solvedProblems.size > 0) {
      const updatedChallenge = { ...challenge };
      solvedProblems.forEach((solvedInfo, problemId) => {
        const existingSubmission = challenge.submissions.find(
          sub => sub.problemId === problemId && sub.userId === solvedInfo.userId
        );
        if (!existingSubmission) {
          updatedChallenge.submissions = [...updatedChallenge.submissions, {
            id: `temp-${Date.now()}`, problemId, userId: solvedInfo.userId,
            submissionId: 0,
            submissionTime: solvedInfo.time instanceof Date ? solvedInfo.time.toISOString() : typeof solvedInfo.time === 'string' ? solvedInfo.time : new Date().toISOString(),
            verdict: 'OK'
          }];
        }
      });
      setChallenge(updatedChallenge);
    }
  }, [challenge, solvedProblems]);

  useEffect(() => {
    if (challengeEnded && challenge) {
      setChallenge(prev => {
        if (!prev) return null;
        return {
          ...prev, status: 'FINISHED',
          winner: socketWinner ? { id: socketWinner.id, email: socketWinner.email, codeforcesHandle: socketWinner.codeforcesHandle } : undefined
        };
      });
    }
  }, [challengeEnded, socketWinner, challenge]);

  useEffect(() => { if (socketTimeLeft !== null) setTimeLeft(socketTimeLeft); }, [socketTimeLeft]);
  useEffect(() => { if (socketTimeDiff !== 0) setTimeDiff(socketTimeDiff); }, [socketTimeDiff]);

  useEffect(() => {
    if (!challenge || !challenge.startTime || challenge.status === 'FINISHED' || socketTimeLeft !== null) return;

    const calculateTimeLeft = () => {
      if (!serverTime) return;
      const currentServerTime = new Date(Date.now() + timeDiff);
      const startTime = new Date(challenge.startTime || new Date()).getTime();
      const endTime = startTime + (challenge.durationMinutes * 60 * 1000);
      const difference = endTime - currentServerTime.getTime();

      if (difference <= 0) {
        setTimeLeft(0);
        if (challenge.status === 'IN_PROGRESS') fetchChallenge(localStorage.getItem('token') || '', id);
        return;
      }
      setTimeLeft(Math.floor(difference / 1000));
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [challenge, id, socketTimeLeft, serverTime, timeDiff]);

  const fetchChallenge = async (token, challengeId, showLoading = true) => {
    if (showLoading) setLoading(true);

    try {
      const fetchStartTime = Date.now();
      fetchTimeRef.current = fetchStartTime;

      const response = await fetch(apiUrl(`/api/challenges/${challengeId}`), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch challenge');

      const data = await response.json();
      if (fetchStartTime === fetchTimeRef.current) {
        setChallenge(data.challenge);
        if (data.challenge && data.challenge.status === 'IN_PROGRESS' && data.challenge.code) {
          joinChallengeRoom(data.challenge.code);
        }
        if (data.timeLeft !== undefined && socketTimeLeft === null) setTimeLeft(data.timeLeft);
        if (data.serverTime) {
          const serverTimeObj = new Date(data.serverTime);
          setServerTime(serverTimeObj);
          const fetchEndTime = Date.now();
          const requestDuration = fetchEndTime - fetchStartTime;
          const approximateRequestTime = fetchStartTime + Math.floor(requestDuration / 2);
          setTimeDiff(serverTimeObj.getTime() - approximateRequestTime);
        }
      }
    } catch (err) {
      setError('Error loading challenge');
      console.error(err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const handleSubmissionSubmit = async (problemId, submissionId) => {
    const token = localStorage.getItem('token');
    if (!token || !user) throw new Error("Not authenticated");

    const response = await fetch(apiUrl(`/api/challenges/${id}/submissions`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ problemId, submissionId })
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Failed to submit solution');
    }

    const data = await response.json();

    setChallenge(prev => {
      if (!prev) return null;
      const updatedSubmissions = [...prev.submissions];
      if (!updatedSubmissions.find(s => s.id === data.submission.id)) {
        updatedSubmissions.push(data.submission);
      }
      return { ...prev, submissions: updatedSubmissions };
    });

    markProblemSolved(problemId);
    return data;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0e0e10] p-4">
        <div className="max-w-7xl mx-auto pt-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-[#262528] rounded w-1/3"></div>
            <div className="h-64 bg-[#262528] rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0e0e10] p-4">
        <div className="max-w-4xl mx-auto pt-8">
          <div className="bg-[#9f0519]/20 border border-[#ff716c]/30 text-[#ff716c] px-4 py-3 rounded-xl mb-4">{error}</div>
          <Link to="/dashboard" className="velocity-gradient text-[#002c66] px-4 py-2 rounded-xl font-bold">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  if (!challenge || !user) {
    return (
      <div className="min-h-screen bg-[#0e0e10] p-4">
        <div className="max-w-4xl mx-auto pt-8">
          <p className="text-[#adaaad]">Challenge not found</p>
          <Link to="/dashboard" className="velocity-gradient text-[#002c66] px-4 py-2 rounded-xl font-bold mt-4 inline-block">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0e0e10] text-[#f9f5f8]">
      {/* TopNavBar */}
      <nav className="bg-[#0e0e10]/80 backdrop-blur-xl border-b border-white/5 shadow-[0_20px_40px_rgba(0,0,0,0.4)] flex justify-between items-center w-full px-6 py-4">
        <Link to="/" className="text-2xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 font-headline">AlgoArena</Link>
        <div className="hidden md:flex items-center gap-8">
          <Link to="/dashboard" className="font-headline text-sm font-semibold tracking-tight text-gray-400 hover:text-white transition-colors">Dashboard</Link>
          <span className="font-headline text-sm font-semibold tracking-tight text-white border-b-2 border-blue-500 pb-1">Battles</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="text-[#85adff] text-sm font-semibold hover:underline flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">arrow_back</span> Dashboard
          </Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ChallengeRoom challenge={challenge} currentUser={user} onSubmit={handleSubmissionSubmit} timeLeft={timeLeft} />
      </main>
    </div>
  );
}
