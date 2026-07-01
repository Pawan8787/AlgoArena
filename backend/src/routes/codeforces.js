const express = require('express');
const prisma = require('../lib/prisma');
const { withAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/codeforces/problems
router.get('/problems', withAuth, async (req, res) => {
  try {
    const minRating = parseInt(req.query.minRating || '800');
    const maxRating = parseInt(req.query.maxRating || '3500');
    const count = parseInt(req.query.count || '5');

    if (isNaN(minRating) || isNaN(maxRating) || isNaN(count) ||
        minRating < 800 || maxRating > 3500 || count < 1 || count > 10) {
      return res.status(400).json({ error: 'Invalid parameters' });
    }

    const response = await fetch('https://codeforces.com/api/problemset.problems');
    if (!response.ok) {
      return res.status(502).json({ error: 'Failed to fetch problems from Codeforces' });
    }

    const data = await response.json();
    if (data.status !== 'OK') {
      return res.status(502).json({ error: data.comment || 'Codeforces API error' });
    }

    const filteredProblems = data.result.problems.filter((problem) => {
      return problem.rating && problem.rating >= minRating && problem.rating <= maxRating;
    });

    if (filteredProblems.length === 0) {
      return res.status(404).json({ error: 'No problems found in the specified rating range' });
    }

    const shuffledProblems = [...filteredProblems].sort(() => Math.random() - 0.5);
    const selectedProblems = shuffledProblems.slice(0, count);

    const formattedProblems = selectedProblems.map((problem) => ({
      contestId: problem.contestId,
      index: problem.index,
      name: problem.name,
      rating: problem.rating,
      tags: problem.tags
    }));

    res.json({ problems: formattedProblems });
  } catch (error) {
    console.error('Error fetching Codeforces problems:', error);
    res.status(500).json({ error: 'Failed to fetch problems' });
  }
});

// GET /api/codeforces/user
router.get('/user', withAuth, async (req, res) => {
  try {
    const userData = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { codeforcesHandle: true }
    });

    if (!userData || !userData.codeforcesHandle) {
      return res.status(404).json({ error: 'Codeforces handle not found for user' });
    }

    const handle = userData.codeforcesHandle;

    const userInfoResponse = await fetch(`https://codeforces.com/api/user.info?handles=${handle}`);
    if (!userInfoResponse.ok) {
      return res.status(502).json({ error: 'Failed to fetch user info from Codeforces' });
    }

    const userInfoData = await userInfoResponse.json();
    if (userInfoData.status !== 'OK') {
      return res.status(502).json({ error: userInfoData.comment || 'Codeforces API error' });
    }

    const ratingResponse = await fetch(`https://codeforces.com/api/user.rating?handle=${handle}`);
    if (!ratingResponse.ok) {
      return res.status(502).json({ error: 'Failed to fetch rating history from Codeforces' });
    }

    const ratingData = await ratingResponse.json();
    if (ratingData.status !== 'OK') {
      return res.status(502).json({ error: ratingData.comment || 'Codeforces API error' });
    }

    const userInfo = userInfoData.result[0];
    const ratingHistory = ratingData.result;
    const currentRating = userInfo.rating || 0;
    const maxRating = userInfo.maxRating || 0;
    const contestCount = ratingHistory.length;
    const lastContestDate = contestCount > 0
      ? new Date(ratingHistory[contestCount - 1].ratingUpdateTimeSeconds * 1000).toISOString()
      : null;

    const rankChange = contestCount >= 2
      ? ratingHistory[contestCount - 1].newRating - ratingHistory[contestCount - 2].newRating
      : 0;

    res.json({
      handle: userInfo.handle,
      rating: currentRating,
      maxRating: maxRating,
      rank: userInfo.rank,
      maxRank: userInfo.maxRank,
      titlePhoto: userInfo.titlePhoto,
      avatar: userInfo.avatar,
      contestCount,
      lastContestDate,
      rankChange,
      ratingHistory: ratingHistory.map((contest) => ({
        contestId: contest.contestId,
        contestName: contest.contestName,
        rank: contest.rank,
        oldRating: contest.oldRating,
        newRating: contest.newRating,
        date: new Date(contest.ratingUpdateTimeSeconds * 1000).toISOString()
      })).slice(-5)
    });
  } catch (error) {
    console.error('Error fetching Codeforces user data:', error);
    res.status(500).json({ error: 'Failed to fetch user data' });
  }
});

module.exports = router;
