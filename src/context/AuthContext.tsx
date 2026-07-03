import React, { createContext, useContext, useState, useEffect } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';

export interface UserSession {
  name: string;
  email: string;
  photoURL: string;
}

export interface AuthContextType {
  user: UserSession | null;
  expiry: number | null;
  isLoading: boolean;
  loading: boolean; // Alias for backwards compatibility
  isDemoMode: boolean;
  login: () => Promise<void>;
  loginWithGoogle: () => Promise<void>; // Alias for backwards compatibility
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
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const currentSession = getValidLocalStorageSession();
    setSession(currentSession);
    setIsLoading(false);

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

  const login = async () => {
    setIsLoading(true);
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
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        await signOut(auth);
      }
    } catch (error) {
      console.error('Firebase signout error:', error);
    } finally {
      localStorage.removeItem(SESSION_KEY);
      setSession(null);
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user: session ? session.user : null,
    expiry: session ? session.expiry : null,
    isLoading,
    loading: isLoading,
    isDemoMode: !isFirebaseConfigured,
    login,
    loginWithGoogle: login,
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
