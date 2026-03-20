import React, { useEffect, useState } from 'react';
import MovieCard from './MovieCard';
import { ChevronRight } from 'lucide-react'; // 1. Added a sleek icon

const MovieRow = ({ title, fetchFunction }) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMovies = async () => {
      setLoading(true);
      const data = await fetchFunction();
      setMovies(data);
      setLoading(false);
    };
    loadMovies();
  }, [fetchFunction]);

  if (loading) {
    return (
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-6 px-2">
           <div className="w-1.5 h-6 bg-slate-800 rounded-full animate-pulse"></div>
           <div className="h-6 w-48 bg-slate-800 rounded animate-pulse"></div>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3, 4, 5].map(n => (
            <div key={n} className="flex-none w-40 md:w-56 h-72 bg-slate-900 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!movies || movies.length === 0) return null;

  return (
    <div className="mb-12 relative group">
      
      {/* 2. UPGRADED PREMIUM HEADER */}
      <div className="flex items-center justify-between px-2 mb-6">
        <div className="flex items-center gap-3">
          {/* Glowing accent bar */}
          <div className="w-1.5 h-6 bg-gradient-to-b from-blue-500 to-emerald-400 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
          <h3 className="text-xl md:text-2xl font-bold text-white tracking-wide">{title}</h3>
        </div>
        
        {/* Hidden "Explore" button that appears on hover */}
        <button className="text-sm font-bold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center hover:text-blue-400 pr-2">
          Explore <ChevronRight size={16} className="ml-1" />
        </button>
      </div>
      
      {/* Horizontal scrolling container */}
     {/* Added py-8 and -my-8 to create invisible room for the hover effect! Also added md:gap-6 for responsive spacing */}
      <div className="flex overflow-x-auto gap-4 md:gap-6 py-8 px-4 -my-8 [&::-webkit-scrollbar]:hidden" style={{ scrollBehavior: 'smooth' }}>
        {movies.map(movie => (
          // Adjusted width for mobile (w-36) vs desktop (w-48 or 56)
          <div key={movie.id} className="flex-none w-36 sm:w-40 md:w-56 transition-transform duration-300 hover:-translate-y-2 hover:scale-105">
            <MovieCard 
              id={movie.id}
              title={movie.title}
              year={movie.release_date?.split('-')[0]}
              imageUrl={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : "https://via.placeholder.com/300x450?text=No+Poster"}
              topWords={["Masterpiece", "Slow"]} 
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MovieRow;