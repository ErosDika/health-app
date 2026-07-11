import { Session, User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { isSupabaseConfigured } from "../lib/supabase";
import * as demo from "../lib/demoBackend";
import {
  ensureProfile,
  getCurrentSession,
  getProfile,
  listenToAuthChanges,
  resetPassword as authResetPassword,
  signIn as authSignIn,
  signOut as authSignOut,
  signUp as authSignUp,
} from "../services/authService";
import { UserProfile } from "../types/app";

export const isDemoMode = !isSupabaseConfigured;

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  configured: boolean;
  isDemo: boolean;
  configError: string | null;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null; needsEmailConfirmation?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const makeDemoUser = (id: string, email: string, fullName: string): User =>
  ({ id, email, user_metadata: { full_name: fullName } }) as User;

const makeDemoSession = (user: User): Session =>
  ({ user, access_token: "demo" }) as Session;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDemoSession = useCallback(() => {
    const s = demo.demoGetSession();
    if (!s) { setSession(null); setUser(null); setProfile(null); return; }
    const u = makeDemoUser(s.userId, s.email, s.fullName);
    setUser(u);
    setSession(makeDemoSession(u));
    setProfile(demo.demoGetProfile(s.userId));
  }, []);

  const loadUserProfile = useCallback(async (authUser: User) => {
    const p = await ensureProfile(authUser);
    setProfile(p);
    return p;
  }, []);

  const handleSession = useCallback(
    async (nextSession: Session | null) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) await loadUserProfile(nextSession.user);
      else setProfile(null);
    },
    [loadUserProfile]
  );

  useEffect(() => {
    if (isDemoMode) {
      loadDemoSession();
      setLoading(false);
      return;
    }

    let active = true;
    (async () => {
      const existing = await getCurrentSession();
      if (!active) return;
      await handleSession(existing);
      if (active) setLoading(false);
    })();

    const unsubscribe = listenToAuthChanges(async (nextSession) => {
      if (!active) return;
      await handleSession(nextSession);
    });

    return () => { active = false; unsubscribe(); };
  }, [handleSession, loadDemoSession]);

  const signUp = async (email: string, password: string, fullName: string) => {
    if (isDemoMode) {
      const { error } = demo.demoSignUp(email, password, fullName);
      if (!error) loadDemoSession();
      return { error, needsEmailConfirmation: false };
    }
    return authSignUp(email, password, fullName);
  };

  const signIn = async (email: string, password: string) => {
    if (isDemoMode) {
      const { error } = demo.demoSignIn(email, password);
      if (!error) loadDemoSession();
      return { error };
    }
    return authSignIn(email, password);
  };

  const signOut = async () => {
    if (isDemoMode) { demo.demoSignOut(); setSession(null); setUser(null); setProfile(null); return; }
    await authSignOut();
    setSession(null); setUser(null); setProfile(null);
  };

  const resetPassword = async (email: string) => {
    if (isDemoMode) return demo.demoResetPassword(email);
    return authResetPassword(email);
  };

  const refreshProfile = useCallback(async () => {
    if (!user?.id) return;
    if (isDemoMode) setProfile(demo.demoGetProfile(user.id));
    else setProfile(await getProfile(user.id));
  }, [user?.id]);

  const value = useMemo(
    () => ({
      user, session, profile, loading,
      configured: true,
      isDemo: isDemoMode,
      configError: null,
      signUp, signIn, signOut, resetPassword, refreshProfile,
    }),
    [user, session, profile, loading, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
