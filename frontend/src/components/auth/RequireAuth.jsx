import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import toast from 'react-hot-toast';

export default function RequireAuth({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-brand-blue-500/20 border-t-brand-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  // 1. Unauthenticated users must login
  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // 2. Strict Role-Based Authorization
  if (allowedRoles && Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const userRole = user?.role || (user?.email?.toLowerCase().includes('mentor') ? 'mentor' : 'student');
    if (!allowedRoles.includes(userRole)) {
      toast.error(
        `Access Restricted: This section is for authorized ${allowedRoles.join(', ')} accounts only.`,
        { id: 'role-restricted-toast' }
      );
      // Redirect to their own role-specific dashboard
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
}
