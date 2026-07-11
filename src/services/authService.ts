import { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { UserProfile } from "../types/app";

export type AuthResult = { error: string | null };
export type SignUpResult = AuthResult & { needsEmailConfirmation?: boolean };

export const getCurrentSession = async (): Promise<Session | null> => {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    console.error("[auth] getSession error:", error.message);
    return null;
  }
  return data.session;
};

export const listenToAuthChanges = (callback: (session: Session | null) => void) => {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
};

export const ensureProfile = async (user: User): Promise<UserProfile | null> => {
  if (!supabase) return null;

  const { data: existing, error: fetchError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (fetchError) {
    console.error("[auth] profile fetch error:", fetchError.message);
  }

  if (existing) return existing as UserProfile;

  const fullName = (user.user_metadata?.full_name as string) ?? "";
  const email = user.email ?? "";

  const { data: created, error: insertError } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      full_name: fullName,
      email,
      onboarding_complete: false,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (insertError) {
    console.error("[auth] profile create error:", insertError.message);
    return null;
  }

  return created as UserProfile;
};

export const signUp = async (email: string, password: string, fullName: string): Promise<SignUpResult> => {
  if (!supabase) return { error: "Supabase is not configured. Add environment variables." };

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { full_name: fullName.trim() },
    },
  });

  if (error) return { error: error.message };

  if (data.user) {
    await ensureProfile(data.user);
  }

  // If email confirmation is enabled in Supabase, session will be null
  if (!data.session) {
    return { error: null, needsEmailConfirmation: true };
  }

  return { error: null, needsEmailConfirmation: false };
};

export const signIn = async (email: string, password: string): Promise<AuthResult> => {
  if (!supabase) return { error: "Supabase is not configured. Add environment variables." };

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) return { error: error.message };

  if (data.user) {
    await ensureProfile(data.user);
  }

  return { error: null };
};

export const signOut = async (): Promise<void> => {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("[auth] signOut error:", error.message);
    throw new Error(error.message);
  }
};

export const resetPassword = async (email: string): Promise<AuthResult> => {
  if (!supabase) return { error: "Supabase is not configured. Add environment variables." };

  const redirectTo = typeof window !== "undefined" ? `${window.location.origin}/` : undefined;

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });

  return { error: error?.message ?? null };
};

export const getProfile = async (userId: string): Promise<UserProfile | null> => {
  if (!supabase) return null;
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) {
    console.error("[auth] getProfile error:", error.message);
    return null;
  }
  return (data as UserProfile) ?? null;
};
