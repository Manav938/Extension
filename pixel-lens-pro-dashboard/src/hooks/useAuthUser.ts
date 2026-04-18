import { useEffect, useState } from "react";
import { type AuthUser, getCurrentAuthUser } from "@/lib/auth";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export function useAuthUser() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const nextUser = await getCurrentAuthUser();
      if (mounted) setUser(nextUser);
    };

    void load();

    if (!isSupabaseConfigured) {
      return () => {
        mounted = false;
      };
    }

    const {
      data: { subscription },
    } = getSupabaseClient().auth.onAuthStateChange(() => {
      void load();
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return {
    user,
    refresh: async () => {
      const nextUser = await getCurrentAuthUser();
      setUser(nextUser);
    },
  };
}
