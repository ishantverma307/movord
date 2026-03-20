import { supabase } from './supabase';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY; 
const BASE_URL = 'https://api.themoviedb.org/3';

// NEW HELPER: Filters out any movie that doesn't have a poster
const filterValidMovies = (movies) => {
  if (!movies || !Array.isArray(movies)) return [];
  return movies.filter(movie => movie.poster_path !== null && movie.poster_path !== undefined);
};

export const getTrendingMovies = async () => {
  try {
    const response = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return filterValidMovies(data.results); 
  } catch (error) {
    console.error("Error fetching trending movies:", error);
    return [];
  }
};

export const getMovieDetails = async (movieId) => {
  try {
    const response = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&append_to_response=credits`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching movie details:", error);
    return null;
  }
};

export const searchMovies = async (query) => {
  try {
    const response = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&include_adult=false`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return filterValidMovies(data.results); 
  } catch (error) {
    console.error("Error searching movies:", error);
    return [];
  }
};

export const getTopRatedMovies = async () => {
  try {
    const response = await fetch(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return filterValidMovies(data.results); 
  } catch (error) {
    console.error("Error fetching top rated:", error);
    return [];
  }
};

export const getPlatformTopMovies = async () => {
  try {
    const { data, error } = await supabase.from('reviews').select('movie_id');
    if (error) throw error;
    
    if (!data || data.length === 0) {
      return await getTopRatedMovies(); 
    }

    const counts = {};
    data.forEach(row => { counts[row.movie_id] = (counts[row.movie_id] || 0) + 1; });

    const topMovieIds = Object.entries(counts)
      .sort((a, b) => b[1] - a[1]) 
      .slice(0, 10)                
      .map(entry => entry[0]);     

    const moviesData = await Promise.all(
      topMovieIds.map(async (id) => {
        const response = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`);
        if (!response.ok) return null;
        return await response.json();
      })
    );

    const validMovies = moviesData.filter(movie => movie !== null);
    return filterValidMovies(validMovies);

  } catch (error) {
    console.error("Error fetching platform top movies:", error);
    return [];
  }
};

export const getLatestReleases = async () => {
  try {
    const response = await fetch(`${BASE_URL}/movie/now_playing?api_key=${API_KEY}`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return filterValidMovies(data.results); 
  } catch (error) {
    console.error("Error fetching latest:", error);
    return [];
  }
};

export const getMoviesByProvider = async (providerId) => {
  try {
    // FIX: Removed 'flatrate' (because Hotstar has a huge free tier) 
    // and lowered the vote count to 100 to catch massive regional hits!
    const response = await fetch(
      `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_watch_providers=${providerId}&watch_region=IN&sort_by=popularity.desc&vote_count.gte=100`
    );
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return filterValidMovies(data.results); 
  } catch (error) {
    console.error("Error fetching by provider:", error);
    return [];
  }
};

// Add this at the bottom of src/services/tmdb.js

export const getMovieProviders = async (movieId) => {
  try {
    const response = await fetch(`${BASE_URL}/movie/${movieId}/watch/providers?api_key=${API_KEY}`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    
    // We specifically target 'IN' to get the correct Indian streaming platforms (Hotstar, Prime, JioCinema, etc.)
    return data.results?.IN || null; 
  } catch (error) {
    console.error("Error fetching providers:", error);
    return null;
  }
};