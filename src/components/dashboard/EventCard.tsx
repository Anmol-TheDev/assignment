import React from 'react';
import { Calendar, MapPin, User, ChevronRight, BookmarkCheck } from 'lucide-react';

interface Event {
  id: string;
  name: string;
  description: string;
  date: string;
  location: string;
  category: string;
  imageUrl: string;
  organizer: string;
  price: string;
}

interface EventCardProps {
  event: Event;
  isHighlighted: boolean;
  onClick: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, isHighlighted, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`group relative rounded-2xl bg-slate-900 border overflow-hidden flex flex-col h-[400px] cursor-pointer transition-all duration-300 ${
        isHighlighted
          ? 'border-indigo-600 bg-indigo-950/15'
          : 'border-white/[0.06] hover:border-indigo-500/40'
      }`}
    >
      {/* Card Image Area */}
      <div className="h-[180px] overflow-hidden relative bg-slate-900 flex-shrink-0">
        <img
          src={event.imageUrl}
          alt={event.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Category Label */}
        <span className="absolute top-3 left-3 bg-slate-950/80 text-indigo-300 border border-white/[0.08] text-[10px] font-bold tracking-wide uppercase px-2.5 py-0.5 rounded-full">
          {event.category}
        </span>

        {/* Visited Highlight Badge */}
        {isHighlighted && (
          <span className="absolute top-3 right-3 bg-indigo-600 text-white text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm shadow-black/25">
            <BookmarkCheck className="w-3 h-3" />
            <span>Last Clicked</span>
          </span>
        )}

        {/* Price Tag Overlay */}
        <div className="absolute bottom-3 right-3 bg-slate-950/80 text-white border border-white/[0.06] text-xs font-extrabold px-2.5 py-0.5 rounded-lg">
          {event.price}
        </div>
      </div>

      {/* Card Info Area */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div className="space-y-2">
          {/* Meta information row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 font-semibold">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-600" />
              <span>{event.date}</span>
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-700" />
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-600" />
              <span>{event.location}</span>
            </span>
          </div>

          {/* Title */}
          <h3 className={`text-base font-bold line-clamp-2 transition-colors ${
            isHighlighted ? 'text-indigo-300' : 'text-white group-hover:text-indigo-400'
          }`}>
            {event.name}
          </h3>

          {/* Description */}
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {event.description}
          </p>
        </div>

        {/* Organizer Footer */}
        <div className="pt-3 flex justify-between items-center border-t border-white/[0.04] mt-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <User className="w-3 h-3" />
            </div>
            <span className="text-[10px] text-slate-500 font-bold line-clamp-1 max-w-[120px]">
              {event.organizer}
            </span>
          </div>
          
          <div className="flex items-center gap-0.5 text-[10px] font-bold text-indigo-400 group-hover:text-indigo-300 transition-colors">
            <span>Details</span>
            <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </div>
  );
};
