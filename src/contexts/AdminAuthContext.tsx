import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

type AdminAuthState = {
  loading: boolean;       // initial session + admin-check loading
  session: Session | null;
  user: User | null;
  isAdmin: boolean | null; // null = unknown (still checking)
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
};

const AdminAuthContext = createContext<AdminAuthState | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const checkedUserIdRef = useRef<string | null>(null);

  const checkAdmin = useCallback(async (u: User) => {
    try {
      const { data } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', u.id)
        .maybeSingle();
      setIsAdmin(!!data);
    } catch {
      // Do not log the user out on a temporary query error.
      // Keep prior known admin state if we have one, otherwise mark unknown.
      setIsAdmin((prev) => (prev === null ? false : prev));
    }
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data: sessionRes } = await supabase.auth.getSession();
        if (!active) return;
        setSession(sessionRes.session ?? null);

        if (sessionRes.session) {
          const { data: userRes } = await supabase.auth.getUser();
          if (!active) return;
          const u = userRes.user ?? null;
          setUser(u);
          if (u) {
            checkedUserIdRef.current = u.id;
            await checkAdmin(u);
          } else {
            setIsAdmin(false);
          }
        } else {
          setUser(null);
          setIsAdmin(false);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      // Supabase: never await another Supabase call inside this callback (it can
      // deadlock the client, e.g. "Verifying access" forever). Run it right after.
      setTimeout(async () => {
        if (!active) return;
        setSession(newSession ?? null);
        const u = newSession?.user ?? null;
        setUser(u);
  
        if (event === 'SIGNED_OUT') {
          setIsAdmin(false);
          checkedUserIdRef.current = null;
          return;
        }
  
        if (u && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')) {
          // Re-check admin only if we don't already have a confirmed state for this user
          if (checkedUserIdRef.current !== u.id || isAdmin === null) {
            checkedUserIdRef.current = u.id;
            await checkAdmin(u);
          }
        }
  
        if (!u) {
          setIsAdmin(false);
        }
      }, 0);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkAdmin]);

  const signIn = useCallback<AdminAuthState['signIn']>(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<AdminAuthState>(
    () => ({
      loading,
      session,
      user,
      isAdmin,
      signIn,
      signOut,
    }),
    [loading, session, user, isAdmin, signIn, signOut]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
