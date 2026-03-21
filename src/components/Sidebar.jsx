import { NavLink, Link } from 'react-router-dom';
import { Home, Compass, Bookmark, Film, X, Trophy ,MessageSquare} from 'lucide-react';

// 1. Accept the props from App.jsx
const Sidebar = ({ isOpen, onClose }) => {
  
  const navLinkClasses = ({ isActive }) => 
    `flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-all duration-300 group ${
      isActive 
        ? 'bg-gradient-to-r from-blue-600/20 to-blue-600/5 text-blue-400 border border-blue-500/20 shadow-[inset_0px_0px_20px_rgba(59,130,246,0.05)]' 
        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80 hover:translate-x-1'
    }`;

  return (
    <>
      {/* 2. THE OVERLAY: Darkens the screen on mobile. Clicking it closes the menu. */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* 3. THE SIDEBAR: Slides in and out using translate-x */}
      <aside className={`w-64 fixed top-0 left-0 h-full bg-slate-950/95 backdrop-blur-xl border-r border-slate-800/50 p-6 flex flex-col z-50 transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } md:translate-x-0`}>
        
        {/* 4. MOBILE CLOSE BUTTON */}
        <button 
          onClick={onClose}
          className="md:hidden absolute top-6 right-6 text-slate-400 hover:text-white"
        >
          <X size={24} />
        </button>

        <Link to="/" onClick={onClose} className="flex items-center gap-3 mb-12 group cursor-pointer px-2 mt-2 w-fit">
          <div className="bg-blue-600 p-2.5 rounded-xl group-hover:bg-blue-500 group-hover:scale-105 transition-all duration-300 shadow-lg shadow-blue-500/20">
            <Film size={22} className="text-white" />
          </div>
          <span className="text-2xl font-black tracking-widest text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-blue-400 group-hover:to-emerald-400 transition-all duration-300">
            MOVORD
          </span>
        </Link>

        <nav className="flex flex-col gap-2 mt-2">
          <p className="text-xs font-bold text-slate-500 tracking-wider mb-2 px-4">MENU</p>
          
          {/* 5. Added onClick={onClose} to every link so the menu auto-closes when clicked! */}
          <NavLink to="/" onClick={onClose} className={navLinkClasses}>
            {({ isActive }) => (
              <>
                <Home size={20} className={`transition-colors duration-300 ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-blue-400'}`} /> 
                Home
              </>
            )}
          </NavLink>
          
          <NavLink to="/trending" onClick={onClose} className={navLinkClasses}>
            {({ isActive }) => (
              <>
                <Compass size={20} className={`transition-colors duration-300 ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-blue-400'}`} /> 
                Trending
              </>
            )}
          </NavLink>

          <NavLink to="/leaderboard" onClick={onClose} className={navLinkClasses}>
    {({ isActive }) => (
      <>
        <Trophy size={20} className={`transition-colors duration-300 ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-blue-400'}`} /> 
        Leaderboard
      </>
    )}
  </NavLink>
          
          <NavLink to="/watchlist" onClick={onClose} className={navLinkClasses}>
            {({ isActive }) => (
              <>
                <Bookmark size={20} className={`transition-colors duration-300 ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-blue-400'}`} /> 
                Watchlist
              </>
            )}
          </NavLink>
          <Link 
             to="/my-reviews" 
              onClick={onClose} 
               className="flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-all"
>
                 <MessageSquare size={20} />
                 <span className="font-medium">My Reviews</span>
                </Link>
        </nav>
        
        <div className="mt-auto pb-4 px-4">
           <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-slate-800 to-transparent mb-6"></div>
           <p className="text-[10px] text-slate-600 text-center uppercase tracking-widest font-bold">Experience Defined</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;