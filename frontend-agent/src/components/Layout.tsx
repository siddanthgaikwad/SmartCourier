import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Activity, LayoutDashboard, LifeBuoy, LogOut, Package, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { AGENT_TOKEN_KEY } from '../utils/auth';

const Layout: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem(AGENT_TOKEN_KEY);
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-white selection:bg-yellow-500 selection:text-[#071a2a]">
      <nav className="sticky top-0 z-50 bg-[#071a2a] border-b border-white/5 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link to="/dashboard" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center shadow-lg">
                <Package className="w-6 h-6 text-[#071a2a]" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                Smart<span className="text-yellow-500">Courier</span>
                <span className="ml-3 hidden sm:inline text-xs font-black uppercase tracking-widest text-yellow-500 border border-yellow-500/40 rounded-full px-3 py-1">
                  Delivery Agent
                </span>
              </span>
            </Link>
            <div className="flex items-center space-x-4 sm:space-x-8">
              <Link to="/dashboard" className="flex items-center gap-2 font-medium text-gray-300 hover:text-white">
                <LayoutDashboard className="w-4 h-4" /> <span className="hidden sm:inline">My Deliveries</span>
              </Link>
              <Link to="/my-activity" className="flex items-center gap-2 font-medium text-gray-300 hover:text-white">
                <Activity className="w-4 h-4" /> <span className="hidden sm:inline">My Activity</span>
              </Link>
              <Link to="/profile" className="flex items-center gap-2 font-medium text-gray-300 hover:text-white">
                <User className="w-4 h-4" /> <span className="hidden sm:inline">Profile</span>
              </Link>
              <Link to="/contact-support" className="flex items-center gap-2 font-medium text-gray-300 hover:text-white">
                <LifeBuoy className="w-4 h-4" /> <span className="hidden sm:inline">Support</span>
              </Link>
              <button
                onClick={handleLogout}
                className="bg-yellow-500 text-[#071a2a] px-4 sm:px-6 py-2.5 rounded-xl font-bold hover:bg-yellow-400 transition-all shadow-md active:scale-95 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-grow border-t-4 border-yellow-500">
        <Outlet />
      </main>
      <footer className="bg-[#071a2a] text-gray-500 text-center py-6 text-sm font-medium">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mb-2">
          <Link to="/help-center" className="text-gray-300 hover:text-yellow-500 font-bold transition-colors">
            Help Center
          </Link>
          <Link to="/contact-support" className="text-gray-300 hover:text-yellow-500 font-bold transition-colors">
            Contact Support
          </Link>
          <Link to="/api-docs" className="text-gray-300 hover:text-yellow-500 font-bold transition-colors">
            API Docs
          </Link>
        </div>
        SmartCourier Delivery Agent Portal
      </footer>
    </div>
  );
};

export default Layout;
