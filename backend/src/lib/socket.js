const prisma = require('./prisma');

// User-to-challenge room mapping for easy access
const userRooms = new Map();

let io = null;

const setSocketIO = (socketIOInstance) => {
  io = socketIOInstance;
};

const getSocketIO = () => io;

// Function to emit timer updates to a challenge room
const emitTimerUpdate = (challengeId, timeLeft) => {
  if (io) {
    io.to(challengeId).emit('timerTick', {
      timeLeft,
      serverTime: new Date().toISOString()
    });
  }
};

// Function to end a challenge and notify all participants
const emitChallengeEnd = async (challengeId) => {
  try {
    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
      include: {
        winner: {
          select: {
            id: true,
            email: true,
            codeforcesHandle: true
          }
        }
      }
    });

    if (!challenge) {
      console.error('Challenge not found when ending:', challengeId);
      return;
    }

    if (io) {
      io.to(challengeId).emit('endChallenge', {
        winner: challenge.winner,
        endTime: challenge.endTime,
        serverTime: new Date().toISOString()
      });
    }
  } catch (error) {
    console.error('Error emitting challenge end:', error);
  }
};

module.exports = {
  userRooms,
  setSocketIO,
  getSocketIO,
  emitTimerUpdate,
  emitChallengeEnd
};
