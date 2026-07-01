import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API_URL } from './api.js';

const SocketContext = createContext({
  socket: null,
  isConnected: false,
  joinChallengeRoom: () => {},
  markProblemSolved: () => {},
  timeLeft: null,
  solvedProblems: new Map(),
  challengeEnded: false,
  winner: null,
  timeDiff: 0
});

export function SocketProvider({ children, userId }) {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [solvedProblems, setSolvedProblems] = useState(new Map());
  const [challengeEnded, setChallengeEnded] = useState(false);
  const [winner, setWinner] = useState(null);
  const [timeDiff, setTimeDiff] = useState(0);

  useEffect(() => {
    if (!userId) return;

    const socketInstance = io(API_URL || undefined, {
      path: '/api/socket',
      auth: { userId }
    });

    socketInstance.on('connect', () => {
      console.log('Socket connected:', socketInstance.id);
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    socketInstance.on('error', (error) => {
      console.error('Socket error:', error);
    });

    socketInstance.on('timerTick', (data) => {
      setTimeLeft(data.timeLeft);
      if (data.serverTime) {
        const serverTime = new Date(data.serverTime).getTime();
        const clientTime = Date.now();
        setTimeDiff(serverTime - clientTime);
      }
    });

    socketInstance.on('solvedUpdate', (data) => {
      setSolvedProblems((prevSolved) => {
        const newSolved = new Map(prevSolved);
        newSolved.set(data.problemId, {
          userId: data.userId,
          time: new Date(data.time)
        });
        return newSolved;
      });

      if (data.serverTime) {
        const serverTime = new Date(data.serverTime).getTime();
        const clientTime = Date.now();
        setTimeDiff(serverTime - clientTime);
      }
    });

    socketInstance.on('endChallenge', (data) => {
      setChallengeEnded(true);
      setWinner(data.winner);

      if (data.serverTime) {
        const serverTime = new Date(data.serverTime).getTime();
        const clientTime = Date.now();
        setTimeDiff(serverTime - clientTime);
      }
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [userId]);

  const joinChallengeRoom = (challengeCode) => {
    if (socket && isConnected) {
      socket.emit('joinRoom', challengeCode);
    }
  };

  const markProblemSolved = (problemId) => {
    if (socket && isConnected) {
      socket.emit('markSolved', problemId);
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        joinChallengeRoom,
        markProblemSolved,
        timeLeft,
        solvedProblems,
        challengeEnded,
        winner,
        timeDiff
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
