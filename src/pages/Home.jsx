import { useEffect, useState } from 'react';
import { 
  getTrendingMovies, 
  searchMovies, 
  getLatestReleases, 
  getMoviesByProvider,
  getPlatformTopMovies,
  getMovieDetails // ADDED: Needed to fetch the full movie data for the vibe results
} from '../services/tmdb';
import { getMoviesByVibe } from '../services/supabase'; // ADDED: Our new Supabase function
import MovieCard from '../components/MovieCard';
import SearchBar from '../components/SearchBar';
import MovieRow from '../components/MovieRow';
import HeroBanner from '../components/HeroBanner'; 
import VibeFilters from '../components/VibeFilters'; // ADDED: The new Vibe Chips

const Home = () => {
  // Existing Search State
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // New Vibe Filter State
  const [selectedVibe, setSelectedVibe] = useState(null);
  const [vibeMovies, setVibeMovies] = useState([]);
  const [isVibeLoading, setIsVibeLoading] = useState(false);

  // 1. Effect for TEXT SEARCH
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim() === '') {
        setIsSearching(false);
        setSearchResults([]);
        return;
      }
      
      setIsSearching(true);
      const results = await searchMovies(searchQuery);
      setSearchResults(results);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // 2. Effect for VIBE FILTER
  useEffect(() => {
    const fetchVibeMovies = async () => {
      if (!selectedVibe) {
        setVibeMovies([]);
        return;
      }

      setIsVibeLoading(true);
      try {
        const movieIds = await getMoviesByVibe(selectedVibe);
        
        if (movieIds.length === 0) {
          setVibeMovies([]);
          setIsVibeLoading(false);
          return;
        }

        // Fetch the TMDB details for every ID returned by Supabase
        const moviePromises = movieIds.map(id => getMovieDetails(id));
        const vibeMoviesData = await Promise.all(moviePromises);
        
        // Remove any nulls (broken TMDB links)
        setVibeMovies(vibeMoviesData.filter(movie => movie !== null));
      } catch (error) {
        console.error("Error loading vibe movies:", error);
      } finally {
        setIsVibeLoading(false);
      }
    };

    fetchVibeMovies();
  }, [selectedVibe]);

  // View Controllers (Determines what to show on screen)
  const isTextSearching = isSearching || searchQuery.trim() !== '';
  const isVibeFiltering = selectedVibe !== null && !isTextSearching;
  const isDefaultView = !isTextSearching && !isVibeFiltering;

  return (
    <main className="w-full pt-20 pb-20 ">
      
      {/* HERO BANNER (Only shows on default explore view) */}
      {isDefaultView && (
        <HeroBanner />
      )}

      {/* MAIN CONTENT WRAPPER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 md:mt-12">
        
        <div className="mb-8 md:mb-12 text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-3 tracking-tight">
            Define the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">experience.</span>
          </h2>
          <p className="text-slate-500 text-sm md:text-base">Your words define the movie, not the stars.</p>
        </div>

        {/* SEARCH & FILTERS */}
        <SearchBar 
          onSearch={(val) => {
            setSearchQuery(val);
            if (val) setSelectedVibe(null); // Clear vibe if they start typing
          }} 
        />
        
        <VibeFilters 
          selectedVibe={selectedVibe} 
          onVibeSelect={(vibe) => {
            setSelectedVibe(vibe);
            if (vibe) setSearchQuery(''); // Clear text search if they click a vibe
          }} 
        />

        {/* SCENARIO 1: SHOW TEXT SEARCH RESULTS */}
        {isTextSearching && (
          <div className="mt-8">
            <h3 className="text-xl font-bold text-slate-400 mb-6 px-2">
              Search Results for "{searchQuery}"
            </h3>
            {searchResults.length === 0 ? (
              <div className="text-center py-20 text-slate-500 text-xl bg-slate-900/50 rounded-2xl border border-slate-800 border-dashed">
                No movies found. Try another title.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {searchResults.map((movie) => (
                  <MovieCard 
                    key={movie.id}
                    id={movie.id}
                    title={movie.title}
                    year={movie.release_date?.split('-')[0]}
                    imageUrl={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : "https://via.placeholder.com/300x450?text=No+Poster"}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* SCENARIO 2: SHOW VIBE FILTER RESULTS */}
        {isVibeFiltering && (
          <div className="mt-8">
            <h3 className="text-xl font-bold text-slate-400 mb-6 px-2">
              Defined as <span className="text-white">"{selectedVibe}"</span>
            </h3>
            
            {isVibeLoading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-400"></div>
              </div>
            ) : vibeMovies.length === 0 ? (
              <div className="text-center py-20 bg-slate-900/50 rounded-2xl border border-slate-800 border-dashed">
                <h3 className="text-xl font-bold text-white mb-2">No movies found</h3>
                <p className="text-slate-500">No movies have been defined as "{selectedVibe}" yet. Go review one to be the first!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {vibeMovies.map((movie) => (
                  <MovieCard 
                    key={movie.id}
                    id={movie.id}
                    title={movie.title}
                    year={movie.release_date?.split('-')[0]}
                    imageUrl={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : "https://via.placeholder.com/300x450?text=No+Poster"}
                    topWords={[selectedVibe]} // Passes the clicked vibe to the card so it shows up!
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* SCENARIO 3: SHOW DEFAULT MOVIE ROWS */}
        {isDefaultView && (
          <div className="flex flex-col gap-4 mt-8">
            <MovieRow title="Trending This Week" fetchFunction={getTrendingMovies} />
            <MovieRow title="Latest Cinematic Releases" fetchFunction={getLatestReleases} />
            <MovieRow title="Most Defined on Movord" fetchFunction={getPlatformTopMovies} />
            <MovieRow title="Binge on Netflix" fetchFunction={() => getMoviesByProvider(8)} />
            <MovieRow title="Apple TV+ Exclusives" fetchFunction={() => getMoviesByProvider(2)} />
            <MovieRow title="Included with Prime" fetchFunction={() => getMoviesByProvider(119)} />
          </div>
        )}
      </div>
    </main>
  );
};

export default Home;