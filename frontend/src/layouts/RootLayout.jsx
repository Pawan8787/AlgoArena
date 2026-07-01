import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { SocketProvider } from '../lib/socket-context.jsx';
import { ToastProvider } from '../lib/toast-context.jsx';

export default function RootLayout() {
  const [userId, setUserId] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    let storedUserId = '';

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        storedUserId = user.id || '';
      } catch (e) {
        console.error('Error parsing user data:', e);
      }
    }

    setUserId(storedUserId);

    const handleStorageChange = () => {
      const newStoredUser = localStorage.getItem('user');
      let newUserId = '';

      if (newStoredUser) {
        try {
          const user = JSON.parse(newStoredUser);
          newUserId = user.id || '';
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }

      if (newUserId !== userId) {
        setUserId(newUserId);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [userId]);

  if (!userId) {
    return (
      <ToastProvider>
        <Outlet />
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <SocketProvider userId={userId}>
        <Outlet />
      </SocketProvider>
    </ToastProvider>
  );
}
