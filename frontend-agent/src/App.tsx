import React from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import MyActivity from './pages/MyActivity';
import Profile from './pages/Profile';
import HelpCenter from './pages/HelpCenter';
import ContactSupport from './pages/ContactSupport';
import ApiDocs from './pages/ApiDocs';

const App: React.FC = () => (
  <>
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#ffffff',
          color: '#071a2a',
          fontWeight: '600',
          borderRadius: '12px',
          border: '2px solid #EAB308',
          padding: '16px 24px',
        },
      }}
    />
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="my-activity" element={<MyActivity />} />
          <Route path="profile" element={<Profile />} />
          <Route path="help-center" element={<HelpCenter />} />
          <Route path="contact-support" element={<ContactSupport />} />
          <Route path="api-docs" element={<ApiDocs />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </Router>
  </>
);

export default App;
