import React from 'react';
import { Sparkles } from 'lucide-react';

export const ArchitectureQA: React.FC = () => {
  return (
    <div className="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 backdrop-blur-xl animate-fade-in text-left">
      <h3 className="font-extrabold text-emerald-400 text-base mb-3 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-emerald-400" />
        Architecture Question: Where does the event data live when the component is not mounted?
      </h3>
      <div className="space-y-3 text-slate-300 text-sm leading-relaxed">
        <p>
          When the <code>Dashboard</code> component is **not mounted**, the event data lives in the following locations depending on the tier:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-slate-400">
          <li>
            <strong className="text-slate-200">Remote Database (Firestore Cloud):</strong> This is our persistent state. The event documents exist as collections and rows in Google Cloud clusters, independent of whether our client React app is running, minimized, or unmounted.
          </li>
          <li>
            <strong className="text-slate-200">Client Memory Garbage Collection:</strong> Since we fetch data into the local component state (<code>useState</code>) within a <code>useEffect</code>, that variable resides in the browser's RAM heap. Once the component unmounts (e.g. routing away or logging out), this local state is destroyed and garbage-collected.
          </li>
          <li>
            <strong className="text-slate-200">Persistence of Last Visited Highlight:</strong> To ensure that the highlight survives browser reloads and unmounts, the selected event card ID is saved to the browser's <strong className="text-slate-200">localStorage</strong> (disk storage). On page load, this ID is retrieved to recreate the glowing active highlight state dynamically.
          </li>
        </ul>
      </div>
    </div>
  );
};
