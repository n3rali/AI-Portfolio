import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { hasSupabaseEnv, supabaseAnonKey, supabaseUrl } from "./config";

export function isSupabaseConfigured() {
  return hasSupabaseEnv();
}

/** Cookie-bound Supabase client for Server Components, Actions and Route Handlers. */
export async function createClient() {
  const store = await cookies();

  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll() {
        return store.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            store.set(name, value, options),
          );
        } catch {
          // Called from a Server Component render — middleware refreshes the session.
        }
      },
    },
  });
}

/** Returns the signed-in user or null (server-verified). */
export async function getSessionUser() {
  if (!hasSupabaseEnv()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
