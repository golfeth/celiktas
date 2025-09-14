import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Package,
  Settings,
  LogOut,
  User,
  Users as UsersIcon,
  Tag,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Layout = ({ children, pageTitle }) => {
  const { user, userRole, logout, hasPermission } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const mainNavigation = [
    { name: 'Özet', href: '/', icon: Home, permission: 'dashboard' },
    { name: 'Müşteriler', href: '/customers', icon: UsersIcon, permission: 'customers' },
    { name: 'Stok', href: '/products', icon: Package, permission: 'products' },
    { name: 'Kategoriler', href: '/categories', icon: Tag, permission: 'categories' },
  ].filter(item => hasPermission(item.permission));

  const secondaryNavigation = [
    { name: 'Ayarlar', href: '/settings', icon: Settings, permission: 'settings' },
  ].filter(item => !item.permission || hasPermission(item.permission));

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
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 flex w-64 flex-col">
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

      {/* Main content */}
      <div className="pl-64 flex flex-col flex-1 min-h-0">
        {/* Top bar */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm">
          <div className="flex flex-1 gap-x-4 self-stretch">
            <div className="flex flex-1 items-center">
              {pageTitle && (
                <h1 className="text-2xl font-bold text-gray-900 ml-2 truncate">
                  {pageTitle}
                </h1>
              )}
            </div>
            <div className="flex items-center gap-x-4">
              {/* User menu */}
              <div className="relative">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 bg-gray-50 px-3 py-2 rounded-lg">
                    <User size={18} className="text-primary-600 w-5 h-5" />
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-gray-800 truncate max-w-32">
                        {user?.user_metadata?.full_name || 
                         user?.user_metadata?.name || 
                         user?.email?.split('@')[0] || 
                         'Kullanıcı'}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500 truncate max-w-24">
                          {user?.email}
                        </span>
                        <span className="text-xs px-1 py-0.5 bg-primary-100 text-primary-700 rounded text-center min-w-0">
                          {userRole === 'admin' ? 'Admin' : 
                           userRole === 'warehouse' ? 'Depo' : 
                           userRole === 'reception' ? 'Resepsiyon' : 'Kullanıcı'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700 px-2 py-1 rounded-md hover:bg-gray-100"
                  >
                    <LogOut size={16} className="w-4 h-4" />
                    <span>Çıkış</span>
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
    </div>
  );
};

export default Layout;
