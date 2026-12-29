import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Sends signed-out visitors to the sign-in page, then brings them back to the page they asked for.
const RequireAuth = ({ children, reason = 'Please sign in to continue.' }) => {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location, reason }} />;
  return children;
};

export default RequireAuth;
