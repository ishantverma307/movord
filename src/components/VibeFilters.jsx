import React from 'react';

// The "Power 20" words we curated
const VIBE_CHIPS = [
  "Masterpiece", "Cult-Classic", "Underrated", "Must-Watch",
  "Heartwarming", "Tearjerker", "Wholesome", "Devastating",
  "Mind-Bending", "Thought-Provoking", "Philosophical", "Confusing",
  "Epic", "Intense", "Action-Packed", "Slow Burn",
  "Visually Stunning", "Atmospheric", "Nostalgic", "Surreal"
];

const VibeFilters = ({ selectedVibe, onVibeSelect }) => {
  return (
    <div className="w-full relative py-4 mb-6">
      {/* overflow-x-auto allows horizontal scrolling 
        scrollbar-hide (if you have that tailwind plugin) keeps it clean
      */}
      <div className="flex overflow-x-auto gap-3 pb-4 px-4 sm:px-0 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        
        {/* The "Reset" Button */}
        <button
          onClick={() => onVibeSelect(null)}
          className={`px-5 py-2.5 rounded-full font-bold text-sm whitespace-nowrap transition-all shrink-0 ${
            selectedVibe === null
              ? 'bg-white text-slate-900 shadow-[0_0_15px_rgba(255,255,255,0.3)]'
              : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700'
          }`}
        >
          All Movies
        </button>

        {/* The Vibe Buttons */}
        {VIBE_CHIPS.map((vibe) => (
          <button
            key={vibe}
            onClick={() => onVibeSelect(vibe)}
            className={`px-5 py-2.5 rounded-full font-bold text-sm whitespace-nowrap transition-all shrink-0 border ${
              selectedVibe === vibe
                ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-blue-500/50 hover:bg-slate-800'
            }`}
          >
            {vibe}
          </button>
        ))}
      </div>
    </div>
  );
};

export default VibeFilters;