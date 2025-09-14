import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Package,
  Settings,
  Menu,
  X,
  LogOut,
  User,
  Users as UsersIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Layout = ({ children, pageTitle }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const mainNavigation = [
    { name: 'Özet', href: '/', icon: Home },
    { name: 'Müşteriler', href: '/customers', icon: UsersIcon },
    { name: 'Stok', href: '/products', icon: Package },
  ];

  const secondaryNavigation = [
    { name: 'Ayarlar', href: '/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (href) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="h-screen bg-gray-50 flex">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white">
          <div className="flex h-16 items-center justify-between px-4">
            <h1 className="text-xl font-bold text-gray-900 tracking-wider">POS</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
          </div>
          <nav className="flex-1 flex flex-col justify-between px-3 py-4">
            <div>
              {mainNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-3 py-3 text-base font-medium rounded-lg transition-colors ${
                      isActive(item.href)
                        ? 'bg-primary-100 text-primary-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className="mr-3 h-6 w-6" />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
            <div>
              {secondaryNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-3 py-3 text-base font-medium rounded-lg transition-colors ${
                      isActive(item.href)
                        ? 'bg-primary-100 text-primary-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className="mr-3 h-6 w-6" />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-white border-r border-gray-200">
          <div className="flex h-16 items-center px-4">
            <h1 className="text-2xl font-bold text-gray-900 tracking-wider">POS</h1>
          </div>
          <nav className="flex-1 flex flex-col justify-between px-3 py-4">
            <div>
              {mainNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                      isActive(item.href)
                        ? 'bg-primary-100 text-primary-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
            <div>
              {secondaryNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                      isActive(item.href)
                        ? 'bg-primary-100 text-primary-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </div>

      {/* Main content - Desktop and Mobile */}
      <div className={`${isMobile ? 'pb-20' : 'lg:pl-64'} flex flex-col flex-1 min-h-0`}>
        {/* Top bar - Mobile and Desktop */}
        <div className="sticky top-0 z-40 flex h-14 sm:h-16 shrink-0 items-center gap-x-2 sm:gap-x-4 border-b border-gray-200 bg-white px-3 sm:px-4 shadow-sm">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} className="sm:w-6 sm:h-6" />
          </button>

          <div className="flex flex-1 gap-x-2 sm:gap-x-4 self-stretch">
            <div className="flex flex-1 items-center">
              {pageTitle && (
                <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 ml-2 truncate">
                  {pageTitle}
                </h1>
              )}
            </div>
            <div className="flex items-center gap-x-2 sm:gap-x-4">
              {/* User menu */}
              <div className="relative">
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="hidden sm:flex items-center space-x-2">
                    <User size={18} className="text-gray-400 sm:w-5 sm:h-5" />
                    <span className="text-xs sm:text-sm font-medium text-gray-700 truncate max-w-32">
                      {user?.fullName || user?.username}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 text-xs sm:text-sm text-gray-500 hover:text-gray-700 px-2 py-1 rounded-md hover:bg-gray-100"
                  >
                    <LogOut size={14} className="sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Çıkış</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 flex flex-col min-h-0">
            {children}
          </div>
        </main>
      </div>

      {/* Bottom Navigation - Mobile Only */}
      {isMobile && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
          <nav className="flex justify-around items-center py-2">
            {mainNavigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex flex-col items-center justify-center px-2 py-2 min-w-0 flex-1 text-xs transition-colors ${
                    active
                      ? 'text-primary-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon 
                    className={`h-5 w-5 mb-1 ${active ? 'text-primary-600' : 'text-gray-400'}`} 
                  />
                  <span className={`text-xs font-medium truncate ${active ? 'text-primary-600' : 'text-gray-600'}`}>
                    {item.name}
                  </span>
                </Link>
              );
            })}
            {/* Settings in bottom nav */}
            <Link
              to="/settings"
              className={`flex flex-col items-center justify-center px-2 py-2 min-w-0 flex-1 text-xs transition-colors ${
                isActive('/settings')
                  ? 'text-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Settings 
                className={`h-5 w-5 mb-1 ${isActive('/settings') ? 'text-primary-600' : 'text-gray-400'}`} 
              />
              <span className={`text-xs font-medium truncate ${isActive('/settings') ? 'text-primary-600' : 'text-gray-600'}`}>
                Ayarlar
              </span>
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
};

export default Layout;
