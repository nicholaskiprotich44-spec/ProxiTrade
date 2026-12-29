import React, { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

const IdleTimer = ({ children }) => {
  const { logout, user } = useAuth();
  const timerRef = useRef(null);

  // ⏱️ CONFIGURATION: 45 Minutes in milliseconds
  const INACTIVITY_LIMIT = 45 * 60 * 1000; 

  const resetTimer = () => {
    // Clear the existing background countdown if user triggers telemetry
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Only set countdown if a secure user session profile is active
    if (user) {
      timerRef.current = setTimeout(() => {
        console.log("SESSION_EXPIRED: 45-minute inactivity boundary breached.");
        logout();
        window.location.href = '/login'; // Redirect to login gate
      }, INACTIVITY_LIMIT);
    }
  };

  useEffect(() => {
    // Human interaction trigger listeners
    const events = [
      'mousedown', 
      'mousemove', 
      'keypress', 
      'scroll', 
      'touchstart',
      'click'
    ];

    if (user) {
      resetTimer();
      events.forEach(event => window.addEventListener(event, resetTimer));
    }

    // Purge listeners on state cleanups
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach(event => window.removeEventListener(event, resetTimer));
    };
  }, [user]);

  return <>{children}</>;
};

export default IdleTimer;