import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export type AuthUser = {
  name: string;
  email: string;
};

function toAuthUser(email: string, fullName?: string | null): AuthUser {
  const fallbackName = email.split("@")[0] || "User";
  return {
    name: (fullName || fallbackName).trim() || "User",
    email,
  };
}

export async function signUpWithEmail(email: string, password: string, name?: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name: (name || "").trim() || undefined },
    },
  });
  if (error) throw error;
  return data;
}

export async function signInWithEmail(email: string, password: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOutAuth() {
  if (!isSupabaseConfigured) return;
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentSession() {
  if (!isSupabaseConfigured) return null;
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getCurrentAuthUser(): Promise<AuthUser | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  const user = data.user;
  if (!user?.email) return null;
  const fullName = typeof user.user_metadata?.name === "string" ? user.user_metadata.name : null;
  return toAuthUser(user.email, fullName);
}
