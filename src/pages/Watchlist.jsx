import React, { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { getWatchlist } from '../services/supabase';
import MovieCard from '../components/MovieCard';

const Watchlist = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSavedMovies = async () => {
      const data = await getWatchlist();
      setMovies(data);
      setLoading(false);
    };
    fetchSavedMovies();
  }, []);

  if (loading) {
    return (
      <main className="w-full min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-400"></div>
      </main>
    );
  }

  return (
    <main className="w-full min-h-screen pt-28 px-4 md:px-8 pb-20 relative">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-10 border-b border-slate-800 pb-6">
          <div className="bg-blue-600/20 p-3 rounded-2xl border border-blue-500/30">
            <Bookmark size={32} className="text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tighter">Your Watchlist</h1>
            <p className="text-slate-400 mt-2">Movies saved to your account.</p>
          </div>
        </div>

        {movies.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-slate-800 border-dashed">
            <Bookmark size={48} className="mx-auto text-slate-700 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Your list is empty</h3>
            <p className="text-slate-500 max-w-sm mx-auto">
              You haven't saved any movies yet. Explore the trending page to find your next favorite film.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {movies.map((movie) => (
              <MovieCard 
                key={movie.movie_id}
                id={movie.movie_id}
                title={movie.title}
                year={movie.year}
                imageUrl={movie.image_url}
                topWords={[]} 
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Watchlist;