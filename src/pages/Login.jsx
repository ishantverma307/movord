import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { Film, Mail, Lock, User, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        // 1. UNIQUE USERNAME CHECK
         const { data: existingUser} = await supabase
          .from('profiles')
          .select('username')
          .eq('username', username.trim())
          .maybeSingle(); // Returns null if not found, doesn't throw error

        if (existingUser) {
          throw new Error("This username is already taken. Try another!");
        }

        // 2. CREATE AUTH USER
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { 
              display_name: username.trim() 
            }
          }
        });
        
        if (signUpError) throw signUpError;

        // 3. UPDATE PROFILE TABLE
        if (data?.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .update({ username: username.trim() })
            .eq('id', data.user.id);
            
          if (profileError) console.error("Profile sync error:", profileError.message);
        }

        if (data?.user && data?.session === null) {
          setError("Success! Please check your email to confirm your account.");
          setLoading(false);
          return;
        }

        navigate('/');
      } else {
        // LOGIN FLOW
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        if (signInError) throw signInError;
        navigate('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-950">
      {/* Background Decorative Elements */}
      <div className="absolute -top-[40%] -right-[20%] w-[80%] h-[80%] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-[40%] -left-[20%] w-[80%] h-[80%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 z-10 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-3 rounded-2xl mb-4 shadow-lg shadow-blue-500/20">
            <Film size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter text-white">
            {isSignUp ? "Create Account" : "Welcome Back"}
          </h1>
          <p className="text-slate-400 text-sm mt-2 text-center">
            {isSignUp 
              ? "Choose a unique name to represent you on the leaderboard." 
              : "Log in to continue your cinematic journey."}
          </p>
        </div>

        {error && (
          <div className={`flex items-center gap-3 p-4 rounded-xl mb-6 text-sm border 
            ${error.includes("Success") 
              ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" 
              : "bg-red-500/10 border-red-500/50 text-red-400"}`}>
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          
          {isSignUp && (
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Username (e.g. MovieBuff99)"
                required={isSignUp}
                minLength={3}
                maxLength={20}
                value={username}
                // Regex: prevents spaces and special characters for clean usernames
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                className="w-full bg-slate-950/50 border border-slate-800 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
            </div>
          )}

          <div className="relative group">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input 
              type="email" 
              placeholder="Email address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950/50 border border-slate-800 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input 
              type="password" 
              placeholder="Password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950/50 border border-slate-800 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-bold py-4 rounded-xl mt-2 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : (isSignUp ? "Create Account" : "Sign In")}
            {!loading && <ArrowRight size={20} />}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-slate-800 pt-6">
          <p className="text-slate-400 text-sm">
            {isSignUp ? "Already have an account?" : "Ready to join the community?"}
            <button 
              onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
              className="ml-2 text-blue-400 hover:text-blue-300 font-bold transition-colors"
            >
              {isSignUp ? "Sign In" : "Sign Up"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
};

export default Login;