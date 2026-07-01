const express = require('express');
const prisma = require('../lib/prisma');
const { withAuth } = require('../middleware/auth');
const { z } = require('zod');
const { emitChallengeEnd, emitTimerUpdate } = require('../lib/socket');

const router = express.Router();

// Validation schemas using zod for input validation before processing requests. This ensures that we have the expected data format and values, improving reliability and security of our API endpoints.
const createChallengeSchema = z.object({
  difficultyMin: z.number().min(800).max(3500),
  difficultyMax: z.number().min(800).max(3500),
  problemCount: z.number().min(1).max(10),
  durationMinutes: z.number().min(15).max(180)
});

const joinChallengeSchema = z.object({
  code: z.string().min(1).max(10)
});

const submissionSchema = z.object({
  problemId: z.string(),
  submissionId: z.number()
});

// Helper function to generate a unique code
function generateUniqueCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Function to verify submission with Codeforces API
async function verifyCodeforcesSubmission(submissionId, problemId, userId, challengeId) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { codeforcesHandle: true }
    });

    if (!user || !user.codeforcesHandle) {
      throw new Error('User not found or missing Codeforces handle');
    }

    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      select: { contestId: true, index: true }
    });

    if (!problem) {
      throw new Error('Problem not found');
    }

    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
      select: { startTime: true, status: true }
    });

    if (!challenge) throw new Error('Challenge not found');
    if (challenge.status !== 'IN_PROGRESS') throw new Error('Challenge is not in progress');
    if (!challenge.startTime) throw new Error('Challenge has not started yet');

    const startTime = new Date(challenge.startTime);

    const response = await fetch(`https://codeforces.com/api/user.status?handle=${user.codeforcesHandle}&count=30`);
    if (!response.ok) throw new Error('Failed to fetch submissions from Codeforces');

    const data = await response.json();
    if (data.status !== 'OK') throw new Error('Codeforces API error: ' + data.comment);

    const submission = data.result.find((sub) => sub.id === submissionId);
    if (!submission) throw new Error('Submission not found on Codeforces');

    if (submission.problem.contestId !== problem.contestId ||
        submission.problem.index !== problem.index) {
      throw new Error('Submission is for a different problem');
    }

    if (submission.author.members[0].handle.toLowerCase() !== user.codeforcesHandle.toLowerCase()) {
      throw new Error('Submission is not from your Codeforces handle');
    }

    const submissionTime = new Date(submission.creationTimeSeconds * 1000);
    if (submissionTime < startTime) {
      throw new Error('Submission was made before the challenge started');
    }

    if (submission.verdict !== 'OK') {
      throw new Error(`Submission verdict is ${submission.verdict}, not OK`);
    }

    return { valid: true, submissionTime, verdict: submission.verdict };
  } catch (error) {
    console.error('Verification error:', error);
    return { valid: false, error: error instanceof Error ? error.message : 'Verification failed' };
  }
}

// GET /api/challenges - list user challenges
router.get('/', withAuth, async (req, res) => {
  try {
    const challenges = await prisma.challenge.findMany({
      where: {
        OR: [
          { createdById: req.user.id },
          { joinedById: req.user.id }
        ]
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ challenges });
  } catch (error) {
    console.error('Fetch challenges error:', error);
    res.status(500).json({ error: 'Failed to fetch challenges' });
  }
});

// POST /api/challenges - create challenge
router.post('/', withAuth, async (req, res) => {
  try {
    const validation = createChallengeSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: 'Invalid input', details: validation.error.format() });
    }

    const { difficultyMin, difficultyMax, problemCount, durationMinutes } = req.body;
    const code = generateUniqueCode();

    const challenge = await prisma.challenge.create({
      data: {
        code,
        difficultyMin,
        difficultyMax,
        problemCount,
        durationMinutes,
        createdById: req.user.id,
        status: 'WAITING'
      }
    });

    res.status(201).json({ message: 'Challenge created successfully', challenge });
  } catch (error) {
    console.error('Challenge creation error:', error);
    res.status(500).json({ error: 'Failed to create challenge' });
  }
});

// POST /api/challenges/join - join by code
router.post('/join', withAuth, async (req, res) => {
  try {
    const validation = joinChallengeSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: 'Invalid input', details: validation.error.format() });
    }

    const { code } = req.body;

    const challenge = await prisma.challenge.findUnique({
      where: { code },
      include: {
        createdBy: { select: { id: true, email: true, codeforcesHandle: true } }
      }
    });

    if (!challenge) return res.status(404).json({ error: 'Challenge not found' });
    if (challenge.status !== 'WAITING') return res.status(400).json({ error: 'This challenge has already started or finished' });
    if (challenge.createdById === req.user.id) return res.status(400).json({ error: 'You cannot join your own challenge' });
    if (challenge.joinedById) return res.status(400).json({ error: 'This challenge is already full' });

    const updatedChallenge = await prisma.challenge.update({
      where: { id: challenge.id },
      data: { joinedById: req.user.id },
      include: {
        createdBy: { select: { id: true, email: true, codeforcesHandle: true } },
        joinedBy: { select: { id: true, email: true, codeforcesHandle: true } },
        problems: true
      }
    });

    res.json({ message: 'Challenge joined successfully', challenge: updatedChallenge });
  } catch (error) {
    console.error('Join challenge error:', error);
    res.status(500).json({ error: 'Failed to join challenge' });
  }
});

// GET /api/challenges/:id - get challenge details
router.get('/:id', withAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, email: true, codeforcesHandle: true } },
        joinedBy: { select: { id: true, email: true, codeforcesHandle: true } },
        winner: { select: { id: true, email: true, codeforcesHandle: true } },
        problems: true,
        submissions: true
      }
    });

    if (!challenge) return res.status(404).json({ error: 'Challenge not found' });

    if (challenge.createdById !== req.user.id && challenge.joinedById !== req.user.id) {
      return res.status(403).json({ error: 'You do not have permission to view this challenge' });
    }

    const serverCurrentTime = new Date();
    let timeLeft = null;

    if (challenge.status === 'IN_PROGRESS' && challenge.startTime && challenge.durationMinutes) {
      const endTimeMs = new Date(challenge.startTime).getTime() + (challenge.durationMinutes * 60 * 1000);
      const currentTimeMs = serverCurrentTime.getTime();
      timeLeft = Math.max(0, Math.floor((endTimeMs - currentTimeMs) / 1000));

      if (timeLeft === 0 && challenge.status === 'IN_PROGRESS') {
        await prisma.challenge.update({
          where: { id },
          data: { status: 'FINISHED', endTime: serverCurrentTime }
        });
        await emitChallengeEnd(id);
      }
    }

    res.json({ challenge, timeLeft, serverTime: serverCurrentTime.toISOString() });
  } catch (error) {
    console.error('Error fetching challenge:', error);
    res.status(500).json({ error: 'Failed to fetch challenge' });
  }
});

// PUT /api/challenges/:id - update challenge status
router.put('/:id', withAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['WAITING', 'IN_PROGRESS', 'FINISHED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const challenge = await prisma.challenge.findUnique({ where: { id } });
    if (!challenge) return res.status(404).json({ error: 'Challenge not found' });
    if (challenge.createdById !== req.user.id) {
      return res.status(403).json({ error: 'You do not have permission to update this challenge' });
    }

    let updateData = { status };

    if (status === 'IN_PROGRESS' && !challenge.startTime) {
      const startTime = new Date();
      updateData.startTime = startTime;

      if (challenge.durationMinutes) {
        const durationMs = challenge.durationMinutes * 60 * 1000;

        setTimeout(async () => {
          try {
            const currentChallenge = await prisma.challenge.findUnique({
              where: { id }, select: { status: true }
            });

            if (currentChallenge?.status === 'IN_PROGRESS') {
              const submissions = await prisma.submission.findMany({
                where: { challengeId: id }, orderBy: { submissionTime: 'asc' }
              });

              const userScores = new Map();
              submissions.forEach(sub => {
                if (sub.verdict === 'OK') {
                  const currentScore = userScores.get(sub.userId) || 0;
                  userScores.set(sub.userId, currentScore + 1);
                }
              });

              let winnerId = null;
              let highestScore = 0;
              for (const [userId, score] of userScores.entries()) {
                if (score > highestScore) {
                  highestScore = score;
                  winnerId = userId;
                }
              }

              await prisma.challenge.update({
                where: { id },
                data: { status: 'FINISHED', endTime: new Date(), winnerId }
              });

              await emitChallengeEnd(id);
            }
          } catch (error) {
            console.error('Error ending challenge:', error);
          }
        }, durationMs);

        const tickInterval = setInterval(async () => {
          try {
            const currentChallenge = await prisma.challenge.findUnique({
              where: { id }, select: { status: true, startTime: true, durationMinutes: true }
            });

            if (currentChallenge?.status !== 'IN_PROGRESS') {
              clearInterval(tickInterval);
              return;
            }

            if (currentChallenge.startTime && currentChallenge.durationMinutes) {
              const endTimeMs = new Date(currentChallenge.startTime).getTime() +
                (currentChallenge.durationMinutes * 60 * 1000);
              const timeLeft = Math.max(0, Math.floor((endTimeMs - Date.now()) / 1000));
              emitTimerUpdate(id, timeLeft);
              if (timeLeft <= 0) clearInterval(tickInterval);
            }
          } catch (error) {
            console.error('Error in timer tick:', error);
          }
        }, 60000);
      }
    } else if (status === 'FINISHED' && !challenge.endTime) {
      updateData.endTime = new Date();

      const submissions = await prisma.submission.findMany({
        where: { challengeId: id }, orderBy: { submissionTime: 'asc' }
      });

      const problemFirstSolvers = new Map();
      const processedProblems = new Set();

      submissions.forEach(sub => {
        if (sub.verdict === 'OK' && !processedProblems.has(sub.problemId)) {
          processedProblems.add(sub.problemId);
          if (!problemFirstSolvers.has(sub.userId)) {
            problemFirstSolvers.set(sub.userId, new Set());
          }
          problemFirstSolvers.get(sub.userId)?.add(sub.problemId);
        }
      });

      let winnerId = null;
      let highestScore = 0;

      for (const [userId, problems] of problemFirstSolvers.entries()) {
        if (problems.size > highestScore) {
          highestScore = problems.size;
          winnerId = userId;
        } else if (problems.size === highestScore && winnerId) {
          const user1Last = submissions.filter(s => s.userId === winnerId)
            .sort((a, b) => new Date(b.submissionTime).getTime() - new Date(a.submissionTime).getTime())[0];
          const user2Last = submissions.filter(s => s.userId === userId)
            .sort((a, b) => new Date(b.submissionTime).getTime() - new Date(a.submissionTime).getTime())[0];

          if (user1Last && user2Last) {
            if (new Date(user2Last.submissionTime) < new Date(user1Last.submissionTime)) {
              winnerId = userId;
            }
          }
        }
      }

      updateData.winnerId = winnerId;
      setTimeout(() => emitChallengeEnd(id), 100);
    }

    const updatedChallenge = await prisma.challenge.update({
      where: { id },
      data: updateData,
      include: {
        createdBy: { select: { id: true, email: true, codeforcesHandle: true } },
        joinedBy: { select: { id: true, email: true, codeforcesHandle: true } },
        winner: { select: { id: true, email: true, codeforcesHandle: true } },
        problems: true,
        submissions: true
      }
    });

    res.json({ message: 'Challenge updated successfully', challenge: updatedChallenge });
  } catch (error) {
    console.error('Error updating challenge:', error);
    res.status(500).json({ error: 'Failed to update challenge' });
  }
});

// POST /api/challenges/:id/start - start challenge
router.post('/:id/start', withAuth, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Challenge start requested by user: ${req.user.id} for challenge: ${id}`);

    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        problems: true,
        joinedBy: { select: { id: true, email: true, codeforcesHandle: true } }
      }
    });

    if (!challenge) return res.status(404).json({ error: 'Challenge not found' });
    if (challenge.createdById !== req.user.id) {
      return res.status(403).json({ error: 'Only the challenge creator can start the challenge' });
    }
    if (challenge.status !== 'WAITING') {
      return res.status(400).json({ error: 'Challenge has already started or finished' });
    }
    if (!challenge.joinedBy) {
      return res.status(400).json({ error: 'Cannot start challenge without an opponent' });
    }

    // Fetch problems if needed
    if (challenge.problems.length === 0) {
      const token = req.headers.authorization;

      const problemResponse = await fetch(
        `http://localhost:${process.env.PORT || 5000}/api/codeforces/problems?minRating=${challenge.difficultyMin}&maxRating=${challenge.difficultyMax}&count=${challenge.problemCount}`,
        { headers: { 'Authorization': token || '' } }
      );

      if (!problemResponse.ok) {
        const errorData = await problemResponse.json();
        console.error('Failed to fetch problems:', errorData);
        return res.status(502).json({ error: errorData.error || 'Failed to fetch problems' });
      }

      const problemData = await problemResponse.json();

      for (const problem of problemData.problems) {
        await prisma.problem.create({
          data: {
            challengeId: id,
            contestId: problem.contestId,
            index: problem.index,
            title: problem.name
          }
        });
      }
    }

    const startTime = new Date();
    const updatedChallenge = await prisma.challenge.update({
      where: { id },
      data: { status: 'IN_PROGRESS', startTime },
      include: {
        createdBy: { select: { id: true, email: true, codeforcesHandle: true } },
        joinedBy: { select: { id: true, email: true, codeforcesHandle: true } },
        problems: true,
        submissions: true
      }
    });

    const durationMs = challenge.durationMinutes * 60 * 1000;

    setTimeout(async () => {
      try {
        const currentChallenge = await prisma.challenge.findUnique({
          where: { id }, select: { status: true }
        });

        if (currentChallenge?.status === 'IN_PROGRESS') {
          await prisma.challenge.update({
            where: { id },
            data: { status: 'FINISHED', endTime: new Date() }
          });
        }
      } catch (error) {
        console.error('Error ending challenge:', error);
      }
    }, durationMs);

    const tickInterval = setInterval(async () => {
      try {
        const currentChallenge = await prisma.challenge.findUnique({
          where: { id }, select: { status: true, startTime: true, durationMinutes: true }
        });

        if (currentChallenge?.status !== 'IN_PROGRESS') {
          clearInterval(tickInterval);
          return;
        }

        if (currentChallenge.startTime && currentChallenge.durationMinutes) {
          const endTimeMs = new Date(currentChallenge.startTime).getTime() +
            (currentChallenge.durationMinutes * 60 * 1000);
          const timeLeft = Math.max(0, Math.floor((endTimeMs - Date.now()) / 1000));
          emitTimerUpdate(id, timeLeft);
          if (timeLeft <= 0) clearInterval(tickInterval);
        }
      } catch (error) {
        console.error('Error in timer tick:', error);
      }
    }, 10000);

    res.json({ message: 'Challenge started successfully', challenge: updatedChallenge });
  } catch (error) {
    console.error('Error starting challenge:', error);
    res.status(500).json({ error: 'Failed to start challenge' });
  }
});

// POST /api/challenges/:id/submissions - submit solution
router.post('/:id/submissions', withAuth, async (req, res) => {
  try {
    const challengeId = req.params.id;

    const validation = submissionSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: 'Invalid input', details: validation.error.format() });
    }

    const { problemId, submissionId } = req.body;

    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
      include: { problems: true }
    });

    if (!challenge) return res.status(404).json({ error: 'Challenge not found' });

    if (challenge.createdById !== req.user.id && challenge.joinedById !== req.user.id) {
      return res.status(403).json({ error: 'You are not a participant in this challenge' });
    }

    if (challenge.status !== 'IN_PROGRESS') {
      return res.status(400).json({ error: 'Challenge is not in progress' });
    }

    if (!challenge.problems.some(p => p.id === problemId)) {
      return res.status(400).json({ error: 'Problem does not belong to this challenge' });
    }

    const existingSubmission = await prisma.submission.findFirst({
      where: { problemId, userId: req.user.id, verdict: 'OK' }
    });

    if (existingSubmission) {
      return res.status(400).json({ error: 'You have already solved this problem' });
    }

    const verification = await verifyCodeforcesSubmission(submissionId, problemId, req.user.id, challengeId);

    if (!verification.valid) {
      return res.status(400).json({ error: verification.error || 'Invalid submission' });
    }

    const submission = await prisma.submission.create({
      data: {
        problemId,
        challengeId,
        userId: req.user.id,
        submissionId,
        submissionTime: verification.submissionTime,
        verdict: verification.verdict
      }
    });

    // Check if all problems solved
    const userSolvedProblems = await prisma.submission.count({
      where: { challengeId, userId: req.user.id, verdict: 'OK' }
    });

    if (userSolvedProblems === challenge.problems.length) {
      let shouldEndChallenge = challenge.createdById === req.user.id;

      if (!shouldEndChallenge && challenge.joinedById) {
        const opponentSolvedProblems = await prisma.submission.count({
          where: { challengeId, userId: challenge.joinedById, verdict: 'OK' }
        });
        shouldEndChallenge = opponentSolvedProblems === challenge.problems.length;
      }

      if (shouldEndChallenge) {
        let winnerId = null;

        if (challenge.joinedById) {
          const allSubmissions = await prisma.submission.findMany({
            where: { challengeId, verdict: 'OK' },
            orderBy: { submissionTime: 'asc' }
          });

          const scoreMap = new Map();
          challenge.problems.forEach(problem => {
            const firstToSolve = allSubmissions.find(s => s.problemId === problem.id);
            if (firstToSolve) {
              const currentScore = scoreMap.get(firstToSolve.userId) || 0;
              scoreMap.set(firstToSolve.userId, currentScore + 1);
            }
          });

          const creatorScore = scoreMap.get(challenge.createdById) || 0;
          const opponentScore = scoreMap.get(challenge.joinedById) || 0;

          if (creatorScore > opponentScore) {
            winnerId = challenge.createdById;
          } else if (opponentScore > creatorScore) {
            winnerId = challenge.joinedById;
          } else {
            const userLastSub = allSubmissions
              .filter(s => s.userId === req.user.id)
              .sort((a, b) => new Date(b.submissionTime).getTime() - new Date(a.submissionTime).getTime())[0];
            const opponentLastSub = allSubmissions
              .filter(s => s.userId === challenge.joinedById)
              .sort((a, b) => new Date(b.submissionTime).getTime() - new Date(a.submissionTime).getTime())[0];

            if (userLastSub && opponentLastSub) {
              winnerId = new Date(userLastSub.submissionTime) < new Date(opponentLastSub.submissionTime)
                ? req.user.id : challenge.joinedById;
            }
          }
        } else {
          winnerId = req.user.id;
        }

        await prisma.challenge.update({
          where: { id: challengeId },
          data: { status: 'FINISHED', endTime: new Date(), winnerId }
        });

        await emitChallengeEnd(challengeId);
      }
    }

    res.json({
      message: 'Submission successful',
      submission,
      problemSolved: { userId: req.user.id, problemId, time: verification.submissionTime }
    });
  } catch (error) {
    console.error('Submission error:', error);
    res.status(500).json({ error: 'Failed to submit solution' });
  }
});

module.exports = router;
