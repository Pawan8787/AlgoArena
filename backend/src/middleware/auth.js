const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

async function getAuthUser(req) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return null;
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.error('JWT_SECRET environment variable is not set');
      return null;
    }

    const decoded = jwt.verify(token, jwtSecret);

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.id }
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      codeforcesHandle: user.codeforcesHandle
    };
  } catch (error) {
    console.error('Auth error:', error);
    return null;
  }
}

// Express middleware version of withAuth
function withAuth(req, res, next) {
  getAuthUser(req).then(user => {
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    req.user = user;
    next();
  }).catch(err => {
    console.error('Auth middleware error:', err);
    res.status(401).json({ error: 'Unauthorized' });
  });
}

module.exports = { getAuthUser, withAuth };
