import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Award, Crown } from 'lucide-react';
import { getLeaderboardData } from '../services/supabase';

const Leaderboard = () => {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaders = async () => {
      const data = await getLeaderboardData();
      setLeaders(data);
      setLoading(false);
    };
    fetchLeaders();
  }, []);

  if (loading) {
    return (
      <main className="w-full min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-400"></div>
      </main>
    );
  }

  // Helper function to render different medals for Top 3
  const getRankBadge = (index) => {
    switch(index) {
      case 0: return <Crown size={28} className="text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" />;
      case 1: return <Medal size={26} className="text-slate-300 drop-shadow-[0_0_10px_rgba(203,213,225,0.5)]" />;
      case 2: return <Award size={26} className="text-amber-600 drop-shadow-[0_0_10px_rgba(217,119,6,0.5)]" />;
      default: return <span className="text-xl font-black text-slate-500 w-7 text-center">{index + 1}</span>;
    }
  };

  return (
    <main className="w-full min-h-screen pt-28 px-4 md:px-8 pb-20 relative">
        {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[400px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none z-0" />

      <div className="max-w-4xl mx-auto relative z-10">
        
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-tr from-blue-600 to-emerald-500 p-4 rounded-3xl shadow-lg shadow-blue-500/20">
              <Trophy size={40} className="text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-white mb-4">
            Cinephile <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Leaderboard</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            The top contributors shaping the identity of cinema on Movord. Every defined movie pushes you higher up the ranks.
          </p>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          {/* Header Row */}
          <div className="grid grid-cols-[80px_1fr_100px] md:grid-cols-[100px_1fr_120px] items-center p-6 border-b border-slate-800 bg-slate-950/50">
            <span className="text-slate-500 font-bold text-sm tracking-widest text-center">RANK</span>
            <span className="text-slate-500 font-bold text-sm tracking-widest">CINEPHILE</span>
            <span className="text-slate-500 font-bold text-sm tracking-widest text-right">DEFINED</span>
          </div>

          {/* Leaderboard List */}
          {leaders.length === 0 ? (
            <div className="p-12 text-center text-slate-500 italic">No rankings yet. Be the first to define a movie!</div>
          ) : (
            <div className="flex flex-col">
              {leaders.map((leader, index) => (
                <div 
                  key={leader.id} 
                  className={`grid grid-cols-[80px_1fr_100px] md:grid-cols-[100px_1fr_120px] items-center p-4 md:p-6 border-b border-slate-800/50 transition-colors hover:bg-slate-800/30
                    ${index === 0 ? 'bg-gradient-to-r from-yellow-500/10 to-transparent' : ''}
                    ${index === 1 ? 'bg-gradient-to-r from-slate-400/10 to-transparent' : ''}
                    ${index === 2 ? 'bg-gradient-to-r from-amber-700/10 to-transparent' : ''}
                  `}
                >
                  <div className="flex justify-center">
                    {getRankBadge(index)}
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {leader.avatar ? (
                      <img 
                        src={leader.avatar} 
                        alt={leader.username} 
                        className="w-10 h-10 rounded-full border border-slate-700 object-cover" 
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-bold text-sm uppercase">
                        {leader.username ? leader.username.substring(0, 2) : '??'}
                      </div>
                    )}
                    <span className="font-bold text-white text-sm md:text-base tracking-tight">
                      {leader.username}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="inline-flex items-center justify-center bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-xl px-4 py-2 font-black text-lg">
                      {leader.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default Leaderboard;