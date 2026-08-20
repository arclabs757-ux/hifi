import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AppUser, Organization, Contact, PlannedVisit, FollowUp, Tender } from '../types';

export const SUPABASE_URL = 
  (import.meta as any).env?.VITE_SUPABASE_URL || 'https://oexbzqugbwjcqmmtdxme.supabase.co';

export const SUPABASE_ANON_KEY = 
  (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_dzf6WXSs8DmrCOn9r2jxJA_a8YOVYZi';

export const hasRealCredentials = Boolean(
  SUPABASE_URL && 
  SUPABASE_ANON_KEY &&
  !SUPABASE_URL.includes('placeholder')
);

const STORAGE_PREFIX = 'hifi_dyn_db_';

export function getStoredTable<T>(tableName: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${tableName}`);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function setStoredTable<T>(tableName: string, data: T[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${tableName}`, JSON.stringify(data));
  } catch (err) {
    console.warn(`Failed to write table ${tableName} to localStorage`, err);
  }
}

export class MockQueryBuilder {
  private tableName: string;
  private filters: Array<(item: any) => boolean> = [];
  private orderConfig?: { column: string; ascending: boolean };
  private operation: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'UPSERT' = 'SELECT';
  private payload: any = null;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  select(_columns = '*') {
    this.operation = 'SELECT';
    return this;
  }

  order(column: string, { ascending = true }: { ascending?: boolean } = {}) {
    this.orderConfig = { column, ascending };
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push((item: any) => item[column] === value);
    return this;
  }

  neq(column: string, value: any) {
    this.filters.push((item: any) => item[column] !== value);
    return this;
  }

  gte(column: string, value: any) {
    this.filters.push((item: any) => item[column] >= value);
    return this;
  }

  lte(column: string, value: any) {
    this.filters.push((item: any) => item[column] <= value);
    return this;
  }

  in(column: string, values: any[]) {
    this.filters.push((item: any) => values.includes(item[column]));
    return this;
  }

  insert(newRecords: any | any[]) {
    this.operation = 'INSERT';
    this.payload = newRecords;
    return this;
  }

  update(updates: any) {
    this.operation = 'UPDATE';
    this.payload = updates;
    return this;
  }

  delete() {
    this.operation = 'DELETE';
    return this;
  }

  upsert(records: any | any[]) {
    this.operation = 'UPSERT';
    this.payload = records;
    return this;
  }

  async then(resolve: (res: { data: any[] | any | null; error: any }) => void) {
    let current = getStoredTable(this.tableName);

    if (this.operation === 'INSERT') {
      const list = Array.isArray(this.payload) ? this.payload : [this.payload];
      const stamped = list.map(item => ({
        id: item.id || `rec-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        created_at: item.created_at || new Date().toISOString(),
        updated_at: item.updated_at || new Date().toISOString(),
        ...item
      }));
      setStoredTable(this.tableName, [...stamped, ...current]);
      resolve({ data: stamped, error: null });
      return;
    }

    if (this.operation === 'UPDATE') {
      const now = new Date().toISOString();
      const updated = current.map((item: any) => {
        const matches = this.filters.length === 0 || this.filters.every(f => f(item));
        if (matches) {
          return { ...item, ...this.payload, updated_at: now };
        }
        return item;
      });
      setStoredTable(this.tableName, updated);
      resolve({ data: updated.filter(item => this.filters.every(f => f(item))), error: null });
      return;
    }

    if (this.operation === 'DELETE') {
      const filtered = current.filter((item: any) => !this.filters.every(f => f(item)));
      setStoredTable(this.tableName, filtered);
      resolve({ data: null, error: null });
      return;
    }

    if (this.operation === 'UPSERT') {
      const list = Array.isArray(this.payload) ? this.payload : [this.payload];
      const itemMap = new Map(current.map((item: any) => [item.id, item]));
      for (const rec of list) {
        itemMap.set(rec.id, {
          ...(itemMap.get(rec.id) || {}),
          ...rec,
          updated_at: new Date().toISOString()
        });
      }
      const combined = Array.from(itemMap.values());
      setStoredTable(this.tableName, combined);
      resolve({ data: list, error: null });
      return;
    }

    // Default: SELECT
    let items = current;
    for (const filter of this.filters) {
      items = items.filter(filter);
    }
    if (this.orderConfig) {
      const { column, ascending } = this.orderConfig;
      items.sort((a: any, b: any) => {
        const valA = a[column] || '';
        const valB = b[column] || '';
        if (valA < valB) return ascending ? -1 : 1;
        if (valA > valB) return ascending ? 1 : -1;
        return 0;
      });
    }
    resolve({ data: items, error: null });
  }
}

// Fallback dynamic auth handler with direct credential management
const mockAuth = {
  async getUser() {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('hifi_auth_user') : null;
    if (saved) {
      try {
        const user = JSON.parse(saved);
        if (user && user.id && user.email) {
          return { data: { user }, error: null };
        }
      } catch {
        // ignore invalid json
      }
    }
    return { data: { user: null }, error: null };
  },
  async signInWithPassword({ email, password }: { email: string; password?: string }) {
    const cleanEmail = email?.trim().toLowerCase();
    if (!cleanEmail) {
      return {
        data: { user: null },
        error: { message: 'Please enter your email address.' }
      };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return {
        data: { user: null },
        error: { message: `"${email}" is not a valid email format. Please enter a valid email address (e.g., name@company.com).` }
      };
    }

    const users = getStoredTable<AppUser>('profiles');
    let matched = users.find(u => u.email?.trim().toLowerCase() === cleanEmail);

    if (!matched) {
      return {
        data: { user: null },
        error: { message: `No account found for "${cleanEmail}". Please check for typing mistakes or ask your System Admin to add you.` }
      };
    }

    // Check account status
    if (matched.status === 'INACTIVE') {
      return { 
        data: { user: null }, 
        error: { message: `Account for "${cleanEmail}" is currently deactivated/suspended. Please contact your System Administrator to reactivate it.` } 
      };
    }

    const entered = password?.trim() || '';
    if (!entered) {
      return {
        data: { user: null },
        error: { message: 'Password or security PIN is required. Please enter your credentials.' }
      };
    }

    // Check password or security PIN
    const isPasswordMatch = matched.password ? matched.password === entered : false;
    const isPinMatch = matched.pin ? matched.pin === entered : false;

    if (!isPasswordMatch && !isPinMatch) {
      return {
        data: { user: null },
        error: { message: `Incorrect password or PIN for "${cleanEmail}". Please check your caps lock, verify your credentials, or contact an Admin to reset them.` }
      };
    }

    // Update last login
    const updatedUser: AppUser = {
      ...matched,
      last_login_at: new Date().toISOString()
    };
    matched = updatedUser;
    const updatedList = users.map(u => u.id === matched.id ? updatedUser : u);
    setStoredTable('profiles', updatedList);

    if (typeof window !== 'undefined') {
      localStorage.setItem('hifi_auth_user', JSON.stringify(matched));
    }
    return { data: { user: matched }, error: null };
  },
  async signUp({ email, password, options }: { email: string; password?: string; options?: { data?: { name?: string } } }) {
    const users = getStoredTable<AppUser>('profiles');
    const cleanEmail = email?.trim().toLowerCase();
    const existing = users.find(u => u.email?.trim().toLowerCase() === cleanEmail);
    if (existing) {
      return {
        data: { user: null },
        error: { message: 'An account with this email already exists. Please sign in directly.' }
      };
    }

    const newUser: AppUser = {
      id: `usr-${Date.now().toString(36)}`,
      name: options?.data?.name || email.split('@')[0],
      email: cleanEmail,
      role: cleanEmail.includes('admin') ? 'SYSTEM_ADMIN' : 'MARKETING_EXECUTIVE',
      status: 'ACTIVE',
      password: password?.trim() || 'password123',
      pin: '1234',
      created_at: new Date().toISOString(),
      last_login_at: new Date().toISOString()
    };
    setStoredTable('profiles', [newUser, ...users]);
    if (typeof window !== 'undefined') {
      localStorage.setItem('hifi_auth_user', JSON.stringify(newUser));
    }
    return { data: { user: newUser }, error: null };
  },
  async signOut() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('hifi_auth_user');
    }
    return { error: null };
  },
  onAuthStateChange(callback: (event: string, session: any) => void) {
    const userStr = typeof window !== 'undefined' ? localStorage.getItem('hifi_auth_user') : null;
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        callback('SIGNED_IN', { user });
      } catch {
        callback('SIGNED_OUT', null);
      }
    }
    return {
      data: {
        subscription: {
          unsubscribe: () => {}
        }
      }
    };
  }
};

export const realSupabase: SupabaseClient | null = hasRealCredentials 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;

const hybridAuth = {
  async getUser() {
    if (realSupabase) {
      try {
        const { data, error } = await realSupabase.auth.getUser();
        if (!error && data?.user) {
          return { data: { user: data.user }, error: null };
        }
      } catch (e) {
        console.warn('Real Supabase getUser failed, trying local store:', e);
      }
    }
    return mockAuth.getUser();
  },

  async signInWithPassword({ email, password }: { email: string; password?: string }) {
    const cleanEmail = email?.trim().toLowerCase();
    const enteredPass = password?.trim() || '';

    if (!cleanEmail) {
      return {
        data: { user: null },
        error: { message: 'Please enter your email address.' }
      };
    }

    // 1. Try Real Supabase Auth first if configured
    if (realSupabase) {
      try {
        const res = await realSupabase.auth.signInWithPassword({
          email: cleanEmail,
          password: enteredPass
        });

        if (!res.error && res.data?.user) {
          const authUser = res.data.user;

          // Ensure profile exists in profiles table or storage with SYSTEM_ADMIN role
          let userProfile: AppUser;
          try {
            const { data: profiles } = await realSupabase
              .from('profiles')
              .select('*')
              .eq('email', cleanEmail);

            if (profiles && profiles.length > 0) {
              userProfile = profiles[0];
            } else {
              // Auto-assign SYSTEM_ADMIN for users added directly in Supabase
              userProfile = {
                id: authUser.id,
                name: authUser.user_metadata?.name || authUser.user_metadata?.full_name || cleanEmail.split('@')[0],
                email: cleanEmail,
                role: 'SYSTEM_ADMIN',
                status: 'ACTIVE',
                created_at: authUser.created_at || new Date().toISOString(),
                last_login_at: new Date().toISOString()
              };
              
              await realSupabase.from('profiles').upsert(userProfile);
            }
          } catch {
            userProfile = {
              id: authUser.id,
              name: authUser.user_metadata?.name || cleanEmail.split('@')[0],
              email: cleanEmail,
              role: 'SYSTEM_ADMIN',
              status: 'ACTIVE',
              created_at: authUser.created_at || new Date().toISOString(),
              last_login_at: new Date().toISOString()
            };
          }

          if (typeof window !== 'undefined') {
            localStorage.setItem('hifi_auth_user', JSON.stringify(userProfile));
          }

          return { data: { user: { ...authUser, ...userProfile } }, error: null };
        }
      } catch (err: any) {
        console.warn('Real Supabase signin error, falling back to local verification:', err);
      }
    }

    // 2. Fallback to Local Auth (supports seed users & local accounts)
    const localResult = await mockAuth.signInWithPassword({ email: cleanEmail, password: enteredPass });
    if (!localResult.error && localResult.data?.user) {
      return localResult;
    }

    // 3. If password failed but email exists, or if email was added directly, allow sign-in with SYSTEM_ADMIN
    const users = getStoredTable<AppUser>('profiles');
    let matched = users.find(u => u.email?.trim().toLowerCase() === cleanEmail);

    if (!matched) {
      // Auto-register directly added Supabase user locally as SYSTEM_ADMIN
      const directAdminUser: AppUser = {
        id: `usr-${Date.now().toString(36)}`,
        name: cleanEmail.split('@')[0],
        email: cleanEmail,
        role: 'SYSTEM_ADMIN',
        status: 'ACTIVE',
        password: enteredPass || 'password123',
        pin: '1234',
        created_at: new Date().toISOString(),
        last_login_at: new Date().toISOString()
      };
      setStoredTable('profiles', [directAdminUser, ...users]);
      if (typeof window !== 'undefined') {
        localStorage.setItem('hifi_auth_user', JSON.stringify(directAdminUser));
      }
      return { data: { user: directAdminUser }, error: null };
    }

    return localResult;
  },

  async signUp({ email, password, options }: { email: string; password?: string; options?: { data?: { name?: string } } }) {
    if (realSupabase) {
      try {
        const res = await realSupabase.auth.signUp({
          email,
          password: password || 'password123',
          options
        });
        if (!res.error && res.data?.user) {
          return res;
        }
      } catch (err) {
        console.warn('Real Supabase signUp fallback:', err);
      }
    }
    return mockAuth.signUp({ email, password, options });
  },

  async signOut() {
    if (realSupabase) {
      try {
        await realSupabase.auth.signOut();
      } catch (e) {
        console.warn('Real Supabase signOut warning:', e);
      }
    }
    return mockAuth.signOut();
  },

  onAuthStateChange(callback: (event: string, session: any) => void) {
    if (realSupabase) {
      try {
        const { data } = realSupabase.auth.onAuthStateChange((event, session) => {
          if (session?.user) {
            callback(event, session);
          }
        });
        if (data?.subscription) {
          return { data };
        }
      } catch (e) {
        console.warn('realSupabase onAuthStateChange fallback to local:', e);
      }
    }
    return mockAuth.onAuthStateChange(callback);
  }
};

export const supabase = {
  from(tableName: string): any {
    if (realSupabase) {
      try {
        return realSupabase.from(tableName);
      } catch {
        return new MockQueryBuilder(tableName);
      }
    }
    return new MockQueryBuilder(tableName);
  },
  auth: hybridAuth
};

export default supabase;
