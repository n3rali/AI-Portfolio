import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createDemoState } from "./dataset";
import { DEMO_COOKIE, isDemoCookieValue } from "./cookie";
import type { DemoState } from "./types";

// In-memory demo store: changes are real but reset on server restart.
const globalStore = globalThis as unknown as { __devfolioDemo?: DemoState };

export function getDemoState(): DemoState {
  if (!globalStore.__devfolioDemo) {
    globalStore.__devfolioDemo = createDemoState();
  }
  return globalStore.__devfolioDemo;
}

export function resetDemoState(): DemoState {
  globalStore.__devfolioDemo = createDemoState();
  return globalStore.__devfolioDemo;
}

/**
 * Demo mode is implicit when Supabase env is absent, and explicit (opt-in via
 * cookie) when Supabase is configured. The explicit path keeps the labeled
 * demo dataset reachable even when real auth is available.
 */
export async function isDemoMode(): Promise<boolean> {
  const { hasSupabaseEnv } = await import("@/lib/supabase/config");
  if (!hasSupabaseEnv()) return true;
  const store = await cookies();
  return isDemoCookieValue(store.get(DEMO_COOKIE)?.value);
}

/**
 * App state for the current request. Explicit/implicit demo sessions use the
 * shared in-memory dataset; signed-in users get their persisted Supabase data.
 */
export async function getStateForUser(): Promise<DemoState> {
  if (await isDemoMode()) return getDemoState();

  const { getSessionUser } = await import("@/lib/supabase/server");
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const { loadUserState } = await import("@/lib/data/user-state");
  return loadUserState(user);
}

export async function resetStateForUser(): Promise<DemoState> {
  if (await isDemoMode()) return resetDemoState();

  const { getSessionUser } = await import("@/lib/supabase/server");
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { loadUserState } = await import("@/lib/data/user-state");
  return loadUserState(user);
}
