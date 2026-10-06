import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Layers, LogOut, Plus, Menu, X, Sparkles, FolderKanban } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../common/Button.jsx';

export const Navbar = ({ onOpenNewProject }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-slate-950 shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform duration-200">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-sky-400 transition-colors">
                Collab<span className="text-sky-400">Sphere</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono -mt-1 hidden sm:inline">
                AI DEV PLATFORM
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className={`text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
                    location.pathname === '/dashboard'
                      ? 'text-sky-400 bg-sky-500/10'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  Dashboard
                </Link>

                {onOpenNewProject && (
                  <Button
                    onClick={onOpenNewProject}
                    size="sm"
                    variant="primary"
                    leftIcon={<Plus className="w-4 h-4" />}
                  >
                    New Project
                  </Button>
                )}

                {/* User badge */}
                <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
                  <img
                    src={user?.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${user?.email || 'user'}`}
                    alt={user?.name}
                    className="w-8 h-8 rounded-full border border-slate-700 bg-slate-800 object-cover"
                  />
                  <div className="text-left hidden lg:block">
                    <p className="text-xs font-semibold text-white leading-tight">
                      {user?.name}
                    </p>
                    <p className="text-[11px] text-slate-400 leading-tight">
                      {user?.email}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="Logout"
                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-slate-900 transition-colors"
                >
                  Sign In
                </Link>
                <Link to="/register">
                  <Button size="sm" variant="primary">
                    Get Started Free
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-950 p-4 space-y-3 animate-in slide-in-from-top-4">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
                <img
                  src={user?.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${user?.email || 'user'}`}
                  alt={user?.name}
                  className="w-10 h-10 rounded-full border border-slate-700 bg-slate-800"
                />
                <div>
                  <p className="text-sm font-semibold text-white">{user?.name}</p>
                  <p className="text-xs text-slate-400">{user?.email}</p>
                </div>
              </div>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-medium text-slate-200 py-2 hover:text-sky-400"
              >
                Dashboard
              </Link>
              {onOpenNewProject && (
                <Button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenNewProject();
                  }}
                  size="sm"
                  variant="primary"
                  className="w-full"
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  New Project
                </Button>
              )}
              <Button
                onClick={handleLogout}
                size="sm"
                variant="danger"
                className="w-full"
                leftIcon={<LogOut className="w-4 h-4" />}
              >
                Sign Out
              </Button>
            </>
          ) : (
            <div className="space-y-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center text-sm font-medium text-slate-300 py-2 rounded-lg bg-slate-900 border border-slate-800"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full"
              >
                <Button size="sm" variant="primary" className="w-full">
                  Get Started Free
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
