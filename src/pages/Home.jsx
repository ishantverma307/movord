import { useEffect, useState } from 'react';
import { 
  getTrendingMovies, 
  searchMovies, 
  getLatestReleases, 
  getMoviesByProvider,
  getPlatformTopMovies 
} from '../services/tmdb';
import MovieCard from '../components/MovieCard';
import SearchBar from '../components/SearchBar';
import MovieRow from '../components/MovieRow';
import HeroBanner from '../components/HeroBanner'; // 1. Imported our new Banner!

const Home = () => {
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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

  return (<main className="w-full pt-20 pb-20 ">
      
      {/* 1. HERO BANNER IS NOW OUTSIDE THE PADDING (EDGE TO EDGE!) */}
      {!isSearching && searchQuery.trim() === '' && (
        <HeroBanner />
      )}

      {/* 2. MAIN CONTENT WRAPPER (Responsive Padding) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 md:mt-12">
        
        <div className="mb-8 md:mb-12 text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-3 tracking-tight">
            Define the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">experience.</span>
          </h2>
          <p className="text-slate-500 text-sm md:text-base">Your words define the movie, not the stars.</p>
        </div>

        <SearchBar onSearch={(val) => setSearchQuery(val)} />

        {/* IF SEARCHING: Show the Grid */}
        {isSearching || searchQuery.trim() !== '' ? (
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
                    topWords={["Masterpiece", "Slow"]} 
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* IF NOT SEARCHING: Show the Curated Rows */
          <div className="flex flex-col gap-4 mt-8">
            <MovieRow 
              title="Trending This Week" 
              fetchFunction={getTrendingMovies} 
            />
            
            <MovieRow 
              title="Latest Cinematic Releases" 
              fetchFunction={getLatestReleases} 
            />
            
            <MovieRow 
              title="Most Defined on Movord" 
              fetchFunction={getPlatformTopMovies} 
            />
            
            <MovieRow 
              title="Binge on Netflix" 
              fetchFunction={() => getMoviesByProvider(8)} 
            />
            
            <MovieRow 
              title="Apple TV+ Exclusives" 
              fetchFunction={() => getMoviesByProvider(2)} 
            />

            <MovieRow 
              title="Included with Prime" 
              fetchFunction={() => getMoviesByProvider(119)} 
            />
          </div>
        )}
      </div>
    </main>
  );
};

export default Home;