import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Calendar, Activity, CheckSquare, LogOut, PlusSquare, Archive } from 'lucide-react';
import { logout } from '../store/authSlice';
import toast from 'react-hot-toast';

const Sidebar = ({ isOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    // Show toast first
    toast.success('Logged out successfully!', {
      duration: 3000,
    });
    
    // Dispatch logout after a short delay
    setTimeout(() => {
      dispatch(logout());
    }, 500);
  };

  const menuItems = [
    { icon: Calendar, label: 'All Sprints', path: '/' },
    { icon: Activity, label: 'Active Sprints', path: '/active-sprints' },
    { icon: CheckSquare, label: 'My Tasks', path: '/my-tasks' },
    ...(user?.role === 'LEAD' ? [
      { icon: Archive, label: 'Backlog', path: '/backlog-sprints' },
      { icon: PlusSquare, label: 'Create Sprint', path: '/create-sprint' }
    ] : []),
  ];
  
  return (
    <aside
      className={`bg-white border-r border-gray-200 transition-all duration-300 shrink-0 ${
        isOpen ? 'w-64' : 'w-0'
      } overflow-hidden`}
    >
      <div className="p-6 h-full flex flex-col">
        <h1 className="text-2xl font-bold bg-linear-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-8">PlanXcel</h1>

        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium w-full transition ${
                  isActive
                    ? 'text-indigo-700 bg-indigo-50'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={20} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-8 border-t border-gray-200">
          <div className="px-4 py-3 bg-gray-50 rounded-lg mb-3">
            <p className="text-sm font-medium text-gray-800">{user?.username}</p>
            <p className="text-xs text-gray-500">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg w-full transition cursor-pointer"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;