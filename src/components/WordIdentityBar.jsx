import React, { useMemo } from 'react';

const WordIdentityBar = ({ reviews }) => {
  
  const { topFour, totalReviews, othersCount, totalWordsCount } = useMemo(() => {
    if (!reviews || reviews.length === 0) return { topFour: [], totalReviews: 0, othersCount: 0, totalWordsCount: 0 };

    const counts = {};
    let totalWords = 0;

    // Flatten all the 3-word arrays and count them
    reviews.forEach(review => {
      review.words.forEach(word => {
        counts[word] = (counts[word] || 0) + 1;
        totalWords++;
      });
    });

    // Sort them from highest to lowest
    const sortedWords = Object.entries(counts)
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count);

    // Grab exactly the top 4
    const topFour = sortedWords.slice(0, 4);
    const topFourVotes = topFour.reduce((acc, curr) => acc + curr.count, 0);
    
    return {
      topFour,
      totalReviews: reviews.length,
      othersCount: totalWords - topFourVotes, // Everything else goes here
      totalWordsCount: totalWords
    };
  }, [reviews]);

  if (totalReviews === 0) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-xl p-6 text-center mb-8">
        <p className="text-slate-500 italic">No words yet. Be the first to define this movie.</p>
      </div>
    );
  }

  // 4 Colors for our top 4 words
  const colors = ['bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500'];

  return (
    <div className="w-full mb-10 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
      <div className="flex justify-between items-end mb-4">
        <h3 className="text-slate-300 text-sm uppercase tracking-widest font-bold">Word Identity</h3>
        <span className="text-slate-500 text-xs font-medium">{totalReviews} Reviews</span>
      </div>

      {/* THE SEGMENTED BAR */}
      <div className="h-4 w-full flex rounded-full overflow-hidden border border-slate-950 shadow-inner mb-6 bg-slate-800">
        {topFour.map((item, index) => {
          const widthPercentage = (item.count / totalWordsCount) * 100;
          return (
            <div 
              key={item.word}
              style={{ width: `${widthPercentage}%` }}
              className={`${colors[index]} h-full transition-all duration-1000 ease-out hover:brightness-110 cursor-help`}
              title={`${item.word}: ${widthPercentage.toFixed(1)}%`}
            />
          );
        })}
        
        {/* The "Others" Section in the Bar */}
        {othersCount > 0 && (
          <div 
            style={{ width: `${(othersCount / totalWordsCount) * 100}%` }}
            className="bg-slate-700 h-full opacity-50 cursor-help"
            title={`Other words: ${((othersCount / totalWordsCount) * 100).toFixed(1)}%`}
          />
        )}
      </div>

      {/* THE LEGEND */}
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {topFour.map((item, index) => {
          // THE MATH FIX: Calculate percentage based on total words pool!
          const displayPercentage = ((item.count / totalWordsCount) * 100).toFixed(0);
          
          return (
            <div key={item.word} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${colors[index]} shadow-[0_0_8px_currentColor] opacity-80`}></div>
              <span className="text-sm text-slate-200 font-bold tracking-wide">{item.word}</span>
              <span className="text-xs text-slate-500 font-mono">{displayPercentage}%</span>
            </div>
          );
        })}
        
        {/* The "Others" Section in the Legend */}
        {othersCount > 0 && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-slate-700 opacity-50"></div>
            <span className="text-sm text-slate-400 font-bold tracking-wide">Others</span>
            <span className="text-xs text-slate-500 font-mono">{((othersCount / totalWordsCount) * 100).toFixed(0)}%</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default WordIdentityBar;