import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { AGENT_TOKEN_KEY, getTokenRole } from '../utils/auth';
import LoadingSpinner from '../components/LoadingSpinner';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Email and password are required.');
      return;
    }
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      let token = response.data?.data || response.data?.token || response.data;
      if (typeof token === 'string' && token.startsWith('token: ')) {
        token = token.slice('token: '.length).trim();
      }
      if (typeof token !== 'string' || getTokenRole(token) !== 'ROLE_DELIVERY_AGENT') {
        toast.error('This portal is for delivery agents only. Customers use the customer portal; Admins use the admin portal.');
        return;
      }
      localStorage.setItem(AGENT_TOKEN_KEY, token);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (err) {
      const error = err as { response?: { status?: number; data?: { message?: string } } };
      if (!error.response) {
        toast.error('Cannot reach server. Is the backend running on port 8080?');
      } else {
        toast.error(error.response.data?.message || `Login failed (HTTP ${error.response.status}). Please verify your credentials.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex font-sans bg-white relative">
      {loading && (
        <div className="fixed inset-0 z-[100] bg-white/80 backdrop-blur-sm flex items-center justify-center">
          <LoadingSpinner message="Checking your keys..." />
        </div>
      )}
      <div className="hidden lg:flex w-1/2 bg-[#071a2a] flex-col justify-center items-center relative overflow-hidden p-12">
        <div className="relative z-10 w-full max-w-lg flex flex-col items-center text-center">
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="w-16 h-16 bg-yellow-500 rounded-2xl flex items-center justify-center">
              <Truck className="w-8 h-8 text-[#071a2a]" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tight">
              Smart<span className="text-yellow-500">Courier</span>
            </h1>
          </div>
          <p className="text-gray-300 text-lg max-w-md">
            Delivery Agent Portal — sign in to see your assigned deliveries and update their status.
          </p>
        </div>
      </div>
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 sm:p-12 lg:p-24">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-yellow-50 text-yellow-600 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-6">
              <ShieldCheck className="w-4 h-4" /> Delivery Agent Portal
            </div>
            <h2 className="text-3xl lg:text-4xl font-black text-[#071a2a] mb-3">
              Agent <span className="text-yellow-500">Sign In</span>
            </h2>
            <p className="text-gray-500 font-medium">
              Use the account your Admin created for you. There is no self-signup for agents.
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-yellow-500 focus:bg-white outline-none transition-all font-bold text-[#071a2a]"
                placeholder="agent@gmail.com"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-6 py-4 pr-12 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-yellow-500 focus:bg-white outline-none transition-all font-bold text-[#071a2a]"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-yellow-500"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-400 text-[#071a2a] font-black py-5 rounded-2xl shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-3 text-lg disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Secure Sign In'}
              {!loading && <ArrowRight className="w-6 h-6" />}
            </button>
            <div className="text-center">
              <Link to="/forgot-password" className="text-sm text-gray-400 hover:text-yellow-500 font-semibold">
                Forgot your password?
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
