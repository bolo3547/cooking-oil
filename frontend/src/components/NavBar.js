import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const NavBar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { path: '/analytics', label: 'Analytics', icon: '📈' },
    { path: '/devices', label: 'Devices', icon: '📱' },
    { path: '/reports', label: 'Reports', icon: '📊' },
    { path: '/maintenance', label: 'Maintenance', icon: '🔧' },
    { path: '/inventory', label: 'Inventory', icon: '📦' },
    { path: '/profile', label: 'Profile', icon: '👤' },
    ...(user?.role === 'admin' ? [
      { path: '/admin', label: 'Admin', icon: '⚙️' },
      { path: '/system-health', label: 'System Health', icon: '💻' },
      { path: '/compliance', label: 'Compliance', icon: '📋' },
      { path: '/energy-transition', label: 'Energy Transition', icon: '🚀' },
      { path: '/neural-networks', label: 'Neural Networks', icon: '🧠' },
      { path: '/zambian-ai', label: '🛢️ kupisa cooking oil company ing ioil', icon: '🛢️' }
    ] : []),
  ];

  return (
    <nav className={`${isCollapsed ? 'w-16' : 'w-64'} bg-gradient-to-b from-indigo-800 to-blue-900 shadow-2xl min-h-screen fixed left-0 top-0 z-40 transition-all duration-300 ease-in-out`}>
      <div className="p-4">
        {/* Logo Section */}
        <div className="mb-8 flex items-center justify-between">
          <Link to="/dashboard" className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'} group`}>
            <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">🛢️</span>
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="text-white font-bold text-lg group-hover:text-indigo-300 transition-colors">kupisa cooking oil company</span>
                <span className="text-indigo-300 text-xs font-medium">cooking oil</span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg text-indigo-300 hover:bg-white hover:bg-opacity-10 transition-all duration-300 hover:scale-110 hover:rotate-12"
          >
            <span className="text-lg font-bold">{isCollapsed ? '→' : '←'}</span>
          </button>
        </div>

        {/* Navigation Items */}
        <div className="space-y-2">
          {/* Main Navigation */}
          {navItems.slice(0, 7).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center ${isCollapsed ? 'justify-center px-3' : 'space-x-3 px-4'} py-3 rounded-lg text-sm font-medium transition-all duration-300 group ${
                location.pathname === item.path
                  ? 'bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-lg border-l-4 border-emerald-400 transform scale-105'
                  : 'text-indigo-100 hover:bg-gradient-to-r hover:from-white hover:to-indigo-100 hover:bg-opacity-10 hover:text-white hover:shadow-md'
              }`}
              title={isCollapsed ? item.label : ''}
            >
              <span className="text-lg">{item.icon}</span>
              {!isCollapsed && <span>{item.label}</span>}
            </Link>
          ))}

          {/* Admin Section Separator */}
          {user?.role === 'admin' && !isCollapsed && (
            <div className="my-4">
              <div className="border-t border-indigo-600"></div>
              <div className="text-xs text-indigo-300 font-semibold uppercase tracking-wider mt-2 px-4">
                Admin Tools
              </div>
            </div>
          )}

          {/* Admin Navigation */}
          {user?.role === 'admin' && navItems.slice(7).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center ${isCollapsed ? 'justify-center px-3' : 'space-x-3 px-4'} py-3 rounded-lg text-sm font-medium transition-all duration-300 group ${
                location.pathname === item.path
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg border-l-4 border-yellow-400 transform scale-105'
                  : 'text-amber-200 hover:bg-gradient-to-r hover:from-amber-400 hover:to-orange-400 hover:bg-opacity-10 hover:text-white hover:shadow-md'
              }`}
              title={isCollapsed ? item.label : ''}
            >
              <span className="text-lg">{item.icon}</span>
              {!isCollapsed && <span>{item.label}</span>}
            </Link>
          ))}

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-3' : 'space-x-3 px-4'} py-3 rounded-lg text-sm font-medium transition-all duration-300 mt-8 border-t border-indigo-700 pt-4 group ${
              isCollapsed
                ? 'text-red-300 hover:bg-red-600 hover:bg-opacity-20 hover:text-white'
                : 'text-red-300 hover:bg-gradient-to-r hover:from-red-500 hover:to-red-600 hover:text-white hover:shadow-md'
            }`}
            title={isCollapsed ? 'Logout' : ''}
          >
            <span>🚪</span>
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;