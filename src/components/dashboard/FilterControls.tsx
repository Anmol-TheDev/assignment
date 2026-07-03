import React from 'react';
import { Search, RotateCcw, ShieldAlert, Info } from 'lucide-react';

interface FilterControlsProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  onResetDB: () => void;
  onSimulateExpiry: () => void;
  seeding: boolean;
  fetchingEvents: boolean;
}

export const FilterControls: React.FC<FilterControlsProps> = ({
  searchQuery,
  setSearchQuery,
  onResetDB,
  onSimulateExpiry,

  seeding,
  fetchingEvents
}) => {
  return (
    <section className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-white/[0.01] border border-white/[0.04] p-4 rounded-2xl backdrop-blur-xl">
      {/* Search bar */}
      <div className="relative flex-grow max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search events by name in real-time..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/40 border border-white/[0.06] focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 text-slate-200 placeholder-slate-500 text-sm font-medium transition-all outline-none"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-300 font-bold"
          >
            Clear
          </button>
        )}
      </div>

      {/* Controls: Reset DB, Sim Expiry, Q&A */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={onResetDB}
          disabled={seeding || fetchingEvents}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-300 text-xs font-semibold transition-all disabled:opacity-40 cursor-pointer"
          title="Deletes current collection and re-inserts sample data"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} />
          <span>Reset & Seed DB</span>
        </button>

        <button
          onClick={onSimulateExpiry}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 text-xs font-semibold transition-all cursor-pointer"
          title="Shorten session TTL to 5 seconds to test auto-logout"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Simulate Expiry</span>
        </button>
      </div>
    </section>
  );
};
