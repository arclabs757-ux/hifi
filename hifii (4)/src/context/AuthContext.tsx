import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppUser, Role } from '../types';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: any;
  appUser: AppUser | null;
  loading: boolean;
  signInWithEmail: (email: string, password?: string) => Promise<void>;
  signUpWithEmail: (email: string, password?: string, name?: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  switchUserRole: (role: Role) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initAuth();
  }, []);

  const initAuth = async () => {
    try {
      setLoading(true);
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        setUser(data.user);
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('email', data.user.email);

        if (profile && profile.length > 0) {
          const matchedProfile = profile[0] as AppUser;
          setAppUser(matchedProfile);
        } else {
          // Direct Supabase authenticated user defaults to SYSTEM_ADMIN
          const defaultAdminUser: AppUser = {
            id: data.user.id || `usr-${Date.now()}`,
            name: data.user.user_metadata?.name || data.user.user_metadata?.full_name || (data.user.email ? data.user.email.split('@')[0] : 'Admin User'),
            email: data.user.email || '',
            role: 'SYSTEM_ADMIN',
            status: 'ACTIVE',
            created_at: new Date().toISOString()
          };
          setAppUser(defaultAdminUser);
        }
      } else {
        setUser(null);
        setAppUser(null);
      }
    } catch (err) {
      console.warn('Auth initialization check:', err);
      setUser(null);
      setAppUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signInWithEmail = async (email: string, password = '') => {
    setLoading(true);
    try {
      const res = await supabase.auth.signInWithPassword({ email, password });
      if (res.error) throw res.error;
      const u = res.data?.user;
      setUser(u);
      
      const { data: profile } = await supabase.from('profiles').select('*').eq('email', email.trim().toLowerCase());
      if (profile && profile.length > 0) {
        setAppUser(profile[0] as AppUser);
      } else if (u) {
        const autoAdmin: AppUser = {
          id: u.id || `usr-${Date.now()}`,
          name: u.user_metadata?.name || u.name || email.split('@')[0],
          email: email.trim().toLowerCase(),
          role: 'SYSTEM_ADMIN',
          status: 'ACTIVE',
          created_at: new Date().toISOString()
        };
        setAppUser(autoAdmin);
      }
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (email: string, password = '', name = 'New User') => {
    setLoading(true);
    try {
      const res = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } }
      });
      if (res.error) throw res.error;
      const u = res.data?.user;
      setUser(u);
      setAppUser(u as AppUser);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
      setAppUser(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    await initAuth();
  };

  const switchUserRole = (role: Role) => {
    if (appUser) {
      const updated = { ...appUser, role };
      setAppUser(updated);
      localStorage.setItem('hifi_auth_user', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        appUser,
        loading,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        refreshUser,
        switchUserRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
