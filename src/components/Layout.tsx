import React, { useState, useEffect } from 'react';
import { ChatAssistant } from './ChatAssistant';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { Scale, LogOut, LayoutDashboard, Upload, Globe, ChevronDown, Settings as SettingsIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../utils/cn';

export const Layout: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#001a33] text-white font-sans flex flex-col">
      <header 
        className={cn(
          "fixed top-0 w-full z-[100] transition-all duration-300",
          isScrolled 
            ? "bg-[#001a33]/80 backdrop-blur-md border-b border-[#d4af37]/30 shadow-[0_4px_30px_rgba(212,175,55,0.1)] py-2" 
            : "bg-transparent border-b border-transparent py-4"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <Scale className="w-8 h-8 text-[#d4af37] group-hover:scale-110 transition-transform" />
            <span className="font-bold text-xl tracking-tight font-serif">MarocLegal</span>
          </Link>

          <nav className="flex items-center gap-6">
            <Link to="/pricing" className="text-sm font-medium text-gray-300 hover:text-[#d4af37] transition-colors">
              Pricing
            </Link>
            <Link to="/contact" className="text-sm font-medium text-gray-300 hover:text-[#d4af37] transition-colors">
              Contact
            </Link>
            
            {user ? (
              <div className="flex items-center gap-6">
                <Link to="/dashboard" className="text-sm font-medium text-gray-300 hover:text-[#d4af37] transition-colors">
                  Dashboard
                </Link>
                <Link to="/image-analysis" className="text-sm font-medium text-gray-300 hover:text-[#d4af37] transition-colors">
                  Image Analysis
                </Link>
                <Link to="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-t from-[#d4af37] to-[#b8973b] flex items-center justify-center text-[#001a33] font-bold text-xs shadow-lg shadow-[#d4af37]/20 border border-[#d4af37]">
                    {profile?.displayName?.[0] || user.email?.[0]?.toUpperCase()}
                  </div>
                </Link>
                <button onClick={handleSignOut} className="text-gray-400 hover:text-red-400 transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-sm font-medium text-gray-300 hover:text-[#d4af37] transition-colors">
                  Sign In
                </Link>
                <Link to="/signup" className="bg-gradient-to-t from-[#d4af37] to-[#b8973b] text-[#001a33] px-6 py-2 rounded-lg font-bold hover:opacity-90 transition-all text-sm shadow-lg shadow-[#d4af37]/20 border border-[#d4af37]">
                  Sign Up
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>

      <ChatAssistant />

      <footer className="border-t border-[#d4af37]/30 py-12 bg-[#001a33] relative z-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Scale className="w-6 h-6 text-[#d4af37]" />
            <span className="font-bold text-lg font-serif">MarocLegal</span>
          </div>
          <div className="flex gap-8 text-gray-400 text-sm">
            <Link to="/privacy" className="hover:text-[#d4af37] transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-[#d4af37] transition-colors">Terms</Link>
            <Link to="/contact" className="hover:text-[#d4af37] transition-colors">Contact</Link>
          </div>
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} MarocLegal. All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
