import { useState } from 'react'; 
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import MovieDetail from './pages/MovieDetail';
import Watchlist from './pages/Watchlist'; 
import Trending from './pages/Trending'; 
import Login from './pages/Login';
import Leaderboard from './pages/Leaderboard';
import MyReviews from './pages/MyReviews';

function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <Router>
      {/* 1. Added relative and strictly locked horizontal scrolling here */}
      <div className="relative flex min-h-screen bg-slate-950 text-slate-50 font-sans overflow-x-hidden">
        
        <Sidebar 
          isOpen={isMobileMenuOpen} 
          onClose={() => setIsMobileMenuOpen(false)} 
        />
        
         <div className="flex-1 md:ml-64 flex flex-col min-h-screen max-w-full overflow-x-hidden">
          
          <Navbar onMenuClick={() => setIsMobileMenuOpen(true)} />
          
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movie/:id" element={<MovieDetail />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/trending" element={<Trending />} />
            <Route path="/login" element={<Login />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/my-reviews" element={<MyReviews />} />
          </Routes>
          
        </div>
      </div>
    </Router>
  );
}

export default App;