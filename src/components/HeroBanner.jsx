import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Info } from 'lucide-react';
import { getTrendingMovies } from '../services/tmdb';

const HeroBanner = () => {
  const [movie, setMovie] = useState(null);

  useEffect(() => {
    const fetchHero = async () => {
      const trending = await getTrendingMovies();
      if (trending && trending.length > 0) {
        const randomIndex = Math.floor(Math.random() * 5);
        setMovie(trending[randomIndex]);
      }
    };
    fetchHero();
  }, []);

  if (!movie) {
    return <div className="w-full h-[55vh] md:h-[70vh] min-h-[400px] bg-slate-900 border-b border-slate-800 animate-pulse"></div>;
  }

  return (
    <div className="relative w-full h-[55vh] md:h-[70vh] min-h-[400px] border-b border-slate-800 group overflow-hidden">
      
      <div className="absolute inset-0">
        <img
          src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
      </div>

      {/* Ensured right-side padding (pr-6) so text never touches the edge */}
      <div className="absolute bottom-0 left-0 w-full z-10 p-6 md:p-16 max-w-4xl pr-8 md:pr-16">
        
        <div className="flex items-center gap-3 mb-3">
          <span className="px-3 py-1 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-full text-[10px] md:text-xs font-black tracking-widest uppercase backdrop-blur-md">
            Trending Now
          </span>
        </div>
        
        {/* Adjusted mobile text size so it fits perfectly */}
        <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black text-white mb-3 tracking-tighter drop-shadow-lg leading-tight">
          {movie.title}
        </h1>
        
        <p className="text-slate-300 text-sm md:text-lg mb-6 line-clamp-3 md:line-clamp-4 max-w-2xl drop-shadow-md leading-relaxed">
          {movie.overview}
        </p>

        {/* Constrained the buttons to a max-width on mobile so they don't stretch fully edge-to-edge */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 md:gap-4 w-full max-w-[280px] sm:max-w-none">
          <Link
            to={`/movie/${movie.id}`}
            className="flex justify-center items-center gap-2 px-6 py-3 md:px-8 md:py-4 bg-white text-slate-950 hover:bg-slate-200 rounded-xl font-black transition-all text-sm md:text-base shadow-lg hover:scale-105"
          >
            <Sparkles size={18} className="text-blue-600" />
            Define It
          </Link>
          
          <Link
            to={`/movie/${movie.id}`}
            className="flex justify-center items-center gap-2 px-6 py-3 md:px-8 md:py-4 bg-slate-800/80 text-white hover:bg-slate-700 backdrop-blur-md rounded-xl font-bold transition-all text-sm md:text-base border border-slate-600 hover:border-slate-500"
          >
            <Info size={18} />
            Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;