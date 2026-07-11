import { createClient, SupabaseClient } from "@supabase/supabase-js";
import Constants from "expo-constants";
import { Platform } from "react-native";

function readEnv(key: string): string {
  // Expo inlines EXPO_PUBLIC_* at build time via Metro
  const fromProcess = typeof process !== "undefined" ? (process.env as Record<string, string | undefined>)?.[key] : undefined;
  if (fromProcess?.trim()) return fromProcess.trim();

  const extra = Constants.expoConfig?.extra as Record<string, string | undefined> | undefined;
  if (key === "EXPO_PUBLIC_SUPABASE_URL" && extra?.supabaseUrl?.trim()) return extra.supabaseUrl.trim();
  if (key === "EXPO_PUBLIC_SUPABASE_ANON_KEY" && extra?.supabaseAnonKey?.trim()) return extra.supabaseAnonKey.trim();

  return "";
}

export const SUPABASE_URL = readEnv("EXPO_PUBLIC_SUPABASE_URL");
export const SUPABASE_ANON_KEY = readEnv("EXPO_PUBLIC_SUPABASE_ANON_KEY");

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const configError = !SUPABASE_URL && !SUPABASE_ANON_KEY
  ? "Missing EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY"
  : !SUPABASE_URL
    ? "Missing EXPO_PUBLIC_SUPABASE_URL"
    : !SUPABASE_ANON_KEY
      ? "Missing EXPO_PUBLIC_SUPABASE_ANON_KEY"
      : null;

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: Platform.OS === "web",
      storage: Platform.OS === "web" && typeof window !== "undefined" ? window.localStorage : undefined,
    },
  });
}

export const supabase = client;
