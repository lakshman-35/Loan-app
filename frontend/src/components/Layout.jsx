import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col">
      {/* Top clean fintech navbar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E4E7EC] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link 
            to={isAdmin ? "/admin/dashboard" : "/customer/dashboard"} 
            className="flex items-center gap-3 group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-md bg-[#123B6D] text-white flex items-center justify-center font-bold text-lg shadow-xs">
              E
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight text-[#123B6D] leading-tight flex items-center gap-2">
                EZFINANZ
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#EAF2FB] text-[#123B6D] tracking-normal">
                  Lending
                </span>
              </span>
              <span className="text-[11px] text-[#667085] font-medium leading-none mt-0.5">
                Personal Loan Solutions
              </span>
            </div>
          </Link>

          {/* User controls */}
          {user && (
            <div className="flex items-center gap-3 sm:gap-4 text-sm">
              {/* Navigation links for admin */}
              {isAdmin && (
                <div className="flex items-center gap-2 mr-1">
                  <Link 
                    to="/admin" 
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      location.pathname.startsWith('/admin')
                        ? 'bg-[#123B6D] text-white' 
                        : 'text-[#344054] hover:bg-[#F2F4F7]'
                    }`}
                  >
                    Applications Pipeline
                  </Link>
                </div>
              )}

              {/* User badge */}
              <div className="flex items-center gap-2.5 bg-[#F8FAFC] border border-[#E4E7EC] rounded-md py-1.5 px-3">
                <div className="w-6 h-6 rounded-full bg-[#123B6D] text-white flex items-center justify-center text-xs font-semibold">
                  {user.email ? user.email.charAt(0).toUpperCase() : <UserIcon className="w-3.5 h-3.5" />}
                </div>
                <span className="text-[#172033] text-xs font-medium hidden sm:inline max-w-[160px] truncate">
                  {user.email || user.phone}
                </span>
                <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                  isAdmin 
                    ? 'bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE]' 
                    : 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                }`}>
                  {user.role}
                </span>
              </div>

              {/* Logout button */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D0D5DD] bg-white hover:bg-[#FEF2F2] hover:text-[#DC2626] hover:border-[#FECACA] text-[#475467] text-xs font-medium transition-colors shadow-xs"
                title="Log out of your account"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main content body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Institutional footer */}
      <footer className="mt-auto border-t border-[#E4E7EC] bg-white py-5 text-xs text-[#667085]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#475467] font-medium">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            <span>256-bit SSL Encryption · Regulated NBFC Lending Platform</span>
          </div>
          <div className="flex items-center gap-4 text-[#667085] text-xs">
            <span>© {new Date().getFullYear()} EZFINANZ India</span>
            <span>·</span>
            <span className="hover:text-[#123B6D] cursor-pointer">Privacy Policy</span>
            <span>·</span>
            <span className="hover:text-[#123B6D] cursor-pointer">Terms of Service</span>
            <span>·</span>
            <span className="hover:text-[#123B6D] cursor-pointer">Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
