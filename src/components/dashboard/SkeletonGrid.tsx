import React from 'react';

interface SkeletonGridProps {
  count?: number;
}

export const SkeletonGrid: React.FC<SkeletonGridProps> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-white/[0.01] border border-white/[0.04] overflow-hidden flex flex-col h-[380px] animate-pulse"
        >
          <div className="h-[180px] bg-white/[0.02] relative">
            <div className="absolute top-3 left-3 w-16 h-5 rounded bg-white/[0.04]" />
          </div>
          <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="h-6 bg-white/[0.03] rounded w-3/4" />
              <div className="h-4 bg-white/[0.02] rounded w-full" />
              <div className="h-4 bg-white/[0.02] rounded w-5/6" />
            </div>
            <div className="space-y-2 pt-2">
              <div className="h-3 bg-white/[0.02] rounded w-1/2" />
              <div className="h-3 bg-white/[0.02] rounded w-2/3" />
            </div>
            <div className="pt-2 flex justify-between items-center border-t border-white/[0.04]">
              <div className="w-8 h-8 rounded-full bg-white/[0.03]" />
              <div className="h-5 bg-white/[0.03] rounded w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
