import React, { createContext, useContext, useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';

export interface UserSession {
  name: string;
  email: string;
  photoURL: string;
}

interface AuthContextType {
  user: UserSession | null;
  expiry: number | null;
  loading: boolean;
  isDemoMode: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const SESSION_KEY = 'auth_session';
const TTL_DURATION = 24 * 60 * 60 * 1000;

function getValidLocalStorageSession(): { user: UserSession; expiry: number } | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (session && session.user && typeof session.expiry === 'number') {
      if (Date.now() < session.expiry) {
        return session;
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    }
  } catch (e) {
    console.error('Failed to parse localStorage session', e);
  }
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<{ user: UserSession; expiry: number } | null>(() =>
    getValidLocalStorageSession()
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentSession = getValidLocalStorageSession();
    setSession(currentSession);
    setLoading(false);

    const interval = setInterval(() => {
      const activeSession = getValidLocalStorageSession();
      if (rawSessionExists() && !activeSession) {
        setSession(null);
        if (isFirebaseConfigured && auth) {
          signOut(auth);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const rawSessionExists = () => !!localStorage.getItem(SESSION_KEY);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth && googleProvider) {
        const result = await signInWithPopup(auth, googleProvider);
        if (result.user) {
          const userSession: UserSession = {
            name: result.user.displayName || 'Firebase User',
            email: result.user.email || '',
            photoURL: result.user.photoURL || 'https://api.dicebear.com/7.x/bottts/svg?seed=fallback',
          };
          const expiryTime = Date.now() + TTL_DURATION;
          const newSession = { user: userSession, expiry: expiryTime };
          localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
          setSession(newSession);
        }
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const demoUser: UserSession = {
          name: 'Jane Doe (Demo)',
          email: 'jane.doe@example.com',
          photoURL: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
        };
        const expiryTime = Date.now() + TTL_DURATION;
        const newSession = { user: demoUser, expiry: expiryTime };
        localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
        setSession(newSession);
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        await signOut(auth);
      }
    } catch (error) {
      console.error('Firebase signout error:', error);
    } finally {
      localStorage.removeItem(SESSION_KEY);
      setSession(null);
      setLoading(false);
    }
  };

  const value: AuthContextType = {
    user: session ? session.user : null,
    expiry: session ? session.expiry : null,
    loading,
    isDemoMode: !isFirebaseConfigured,
    loginWithGoogle,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080711] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400 font-medium animate-pulse">Loading session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
