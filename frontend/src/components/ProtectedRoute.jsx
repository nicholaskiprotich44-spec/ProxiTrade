import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, token } = useAuth();

  // 1. If not authenticated at all, redirect to login page immediately
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 2. Role-Based Access Control (RBAC) Guard
  // If the route requires specific roles, check if the current user profile qualifies
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // If they pass all verifications, render the requested page component
  return children;
};

export default ProtectedRoute;