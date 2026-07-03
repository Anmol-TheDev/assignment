import React, { useState } from 'react';
import { useAuth } from '../components/ProtectedRoute';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertCircle, RefreshCw } from 'lucide-react';

export const Login: React.FC = () => {
  const { user, loginWithGoogle, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [authenticating, setAuthenticating] = useState(false);

  React.useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async () => {
    setError(null);
    setAuthenticating(true);
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to authenticate with Google. Please try again.');
    } finally {
      setAuthenticating(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#080711] px-4 overflow-hidden">
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-indigo-600/20 blur-[100px] animate-glow-1"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 rounded-full bg-fuchsia-600/15 blur-[120px] animate-glow-2"></div>

      <div className="relative z-10 w-full max-w-md p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-indigo-500/30 hover:shadow-indigo-500/5">
        
        <div className="flex flex-col items-center text-center mb-8">
          <div className="mb-4 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Interview Assignment
          </h1>
          
        </div>

        <div className="mb-6 p-4 rounded-xl bg-slate-900/40 border border-white/[0.04]">
          <div className="flex items-center gap-3">
            <span className={`flex-shrink-0 w-2.5 h-2.5 rounded-full ${isDemoMode ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500 animate-pulse'}`}></span>
            <div className="flex-grow text-left">
              <p className="text-xs font-semibold text-slate-300">
                {isDemoMode ? 'Demo / Simulation Mode' : 'Firebase Real Mode'}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isDemoMode 
                  ? 'No Firebase keys detected. Simulating Google Auth.' 
                  : 'Connected to Firebase. Authenticating using Google Provider.'}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-start gap-3 text-sm text-left">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={authenticating}
          className="group relative w-full py-3.5 px-4 rounded-xl bg-white text-black font-semibold text-sm transition-all duration-200 hover:bg-slate-100 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-3 shadow-lg shadow-white/5 cursor-pointer"
        >
          {authenticating ? (
            <RefreshCw className="w-5 h-5 animate-spin text-slate-800" />
          ) : (
            <>
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span>Sign in with Google</span>
            </>
          )}
        </button>

        <div className="mt-8 text-center text-xs text-slate-500">
          Built for evaluation • Preserves 24h session TTL
        </div>
      </div>
    </div>
  );
};
