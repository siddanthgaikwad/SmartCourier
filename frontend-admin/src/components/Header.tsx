import { Bell } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Format pathname to display as title
  const getTitle = () => {
    const path = location.pathname.split('/')[1];
    if (!path) return 'Dashboard';
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  return (
    <header className="bg-white h-16 flex items-center justify-between px-6 shadow-sm border-b border-gray-200 z-10">
      <div className="flex items-center">
        <h2 className="text-xl font-semibold text-blue-900">{getTitle()}</h2>
      </div>
      <div className="flex items-center space-x-4">
        <button
          type="button"
          aria-label="View recent activity"
          title="Recent activity"
          onClick={() => navigate('/activity')}
          className="p-2 text-gray-500 hover:text-blue-900 transition-colors rounded-full hover:bg-gray-100 cursor-pointer"
        >
          <Bell className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label="Open your profile"
          title="Profile"
          onClick={() => navigate('/profile')}
          className="flex items-center space-x-2 cursor-pointer"
        >
          <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-blue-900 font-bold shadow-md">
            A
          </div>
          <span className="text-sm font-medium text-gray-700 hidden sm:block">Admin User</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
