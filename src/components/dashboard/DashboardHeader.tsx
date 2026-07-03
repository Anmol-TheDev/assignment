import React from 'react';
import { Grid, Clock, LogOut } from 'lucide-react';

interface UserSession {
  name: string;
  email: string;
  photoURL: string;
}

interface DashboardHeaderProps {
  user: UserSession | null;
  timeLeft: string;
  isDemoMode: boolean;
  logout: () => Promise<void>;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  user,
  timeLeft,
  isDemoMode,
  logout
}) => {
  return (
    <header className="flex flex-col md:flex-row gap-6 md:items-center justify-between pb-6 border-b border-white/[0.06]">
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
          <Grid className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
            EventHub <span className="text-xs bg-indigo-500/20 text-indigo-300 font-semibold px-2 py-0.5 rounded-full border border-indigo-500/20">v2.0</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">Explore global premium gathers synced with Google Firestore</p>
        </div>
      </div>

      {/* User & TTL widgets */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Session Widget */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/[0.02] border border-white/[0.04] backdrop-blur-md">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <div className="text-[11px] text-slate-400 font-medium">
            Session Left: <span className="font-mono text-indigo-300 font-semibold">{timeLeft}</span>
          </div>
        </div>

        {/* Profile Info */}
        <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/[0.02] border border-white/[0.04] backdrop-blur-md">
          <img
            src={user?.photoURL || 'https://api.dicebear.com/7.x/bottts/svg?seed=fallback'}
            alt={user?.name}
            className="w-6 h-6 rounded-full border border-indigo-500/30 object-cover"
          />
          <div className="hidden sm:block text-left">
            <p className="text-[11px] font-semibold text-white leading-tight">{user?.name}</p>
            <p className="text-[9px] text-slate-500 leading-tight">{isDemoMode ? 'Demo Session' : 'Firebase Session'}</p>
          </div>
        </div>

        {/* Logout button */}
        <button
          onClick={logout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-xs font-bold transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};
