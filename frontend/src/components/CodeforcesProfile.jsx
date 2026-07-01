import { useState, useEffect } from 'react';
import { apiUrl } from '../lib/api.js';

export default function CodeforcesProfile() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { setError('Not authenticated'); setLoading(false); return; }

        const response = await fetch(apiUrl('/api/codeforces/user'), {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch Codeforces data');
        }

        const data = await response.json();
        setUserData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Error fetching Codeforces user data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const getRankLabel = (rating) => {
    if (!rating) return 'Unrated';
    if (rating < 1200) return 'Newbie';
    if (rating < 1400) return 'Pupil';
    if (rating < 1600) return 'Specialist';
    if (rating < 1900) return 'Expert';
    if (rating < 2100) return 'Candidate Master';
    if (rating < 2400) return 'Master';
    if (rating < 2600) return 'International Master';
    if (rating < 3000) return 'Grandmaster';
    return 'Legendary Grandmaster';
  };

  if (loading) return (
    <div className="glass-panel p-6 rounded-2xl animate-pulse">
      <div className="flex flex-col items-center">
        <div className="w-24 h-24 rounded-full bg-[#262528] mb-4"></div>
        <div className="h-5 bg-[#262528] rounded w-1/2 mb-2"></div>
        <div className="h-4 bg-[#262528] rounded w-1/3 mb-6"></div>
        <div className="w-full space-y-3">
          <div className="h-12 bg-[#131315] rounded"></div>
          <div className="h-12 bg-[#131315] rounded"></div>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="glass-panel p-6 rounded-2xl">
      <h3 className="text-sm font-headline font-bold text-[#adaaad] uppercase tracking-widest mb-3 flex items-center gap-2">
        <span className="material-symbols-outlined text-[#85adff] text-lg">person</span>
        Codeforces Profile
      </h3>
      <div className="p-4 bg-[#9f0519]/10 border border-[#ff716c]/20 rounded-xl text-[#ff716c] text-sm">{error}</div>
    </div>
  );

  if (!userData) return (
    <div className="glass-panel p-6 rounded-2xl">
      <h3 className="text-sm font-headline font-bold text-[#adaaad] uppercase tracking-widest mb-3">Codeforces Profile</h3>
      <p className="text-[#adaaad] text-sm">No data available</p>
    </div>
  );

  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col items-center text-center relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#c180ff]/10 blur-3xl rounded-full"></div>

      {/* Avatar with gradient ring */}
      <div className="relative mb-4">
        <div className="w-24 h-24 rounded-full p-1 velocity-gradient">
          <div className="w-full h-full rounded-full bg-[#262528] overflow-hidden">
            <img
              src={userData.avatar || 'https://userpic.codeforces.org/no-avatar.jpg'}
              alt={`${userData.handle}'s avatar`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Name & Rank */}
      <h2 className="text-xl font-headline font-extrabold text-[#f9f5f8]">
        <a href={`https://codeforces.com/profile/${userData.handle}`} target="_blank" rel="noopener noreferrer" className="hover:text-[#85adff] transition-colors">
          {userData.handle}
        </a>
      </h2>
      <div className="mt-1 mb-6">
        <span className="text-[#c180ff] font-headline font-bold text-lg tracking-tight capitalize">{userData.rank || getRankLabel(userData.rating)}</span>
        <p className="text-[#adaaad] text-xs uppercase tracking-widest font-semibold">Codeforces Rating</p>
      </div>

      {/* Stats Grid */}
      <div className="w-full grid grid-cols-1 gap-3">
        <div className="bg-[#131315] p-3 rounded-xl flex justify-between items-center">
          <span className="text-[#adaaad] text-sm">Rating</span>
          <span className="text-[#f9f5f8] font-headline font-bold">
            {userData.rating || 'N/A'}
            {userData.rankChange !== 0 && userData.rankChange !== undefined && (
              <span className={`ml-2 text-xs ${userData.rankChange > 0 ? 'text-green-400' : 'text-[#ff716c]'}`}>
                {userData.rankChange > 0 ? '+' : ''}{userData.rankChange}
              </span>
            )}
          </span>
        </div>
        <div className="bg-[#131315] p-3 rounded-xl flex justify-between items-center">
          <span className="text-[#adaaad] text-sm">Max Rating</span>
          <span className="text-[#ff716c] font-headline font-bold">
            {userData.maxRating || 'N/A'}
            {userData.maxRank && <span className="ml-2 text-xs text-[#adaaad] capitalize">({userData.maxRank})</span>}
          </span>
        </div>
        <div className="bg-[#131315] p-3 rounded-xl flex justify-between items-center">
          <span className="text-[#adaaad] text-sm">Contests</span>
          <span className="text-[#85adff] font-headline font-bold">{userData.contestCount || 0}</span>
        </div>
      </div>

      {/* Recent Performance Mini-Chart */}
      {userData.ratingHistory && userData.ratingHistory.length > 0 && (
        <>
          <div className="w-full mt-6 h-[2px] bg-[#48474a]/20"></div>
          <div className="w-full mt-6 text-left">
            <h3 className="text-xs font-bold text-[#adaaad] uppercase tracking-widest mb-3">Recent Contests</h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {userData.ratingHistory.map((contest) => (
                <div key={`${contest.contestId}-${contest.date}`} className="flex justify-between items-center text-xs">
                  <a href={`https://codeforces.com/contest/${contest.contestId}`} target="_blank" rel="noopener noreferrer"
                    className="text-[#adaaad] hover:text-[#85adff] truncate max-w-[160px]">
                    {contest.contestName}
                  </a>
                  <span className={`font-bold ${contest.newRating > contest.oldRating ? 'text-green-400' : contest.newRating < contest.oldRating ? 'text-[#ff716c]' : 'text-[#adaaad]'}`}>
                    {contest.newRating - contest.oldRating > 0 ? '+' : ''}{contest.newRating - contest.oldRating}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* View Full Profile */}
      <div className="mt-4">
        <a href={`https://codeforces.com/profile/${userData.handle}`} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center text-xs font-semibold text-[#85adff] hover:underline">
          View Full Profile
          <span className="material-symbols-outlined text-sm ml-1">open_in_new</span>
        </a>
      </div>
    </div>
  );
}
