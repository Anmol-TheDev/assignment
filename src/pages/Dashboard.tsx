import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/ProtectedRoute';
import { LogOut, Clock, Database, Info, Copy, Check, ShieldAlert } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user, expiry, logout } = useAuth();
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [rawStorage, setRawStorage] = useState<string>('{}');

  useEffect(() => {
    const updateSessionStates = () => {
      const raw = localStorage.getItem('auth_session');
      setRawStorage(raw || '{}');

      if (!expiry) {
        setTimeLeft('00:00:00');
        return;
      }
      const diff = expiry - Date.now();
      if (diff <= 0) {
        setTimeLeft('00:00:00');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      const pad = (n: number) => n.toString().padStart(2, '0');
      setTimeLeft(`${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`);
    };

    updateSessionStates();
    const interval = setInterval(updateSessionStates, 1000);
    return () => clearInterval(interval);
  }, [expiry]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(rawStorage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const simulateExpiration = () => {
    const raw = localStorage.getItem('auth_session');
    if (raw) {
      try {
        const session = JSON.parse(raw);
        session.expiry = Date.now() + 5000;
        localStorage.setItem('auth_session', JSON.stringify(session));
        alert('Session expiry set to 5 seconds from now. Watch the countdown timer!');
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <div className="relative min-h-screen bg-[#080711] text-slate-100 py-12 px-4 md:px-8 overflow-hidden">
      <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full bg-indigo-600/10 blur-[120px] animate-glow-1"></div>
      <div className="absolute bottom-1/3 left-1/4 w-80 h-80 rounded-full bg-fuchsia-600/10 blur-[100px] animate-glow-2"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        
        <header className="flex justify-between items-center pb-8 border-b border-white/[0.06] mb-12">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white">Auth Console</h2>
              <p className="text-xs text-slate-400">Admin Dashboard & Session Inspector</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/30 text-red-400 text-sm font-semibold transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            
            <div className="p-8 rounded-2xl bg-white/[0.01] border border-white/[0.04] backdrop-blur-xl">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <img
                  src={user?.photoURL || 'https://api.dicebear.com/7.x/bottts/svg?seed=fallback'}
                  alt={user?.name}
                  className="w-20 h-20 rounded-full border-2 border-indigo-500/40 p-0.5 object-cover"
                />
                <div className="text-center sm:text-left space-y-2 flex-grow">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Active Session
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{user?.name}</h1>
                  <p className="text-slate-400 text-sm sm:text-base font-medium">{user?.email}</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/[0.04] backdrop-blur-xl space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-white">localStorage Inspector</h3>
                </div>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] text-xs text-slate-300 transition-all cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>
              </div>

              <div>
                <p className="text-xs text-slate-400 mb-2">
                  Key: <code className="text-indigo-400 font-semibold bg-indigo-500/10 px-1.5 py-0.5 rounded">auth_session</code>
                </p>
                <pre className="p-4 rounded-xl bg-slate-950/60 border border-white/[0.04] text-xs text-emerald-400 font-mono overflow-x-auto leading-relaxed shadow-inner">
                  {JSON.stringify(JSON.parse(rawStorage), null, 2)}
                </pre>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/[0.04] backdrop-blur-xl space-y-4">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-white">What is TTL & Why does it exist?</h3>
              </div>
              <div className="text-sm text-slate-300 space-y-3 leading-relaxed text-left">
                <p>
                  <strong>TTL (Time To Live)</strong> is a mechanism that defines the exact lifespan of data. In web applications, it represents the duration before a user session token or caching object becomes invalid.
                </p>
                <p>
                  <strong>Why it exists:</strong>
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-400 text-xs sm:text-sm">
                  <li><strong className="text-slate-300">Security Enhancement:</strong> Minimizes the window of opportunity for an attacker if local tokens are hijacked or if a user forgets to logout on a public computer.</li>
                  <li><strong className="text-slate-300">Data Freshness:</strong> Ensures that stale profile changes, permission updates, or configuration values are automatically updated.</li>
                  <li><strong className="text-slate-300">Resource Cleanup:</strong> Prevents browser cache and localStorage directories from ballooning with dead files and keys.</li>
                </ul>
              </div>
            </div>

          </div>

          <div className="space-y-8">
            
            <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/[0.04] backdrop-blur-xl flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-white">Session Lifespan</h3>
                </div>
                
                <div className="py-6 text-center">
                  <div className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Time Remaining</div>
                  <div className="text-2xl sm:text-3xl font-black font-mono text-indigo-400 tracking-tight select-none">
                    {timeLeft}
                  </div>
                  <div className="mt-3 text-[11px] text-slate-500">
                    TTL set to: 24 Hours from authentication
                  </div>
                </div>

                <div className="border-t border-white/[0.04] pt-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Current Time:</span>
                    <span className="font-mono text-slate-300">{new Date().toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs mt-2">
                    <span className="text-slate-400">Expiry Time:</span>
                    <span className="font-mono text-slate-300">
                      {expiry ? new Date(expiry).toLocaleTimeString() : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/[0.04] backdrop-blur-xl space-y-4">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-white">Evaluation Utilities</h3>
              </div>
              <p className="text-xs text-slate-400 leading-normal text-left">
                Testing a 24-hour expiration manually is difficult. Click below to shorten your remaining session time to just <strong>5 seconds</strong> to test the auto-logout flow immediately.
              </p>
              <button
                onClick={simulateExpiration}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/30 text-amber-400 text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer"
              >
                Simulate Expiry (5s TTL)
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
