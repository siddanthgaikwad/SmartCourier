import React from 'react';
import { Navigate } from 'react-router-dom';
import { getCurrentUserRole } from '../utils/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const token = localStorage.getItem('user_token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Delivery agents have their own portal (frontend-agent, :5175).
  if (getCurrentUserRole() === 'ROLE_DELIVERY_AGENT') {
    localStorage.removeItem('user_token');
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
