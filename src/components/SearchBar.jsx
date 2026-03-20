import React, { useState, useEffect } from 'react';
import { Search, X, Loader2 } from 'lucide-react';

const SearchBar = ({ onSearch, isSearching }) => {
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      onSearch(searchTerm);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, onSearch]);

  const handleClear = () => {
    setSearchTerm('');
    onSearch(''); 
  };

  return (
    <div className="relative max-w-xl mx-auto mb-12 group">
      {/* Dynamic Icon: Shows a Spinner if searching, otherwise the Magnifying Glass */}
      <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
        {isSearching ? (
          <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
        ) : (
          <Search className="h-5 w-5 text-slate-500 group-focus-within:text-blue-500 transition-colors duration-300" />
        )}
      </div>
      
      <input
        type="text"
        value={searchTerm}
        placeholder="Search for a movie, or anime..."
        className="w-full py-4 pl-12 pr-12 bg-slate-900/50 border border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder:text-slate-600 text-slate-100 shadow-lg"
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      
      {/* Only show the 'X' if they have typed something AND it's not currently loading */}
      {searchTerm && !isSearching && (
        <button
          onClick={handleClear}
          className="absolute inset-y-0 right-4 flex items-center text-slate-500 hover:text-red-400 transition-colors"
          aria-label="Clear search"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;