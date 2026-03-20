import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMovieReviews } from '../services/supabase'; 

const MovieCard = ({ id, title, year, imageUrl }) => {
  const [displayWords, setDisplayWords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWords = async () => {
      setLoading(true);
      const reviews = await getMovieReviews(id);
      
      if (reviews && reviews.length > 0) {
        // Flatten all reviews into one massive list of words
        const allWords = reviews.flatMap(r => r.words || []);
        
        // Count how many times each word was used
        const counts = allWords.reduce((acc, word) => {
          acc[word] = (acc[word] || 0) + 1;
          return acc;
        }, {});

        // Sort them by most popular and grab the top 2
        const sortedWords = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
        setDisplayWords(sortedWords.slice(0, 2));
      }
      setLoading(false);
    };

    fetchWords();
  }, [id]);

  return (
    <Link 
      to={`/movie/${id}`} 
      className="block group relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-blue-500/50 transition-all duration-300 flex flex-col h-full"
    >
      <div className="aspect-[2/3] bg-slate-800 w-full overflow-hidden shrink-0">
        <img 
          src={imageUrl || "https://via.placeholder.com/300x450"} 
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-lg truncate text-white">{title}</h3>
        <p className="text-slate-500 text-sm mb-3">{year}</p>
        
        {/* mt-auto pushes the tags to the bottom perfectly */}
        <div className="flex flex-wrap gap-2 mt-auto">
          {loading ? (
            <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-1 bg-slate-800 text-slate-500 rounded-md animate-pulse">
              Loading...
            </span>
          ) : displayWords.length > 0 ? (
            displayWords.map(word => (
              <span key={word} className="text-[10px] uppercase tracking-wider font-bold px-2 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-md">
                {word}
              </span>
            ))
          ) : (
            <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-1 bg-slate-800 text-slate-500 rounded-md italic">
              Not Rated
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;