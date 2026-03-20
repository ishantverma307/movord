import React, { useEffect, useState } from 'react';
import { getTrendingMovies } from '../services/tmdb';
import MovieCard from '../components/MovieCard';

const Trending = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      setLoading(true);
      const data = await getTrendingMovies();
      setMovies(data);
      setLoading(false);
    };
    fetchTrending();
  }, []);

  return (
    <main className="pt-20 p-8 w-full max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold text-white mb-2">Trending Now</h1>
      <p className="text-slate-400 mb-8">The most popular movies in the world right now.</p>
      
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-400"></div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {movies.map((movie) => (
            <MovieCard 
              key={movie.id}
              id={movie.id}
              title={movie.title}
              year={movie.release_date?.split('-')[0]}
              imageUrl={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : "https://via.placeholder.com/300x450?text=No+Poster"}
              topWords={["Masterpiece", "Slow"]} 
            />
          ))}
        </div>
      )}
    </main>
  );
};

export default Trending;