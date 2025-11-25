import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session, AuthChangeEvent } from '@supabase/supabase-js';
import * as authService from '../services/authService';
import * as profileService from '../services/profileService';

// Types
type UserProfile = profileService.Profile;

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userType: 'student' | 'company' | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: any }>;
  signUp: (
    email: string,
    password: string,
    userType: 'student' | 'company',
    metadata?: any
  ) => Promise<{ error?: any }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userType, setUserType] = useState<'student' | 'company' | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Load profile from database
  const loadUserProfile = async (currentUser: User) => {
    try {
      const { data, error } = await profileService.getProfileByUserId(currentUser.id);
      
      if (error) {
        console.error('Error loading profile:', error);
        return;
      }

      if (data) {
        setProfile(data);
        setUserType(data.user_type);
        
        // Update last active
        await profileService.updateLastActive(currentUser.id);
      }
    } catch (error) {
      console.error('Error in loadUserProfile:', error);
    }
  };

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { session, error } = await authService.getSession();
        
        if (session && !error) {
          setSession(session);
          setUser(session.user);
          await loadUserProfile(session.user);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: authListener } = authService.onAuthStateChange(async (user: User | null) => {
      console.log('Auth state changed, user:', user?.id);
      
      if (user) {
        const { session } = await authService.getSession();
        setSession(session);
        setUser(user);
        await loadUserProfile(user);
      } else {
        setSession(null);
        setUser(null);
        setUserType(null);
        setProfile(null);
      }

      setLoading(false);
    });

    // Cleanup subscription
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Sign in function
  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const result = await authService.signIn(email, password);
      
      if (result.error) {
        return { error: result.error };
      }

      if (result.data?.session && result.data?.user) {
        setSession(result.data.session);
        setUser(result.data.user);
        await loadUserProfile(result.data.user);
      }

      return { error: null };
    } catch (error) {
      return { error };
    } finally {
      setLoading(false);
    }
  };

  // Sign up function
  const signUp = async (
    email: string,
    password: string,
    userType: 'student' | 'company',
    metadata?: any
  ) => {
    setLoading(true);
    try {
      const result = await authService.signUp(email, password, userType, metadata);
      
      if (result.error) {
        return { error: result.error };
      }

      // Note: Profile creation should happen in the registration screens after signup
      // because we need additional profile information

      return { error: null };
    } catch (error) {
      return { error };
    } finally {
      setLoading(false);
    }
  };

  // Sign out function
  const signOut = async () => {
    setLoading(true);
    try {
      await authService.signOut();
      setUser(null);
      setSession(null);
      setUserType(null);
      setProfile(null);
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      setLoading(false);
    }
  };

  // Refresh profile (useful after updates)
  const refreshProfile = async () => {
    if (user) {
      await loadUserProfile(user);
    }
  };

  const value: AuthContextType = {
    user,
    session,
    userType,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
