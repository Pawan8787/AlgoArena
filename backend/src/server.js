const { createServer } = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const { setSocketIO } = require('./lib/socket');
const prisma = require('./lib/prisma');

// Import routes
const authRoutes = require('./routes/auth');
const challengeRoutes = require('./routes/challenges');
const codeforcesRoutes = require('./routes/codeforces');

const app = express();
const server = createServer(app);

// Middleware
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:3000'
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/codeforces', codeforcesRoutes);

// Socket.IO setup
const io = new Server(server, {
  path: '/api/socket',
  addTrailingSlash: false,
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST']
  }
});

// Store the io instance for use in other modules
setSocketIO(io);

// Socket event handlers
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  const userId = socket.handshake.auth.userId;
  if (userId) {
    socket.data.userId = userId;
  }

  socket.on('joinRoom', async (challengeCode) => {
    if (!socket.data.userId) {
      socket.emit('error', 'User not authenticated');
      return;
    }

    try {
      const challenge = await prisma.challenge.findUnique({
        where: { code: challengeCode },
        select: { id: true }
      });

      if (!challenge) {
        socket.emit('error', 'Challenge not found');
        return;
      }

      socket.data.challengeId = challenge.id;
      socket.join(challenge.id);
      console.log(`User ${socket.data.userId} joined challenge ${challenge.id}`);
      socket.to(challenge.id).emit('userJoined', { userId: socket.data.userId });
    } catch (error) {
      console.error('Error joining room:', error);
      socket.emit('error', 'Failed to join challenge room');
    }
  });

  socket.on('markSolved', (problemId) => {
    const challengeId = socket.data.challengeId;

    if (!socket.data.userId || !challengeId) {
      socket.emit('error', 'Not in a challenge room');
      return;
    }

    io.to(challengeId).emit('solvedUpdate', {
      userId: socket.data.userId,
      problemId,
      time: new Date(),
      serverTime: new Date().toISOString()
    });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Start the server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`> Backend ready on http://localhost:${PORT}`);
});
