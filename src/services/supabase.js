import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Fetches all reviews for a specific movie
export const getMovieReviews = async (movieId) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('words')
      .eq('movie_id', movieId);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching reviews:", error.message);
    return [];
  }
};

// Submits 3 words and automatically attaches the logged-in user!
export const submitMovieReview = async (movieId, words) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id || null; 

    const { error } = await supabase
      .from('reviews')
      .insert([
        { 
          movie_id: movieId, 
          words: words,
          user_id: userId 
        }
      ]);

    if (error) throw error;
    return true; 
    
  } catch (error) {
    console.error("Error submitting review:", error.message);
    return false; 
  }
};

// Checks if the currently logged-in user has already reviewed this movie
export const checkIfUserReviewed = async (movieId) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return false; 

    const { data } = await supabase
      .from('reviews')
      .select('id') 
      .eq('movie_id', movieId)
      .eq('user_id', session.user.id)
      .single(); 

    return !!data; 
  } catch (error) {
    if (error.code !== 'PGRST116') {
      console.error("Error checking review status:", error.message);
    }
    return false; 
  }
};

// UPDATED: Fetches top users and their profile usernames
// UPDATED: Crash-proof Leaderboard fetch
export const getLeaderboardData = async () => {
  try {
    // 1. Fetch all reviews that have a user attached
    const { data: reviewsData, error: reviewsError } = await supabase
      .from('reviews')
      .select('user_id')
      .not('user_id', 'is', null);

    if (reviewsError) throw reviewsError;

    // 2. Count how many reviews each user has
    const counts = {};
    reviewsData.forEach(row => {
      counts[row.user_id] = (counts[row.user_id] || 0) + 1;
    });

    // 3. Fetch the profiles for those specific users
    const userIds = Object.keys(counts);
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('id, username, avatar_url')
      .in('id', userIds);

    // Create a dictionary of profiles for easy lookup
    const profilesMap = {};
    if (profilesData) {
      profilesData.forEach(profile => {
        profilesMap[profile.id] = profile;
      });
    }

    // 4. Merge the counts with the usernames and sort!
    return Object.entries(counts)
      .map(([id, count]) => ({
        id,
        // Grab the real username, or generate a fallback
        username: profilesMap[id]?.username || `Cinephile_${id.substring(0, 4).toUpperCase()}`,
        avatar: profilesMap[id]?.avatar_url || null,
        count
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

  } catch (error) {
    console.error("Error fetching leaderboard:", error.message);
    return [];
  }
};

// WATCHLIST FUNCTIONS

// 1. Fetch the user's entire watchlist
export const getWatchlist = async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return [];

    const { data, error } = await supabase
      .from('watchlist')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching watchlist:", error.message);
    return [];
  }
};

// 2. Check if a specific movie is already in the watchlist
export const checkInWatchlist = async (movieId) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return false;

    const { data } = await supabase
      .from('watchlist')
      .select('id')
      .eq('movie_id', movieId)
      .eq('user_id', session.user.id)
      .single();

    return !!data;
  } catch (error) {
    // FIX: Syntax is corrected, and error is now logged properly
    console.error("Watchlist check error:", error.message);
    return false;
  }
};

// 3. Add or Remove a movie from the watchlist
export const toggleWatchlist = async (movie, isSaved) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return { error: "Please log in to save movies." };

    if (isSaved) {
      // Remove it
      const { error } = await supabase
        .from('watchlist')
        .delete()
        .eq('movie_id', movie.id)
        .eq('user_id', session.user.id);
      
      if (error) throw error;
      return { success: true, saved: false };
    } else {
      // Add it
      const { error } = await supabase
        .from('watchlist')
        .insert([{
          user_id: session.user.id,
          movie_id: movie.id,
          title: movie.title,
          year: movie.release_date?.split('-')[0],
          image_url: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null
        }]);

      if (error) throw error;
      return { success: true, saved: true };
    }
  } catch (error) {
    console.error("Watchlist error:", error.message);
    return { error: error.message };
  }
};
// Fetch all reviews for the currently logged-in user
export const getUserReviews = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.user) return [];

  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false }); // Newest first!

  if (error) {
    console.error("Error fetching user reviews:", error);
    return [];
  }
  
  return data;
};

// Fetch all unique movie IDs that have been tagged with a specific vibe word
export const getMoviesByVibe = async (vibeWord) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('movie_id')
      // This is the magic Supabase command that searches inside arrays!
      .contains('words', [vibeWord]); 

    if (error) {
      console.error("Error fetching movies by vibe:", error);
      return [];
    }

    // Since 50 people might have called Interstellar "Epic", 
    // we get 50 rows of the same movie ID. 
    // We use a JavaScript 'Set' to instantly delete all the duplicates.
    const uniqueMovieIds = [...new Set(data.map(item => item.movie_id))];
    
    return uniqueMovieIds;

  } catch (error) {
    console.error("Unexpected error in getMoviesByVibe:", error);
    return [];
  }
};