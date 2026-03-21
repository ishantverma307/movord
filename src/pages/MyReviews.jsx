import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getUserReviews } from '../services/supabase';
import { getMovieDetails } from '../services/tmdb';
import { MessageSquare, Film } from 'lucide-react';

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyReviews = async () => {
      setLoading(true);
      
      // 1. Get the raw review data from Supabase
      const dbReviews = await getUserReviews();
      
      // 2. Fetch the TMDB movie data for each review
      if (dbReviews && dbReviews.length > 0) {
        const combinedData = await Promise.all(
          dbReviews.map(async (review) => {
            const movieData = await getMovieDetails(review.movie_id);
            return {
              ...review,
              movie: movieData
            };
          })
        );
        
        // Filter out any nulls just in case TMDB failed for one movie
        setReviews(combinedData.filter(item => item.movie !== null));
      }
      
      setLoading(false);
    };

    fetchMyReviews();
  }, []);

  if (loading) {
    return (
      <main className="w-full min-h-screen pt-28 pb-20 px-4 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </main>
    );
  }

  return (
    <main className="w-full min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-blue-600/20 p-3 rounded-2xl border border-blue-500/30 text-blue-400">
          <MessageSquare size={28} />
        </div>
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">My Reviews</h1>
          <p className="text-slate-400 mt-1">Movies you have defined on Movord.</p>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-slate-800 border-dashed">
          <Film size={48} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No reviews yet</h3>
          <p className="text-slate-400 max-w-sm mx-auto mb-6">You haven't added your words to any movies yet. Go explore and define your first experience!</p>
          <Link to="/" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-500 transition-colors">
            Explore Movies
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {reviews.map((item) => (
            <Link 
              key={item.id} 
              to={`/movie/${item.movie_id}`}
              className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-blue-500/50 transition-all duration-300 flex flex-col"
            >
              <div className="aspect-video relative overflow-hidden bg-slate-800">
                <img 
                  src={item.movie.backdrop_path ? `https://image.tmdb.org/t/p/w500${item.movie.backdrop_path}` : "https://via.placeholder.com/500x280"} 
                  alt={item.movie.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-60 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
                <h3 className="absolute bottom-3 left-4 right-4 font-bold text-lg text-white truncate drop-shadow-md">
                  {item.movie.title}
                </h3>
              </div>
              
              <div className="p-5 flex flex-col flex-grow">
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-3">Your Definition</p>
                <div className="flex flex-wrap gap-2 mt-auto">
                  {item.words.map((word, index) => (
                    <span 
                      key={index} 
                      className="text-xs font-bold px-3 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
};

export default MyReviews;