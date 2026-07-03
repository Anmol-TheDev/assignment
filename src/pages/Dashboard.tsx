import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search } from 'lucide-react';
import { collection, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';

// Subcomponents
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { FilterControls } from '../components/dashboard/FilterControls';
import { EventCard } from '../components/dashboard/EventCard';
import { SkeletonGrid } from '../components/dashboard/SkeletonGrid';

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

const DEFAULT_EVENTS: Event[] = [
  {
    id: 'evt-1',
    name: 'Decentralized Tech Summit 2026',
    description: 'Explore the future of Web3, edge computing, and decentralized AI protocols with industry leaders.',
    date: 'Oct 12, 2026',
    location: 'San Francisco, CA',
    category: 'Tech',
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
    organizer: 'NextGen Protocol Labs',
    price: 'Free'
  },
  {
    id: 'evt-2',
    name: 'Midnight Symphony & Neon Lights',
    description: 'An immersive fusion of live orchestral classical music and cutting-edge electronic beats under a laser sky.',
    date: 'Nov 05, 2026',
    location: 'Austin, TX',
    category: 'Music',
    imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
    organizer: 'SoundWave Productions',
    price: '$45'
  },
  {
    id: 'evt-3',
    name: 'Interstellar Modern Art Exhibit',
    description: 'Walk through holographic canvases and space-inspired interactive installations by global digital artists.',
    date: 'Dec 18, 2026',
    location: 'New York, NY',
    category: 'Art',
    imageUrl: 'https://images.unsplash.com/photo-1531259683007-016a7b628fc3?auto=format&fit=crop&w=800&q=80',
    organizer: 'Prism Digital Gallery',
    price: '$20'
  },
  {
    id: 'evt-4',
    name: 'Silicon Valley Pitch & Venture Night',
    description: 'Watch ten selected pre-seed startups pitch to top-tier general partners and angel networks.',
    date: 'Sep 24, 2026',
    location: 'Palo Alto, CA',
    category: 'Business',
    imageUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
    organizer: 'FounderClub Ventures',
    price: 'Free'
  },
  {
    id: 'evt-5',
    name: 'Redwood Coastal Ultra Marathon',
    description: 'Challenge yourself in a breathtaking 50K trail run through massive ancient redwood forests.',
    date: 'Aug 15, 2026',
    location: 'Eureka, CA',
    category: 'Sports',
    imageUrl: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=800&q=80',
    organizer: 'Wilderness Athletics',
    price: '$75'
  },
  {
    id: 'evt-6',
    name: 'Artisan Food & Vintage Wine Fair',
    description: 'Savor gourmet dishes from Michelin-starred chefs paired with premium organic vintages from local vineyards.',
    date: 'Oct 03, 2026',
    location: 'Napa Valley, CA',
    category: 'Food',
    imageUrl: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=800&q=80',
    organizer: 'Epicurean Alliance',
    price: '$60'
  },
  {
    id: 'evt-7',
    name: 'Interactive UI/UX Design Sprint',
    description: 'Learn advanced design systems, component structures, and motion logic from industry veterans.',
    date: 'Nov 19, 2026',
    location: 'Seattle, WA',
    category: 'Tech',
    imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
    organizer: 'DesignCraft Collective',
    price: 'Free'
  },
  {
    id: 'evt-8',
    name: 'Stand-Up Comedy & Improvisation Show',
    description: 'Enjoy a night of hilarious live stand-up comedy and quick-witted crowd work by national headliners.',
    date: 'Dec 02, 2026',
    location: 'Chicago, IL',
    category: 'Comedy',
    imageUrl: 'https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&w=800&q=80',
    organizer: 'LaughLine Comedy Club',
    price: '$15'
  }
];

export const Dashboard: React.FC = () => {
  const { user, expiry, logout, isDemoMode } = useAuth();
  
  // State variables
  const [events, setEvents] = useState<Event[]>([]);
  const [fetchingEvents, setFetchingEvents] = useState<boolean>(true);
  const [seeding, setSeeding] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lastClickedId, setLastClickedId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<string>('');
  

  // Initialize and load data
  useEffect(() => {
    // Load last clicked ID from localStorage
    const savedId = localStorage.getItem('last_clicked_event_id');
    if (savedId) {
      setLastClickedId(savedId);
    }

    fetchEventsFromFirestore();
  }, []);

  // Countdown timer for TTL Session
  useEffect(() => {
    const updateSessionStates = () => {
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

  // Fetch events from Firestore, or seed if empty
  const fetchEventsFromFirestore = async (forceReseed: boolean = false) => {
    setFetchingEvents(true);
    try {
      if (db) {
        const eventsCol = collection(db, 'events');
        const snapshot = await getDocs(eventsCol);
        
        if (snapshot.empty || forceReseed) {
          // If database is empty or we force reset, seed the database
          setSeeding(true);
          
          // Clear current collection items if we are forcing reseed
          if (forceReseed && !snapshot.empty) {
            for (const document of snapshot.docs) {
              await deleteDoc(doc(db, 'events', document.id));
            }
          }

          // Batch upload (Firestore setDoc)
          for (const evt of DEFAULT_EVENTS) {
            await setDoc(doc(db, 'events', evt.id), evt);
          }
          
          // Refetch
          const seededSnapshot = await getDocs(eventsCol);
          const list = seededSnapshot.docs.map((doc) => doc.data() as Event);
          setEvents(list);
          setSeeding(false);
        } else {
          const list = snapshot.docs.map((doc) => doc.data() as Event);
          // Sort to keep order
          list.sort((a, b) => a.id.localeCompare(b.id));
          setEvents(list);
        }
      } else {
        // Fallback for Demo Mode if Firebase keys are missing/mocked
        await new Promise((resolve) => setTimeout(resolve, 1200)); // Simulate networking
        setEvents(DEFAULT_EVENTS);
      }
    } catch (error) {
      console.error('Error fetching events from Firestore:', error);
      // Fail-safe: load default list in UI
      setEvents(DEFAULT_EVENTS);
    } finally {
      setFetchingEvents(false);
    }
  };

  // Reset session expiry utility
  const simulateExpiration = () => {
    const raw = localStorage.getItem('auth_session');
    if (raw) {
      try {
        const session = JSON.parse(raw);
        session.expiry = Date.now() + 5000;
        localStorage.setItem('auth_session', JSON.stringify(session));
        alert('Session expiry set to 5 seconds from now. The countdown timer will expire and trigger auto-logout!');
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Set card last clicked
  const handleCardClick = (id: string) => {
    setLastClickedId(id);
    localStorage.setItem('last_clicked_event_id', id);
  };

  // Filter events based on search query and selected category
  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      const matchesSearch = evt.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || evt.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [events, searchQuery, selectedCategory]);

  // Extract unique categories from events
  const categories = useMemo(() => {
    const cats = new Set(events.map((e) => e.category));
    return ['All', ...Array.from(cats)].sort();
  }, [events]);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 py-8 px-4 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Block Component */}
        <DashboardHeader
          user={user}
          timeLeft={timeLeft}
          isDemoMode={isDemoMode}
          logout={logout}
        />

        {/* Filter Controls Component */}
        <FilterControls
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onResetDB={() => fetchEventsFromFirestore(true)}
          onSimulateExpiry={simulateExpiration}
          seeding={seeding}
          fetchingEvents={fetchingEvents}
        />



        {/* Event Cards Grid or Skeleton Loader */}
        {fetchingEvents ? (
          <SkeletonGrid count={8} />
        ) : filteredEvents.length === 0 ? (
          /* Empty State */
          <div className="py-20 text-center rounded-2xl bg-white/[0.01] border border-white/[0.04]">
            <Search className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white">No events found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              No matching events found for search "{searchQuery}" under category "{selectedCategory}". Try typing another name or clear filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-5 px-4 py-2 rounded-xl bg-white text-black text-xs font-bold hover:bg-slate-100 transition-all cursor-pointer"
            >
              Reset Search & Filters
            </button>
          </div>
        ) : (
          /* Cards Grid composing EventCard components */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredEvents.map((evt) => (
              <EventCard
                key={evt.id}
                event={evt}
                isHighlighted={lastClickedId === evt.id}
                onClick={() => handleCardClick(evt.id)}
              />
            ))}
          </div>
        )}
        
      </div>
    </div>
  );
};
