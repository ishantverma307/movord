import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookmarkPlus, BookmarkCheck } from 'lucide-react'; 
import { getMovieDetails, getMovieProviders } from '../services/tmdb'; 
import WordSelector from '../components/WordSelector'; 
import WordIdentityBar from '../components/WordIdentityBar';
import { getMovieReviews, checkInWatchlist, toggleWatchlist } from '../services/supabase';

const MovieDetail = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]); 
  const [providers, setProviders] = useState(null); 
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  // This function is passed to WordSelector to trigger an instant UI update
  const refreshReviews = async () => {
    const updatedReviews = await getMovieReviews(id);
    setReviews(updatedReviews);
  };

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        const [movieData, reviewData, providerData] = await Promise.all([
          getMovieDetails(id),
          getMovieReviews(id),
          getMovieProviders(id)
        ]);

        setMovie(movieData);
        setReviews(reviewData);
        setProviders(providerData);

        if (movieData) {
          const saved = await checkInWatchlist(movieData.id);
          setIsSaved(saved);
        }
      } catch (error) {
        console.error("Error fetching movie details:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAllData();
  }, [id]);

  const handleWatchlistToggle = async () => {
    const result = await toggleWatchlist(movie, isSaved);
    
    if (result.error) {
      alert(result.error);
      return;
    }
    
    if (result.success) {
      setIsSaved(result.saved);
    }
  };

  if (loading) {
    return (
      <main className="pt-28 p-8 flex justify-center w-full min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-400"></div>
      </main>
    );
  }

  if (!movie) {
    return (
      <main className="pt-28 p-8 flex justify-center w-full min-h-screen">
        <div className="text-white text-xl">Movie not found.</div>
      </main>
    );
  }

  const topCast = movie.credits?.cast?.slice(0, 4) || [];
  const streamingServices = providers?.flatrate || [];

  return (
    <main className="w-full relative pb-20">
      <div className="relative w-full h-[50vh] min-h-[400px]">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent z-10" />
        <img 
          src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`} 
          alt={movie.title}
          className="w-full h-full object-cover opacity-40"
        />
        
       <div className="absolute bottom-0 left-0 w-full z-20 p-8 pb-28 lg:pb-32 max-w-7xl mx-auto">
          <Link to="/" className="inline-flex items-center text-slate-400 hover:text-white mb-6 group transition-colors">
            <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Explore
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-4">
            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter">
              {movie.title}
            </h1>
            
            <button 
              onClick={handleWatchlistToggle}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shrink-0 ${
                isSaved 
                  ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 hover:bg-slate-800/80' 
                  : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20'
              }`}
            >
              {isSaved ? <BookmarkCheck size={20} /> : <BookmarkPlus size={20} />}
              {isSaved ? 'In Watchlist' : 'Add to Watchlist'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8 flex flex-col lg:flex-row gap-12">
        <div className="w-full lg:w-1/3">
          <div className="-mt-32 relative z-30 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl mb-6">
            <img 
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} 
              alt={`${movie.title} Poster`}
              className="w-full h-auto bg-slate-800"
            />
          </div>
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
            <div className="flex justify-between border-b border-slate-800 pb-4 mb-4">
               <p className="text-slate-400"><span className="text-white font-bold">Released:</span> {movie.release_date}</p>
               <p className="text-slate-400"><span className="text-white font-bold">Runtime:</span> {movie.runtime} min</p>
            </div>
            
            {streamingServices.length > 0 ? (
              <div className="mb-4 border-b border-slate-800 pb-4">
                <span className="text-white font-bold text-sm uppercase tracking-wider mb-3 block">Available On</span>
                <div className="flex flex-wrap gap-3">
                  {streamingServices.map(service => (
                    <img 
                      key={service.provider_id}
                      src={`https://image.tmdb.org/t/p/original${service.logo_path}`}
                      alt={service.provider_name}
                      title={service.provider_name}
                      className="w-10 h-10 rounded-xl shadow-md bg-slate-800"
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="mb-4 border-b border-slate-800 pb-4">
                <span className="text-slate-500 text-sm italic">Not currently streaming on major platforms.</span>
              </div>
            )}

            <p className="text-slate-300 text-sm leading-relaxed mt-4">
              {movie.overview}
            </p>
          </div>

          {topCast.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-widest">Top Cast</h3>
              <div className="flex flex-col gap-3">
                {topCast.map(actor => (
                  <div key={actor.id} className="flex items-center gap-4 bg-slate-900/50 p-2 rounded-xl border border-slate-800/50">
                    <img 
                      src={actor.profile_path ? `https://image.tmdb.org/t/p/w200${actor.profile_path}` : "https://via.placeholder.com/100x150"} 
                      alt={actor.name}
                      className="w-12 h-12 rounded-full object-cover border border-slate-700 bg-slate-800"
                    />
                    <div>
                      <p className="text-white text-sm font-bold">{actor.name}</p>
                      <p className="text-slate-500 text-xs">{actor.character}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="w-full lg:w-2/3 lg:pt-4">
          <WordIdentityBar reviews={reviews} />

          <h2 className="text-3xl font-bold mb-2 text-white mt-8">How was it?</h2>
          <p className="text-slate-400 mb-8 border-b border-slate-800 pb-6">
            Select exactly 3 words to define <span className="text-white font-medium">{movie.title}</span>.
          </p>

          <WordSelector 
            movieId={movie.id} 
            movieTitle={movie.title} 
            onReviewSubmitted={refreshReviews} 
          />
        </div>
      </div>
    </main>
  );
};

export default MovieDetail;