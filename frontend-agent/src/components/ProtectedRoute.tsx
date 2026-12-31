import React from 'react';
import { Navigate } from 'react-router-dom';
import { AGENT_TOKEN_KEY, isDeliveryAgent } from '../utils/auth';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (!isDeliveryAgent()) {
    localStorage.removeItem(AGENT_TOKEN_KEY);
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export default ProtectedRoute;
