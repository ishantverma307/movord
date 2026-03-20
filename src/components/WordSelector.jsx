import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // CRITICAL IMPORT ADDED
import { submitMovieReview, checkIfUserReviewed, supabase } from '../services/supabase'; 
import { CINEMATIC_WORDS } from '../utils/dictionary'; 

const WordSelector = ({ movieId, movieTitle }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWords, setSelectedWords] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false); 
  const [isLoading, setIsLoading] = useState(true);
  
  // NEW: Track the user state
  const [user, setUser] = useState(null); 

  const filteredWords = CINEMATIC_WORDS.filter(word =>
    word.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const verifyStatus = async () => {
      setIsLoading(true);
      
      // 1. Check if user is logged in
      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user || null;
      setUser(currentUser);

      // 2. Only check database for existing review IF they are logged in
      if (currentUser) {
        const alreadyReviewed = await checkIfUserReviewed(movieId);
        if (alreadyReviewed) {
          setHasSubmitted(true);
        }
      }
      
      setIsLoading(false);
    };
    
    verifyStatus();

    // 3. Listen for auth changes (like logging in from another tab)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, [movieId]);

  const toggleWord = (word) => {
    if (selectedWords.includes(word)) {
      setSelectedWords(selectedWords.filter(w => w !== word));
    } else if (selectedWords.length < 3) {
      setSelectedWords([...selectedWords, word]);
    }
  };

  const handleSubmit = async () => {
    if (selectedWords.length !== 3) return;
    setIsSubmitting(true);

    const success = await submitMovieReview(movieId, selectedWords);

    setIsSubmitting(false);

    if (success) {
      setHasSubmitted(true);
    } else {
      alert("Something went wrong. Open your browser console (F12) to see the exact error!");
    }
  };

  if (isLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 p-10 rounded-2xl shadow-xl flex justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-400"></div>
      </div>
    );
  }

  // GATEKEEPER: If they are NOT logged in, show this and stop rendering!
  if (!user) {
    return (
      <div className="bg-slate-900 border border-dashed border-slate-700 p-10 rounded-2xl shadow-xl text-center">
        <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-500/20">
          <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">Want to define this movie?</h3>
        <p className="text-slate-400 mb-6 max-w-sm mx-auto">Join the community to permanently add your words to the identity of {movieTitle}.</p>
        <Link 
          to="/login" 
          className="inline-block bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20"
        >
          Sign In to Review
        </Link>
      </div>
    );
  }

  if (hasSubmitted) {
    return (
      <div className="bg-slate-900 border border-slate-800 p-10 rounded-2xl shadow-xl text-center">
        <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">Experience Defined.</h3>
        <p className="text-slate-400">Your words have been added to the identity of {movieTitle}.</p>
      </div>
    );
  }

  // The main form rendering goes here...
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
      <input
        type="text"
        placeholder="Search for a feeling (e.g., 'Masterpiece', 'Slow Burn')..."
        className="w-full p-4 mb-6 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-200"
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <div className="flex flex-wrap gap-3 justify-center mb-8 max-h-72 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-slate-700">
        {filteredWords.map(word => {
          const isSelected = selectedWords.includes(word);
          const isMaxed = selectedWords.length === 3;
          
          return (
            <button
              key={word}
              disabled={isMaxed && !isSelected}
              onClick={() => toggleWord(word)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-300 
                ${isSelected 
                  ? 'bg-blue-600 border-blue-400 text-white scale-105 shadow-[0_0_15px_rgba(37,99,235,0.4)]' 
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'}
                ${isMaxed && !isSelected ? 'opacity-30 cursor-not-allowed' : 'opacity-100'}
              `}
            >
              {word}
            </button>
          );
        })}
        
        {filteredWords.length === 0 && (
          <p className="text-slate-500 italic w-full text-center mt-4">No matching words found.</p>
        )}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center border-t border-slate-800 pt-6 gap-4">
        <span className="text-sm font-medium text-slate-400">
          <span className={selectedWords.length === 3 ? "text-emerald-400" : "text-slate-200"}>
            {selectedWords.length}
          </span> / 3 words selected
        </span>
        <button 
          onClick={handleSubmit}
          disabled={selectedWords.length !== 3 || isSubmitting}
          className={`px-8 py-3 rounded-xl font-bold transition-all w-full sm:w-auto
            ${selectedWords.length === 3 
              ? 'bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white shadow-lg' 
              : 'bg-slate-800 text-slate-600 cursor-not-allowed'}
            ${isSubmitting ? 'opacity-75 cursor-wait' : ''}
          `}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </div>
    </div>
  );
};

export default WordSelector;