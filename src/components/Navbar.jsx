import React, { useState, useEffect } from 'react';
import { Bell, Menu, LogOut, User } from 'lucide-react'; 
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';

const Navbar = ({ onMenuClick }) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/'); 
  };

  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : '?';

  return (
    <header className="fixed top-0 w-full md:w-[calc(100%-16rem)] right-0 h-20 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-4 md:px-8 flex items-center justify-between z-40">
      
      {/* MOBILE LEFT SIDE */}
      <div className="flex items-center gap-4 md:hidden">
        <button 
          onClick={onMenuClick} 
          className="text-slate-400 hover:text-white transition-colors p-1"
        >
          <Menu size={28} />
        </button>
        <Link to="/" className="text-xl font-black tracking-widest text-white">
          <span className="text-blue-500">MOV</span>ORD
        </Link>
      </div>

      <div className="hidden md:block"></div>

      {/* RIGHT SIDE: Dynamic Auth UI */}
      <div className="flex items-center gap-3 md:gap-4 ml-auto">
        
        {user ? (
          <>
            {/* Desktop-only Welcome Text */}
            <div className="hidden lg:block text-right mr-2">
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Authenticated</p>
              <p className="text-xs text-white max-w-[120px] truncate font-medium">{user.email}</p>
            </div>
            
            {/* Notifications (Hidden on very small screens) */}
            <button className="text-slate-400 hover:text-white transition-colors relative p-2 hidden xs:block">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-slate-950"></span>
            </button>

            {/* MOBILE ONLY SIGN OUT BUTTON */}
            {/* This appears only on small screens so mobile users don't have to deal with hover menus */}
            <button 
              onClick={handleSignOut}
              className="md:hidden p-2 text-slate-400 hover:text-red-400 transition-colors"
              title="Sign Out"
            >
              <LogOut size={22} />
            </button>
            
            {/* Desktop Avatar with Hover Dropdown */}
            <div className="relative group hidden md:block">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20 border border-slate-700 cursor-pointer hover:scale-105 transition-transform">
                {userInitial}
              </div>
              
              {/* Dropdown Menu */}
              <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 p-1">
                <div className="px-4 py-3 border-b border-slate-800/50 mb-1">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">My Account</p>
                  <p className="text-xs text-slate-300 truncate">{user.email}</p>
                </div>
                <button 
                  onClick={handleSignOut}
                  className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl flex items-center gap-2 transition-all font-medium"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </div>

            {/* Mobile-only Mini Avatar (No dropdown) */}
            <div className="md:hidden w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-white text-xs font-bold border border-slate-700">
              {userInitial}
            </div>
          </>
        ) : (
          <Link 
            to="/login"
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs md:text-sm font-bold py-2 px-5 md:px-6 rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95"
          >
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;