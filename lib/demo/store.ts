import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createDemoState } from "./dataset";
import { DEMO_COOKIE, isDemoCookieValue } from "./cookie";
import type { DemoState } from "./types";
import { hasSupabaseEnv, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";

// In-memory demo store, used only without Supabase (local development): one
// copy per demo session, reset on server restart.
const LOCAL_SESSION = "local";
const globalStore = globalThis as unknown as { __devfolioDemo?: Map<string, DemoState> };
function memory() {
  return (globalStore.__devfolioDemo ??= new Map());
}

export function getDemoState(sessionId = LOCAL_SESSION): DemoState {
  const states = memory();
  let state = states.get(sessionId);
  if (!state) {
    state = createDemoState();
    states.set(sessionId, state);
  }
  return state;
}

export function resetDemoState(sessionId = LOCAL_SESSION): DemoState {
  const state = createDemoState();
  memory().set(sessionId, state);
  return state;
}

async function demoSessionId(): Promise<string | null> {
  const value = (await cookies()).get(DEMO_COOKIE)?.value;
  return isDemoCookieValue(value) ? value : null;
}

// RLS on demo_state only exposes the row whose id matches this header (0006).
function demoClient(sessionId: string) {
  return createSupabaseClient(supabaseUrl(), supabaseAnonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "x-demo-session": sessionId } },
  });
}

async function readPersistedDemoState(sessionId: string): Promise<DemoState | null> {
  try {
    const { data, error } = await demoClient(sessionId)
      .from("demo_state")
      .select("payload")
      .eq("id", sessionId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? (data as { payload: DemoState }).payload : null;
  } catch (error) {
    console.warn(
      "Could not read the persisted demo state; using a fresh demo dataset:",
      error instanceof Error ? error.message : "unknown error",
    );
    return null;
  }
}

/** Persists demo mutations for this visitor so serverless instances share them. */
export async function saveDemoState(state: DemoState): Promise<void> {
  const sessionId = await demoSessionId();
  if (!hasSupabaseEnv()) {
    memory().set(sessionId ?? LOCAL_SESSION, state);
    return;
  }
  if (!sessionId) return;
  const { error } = await demoClient(sessionId).from("demo_state").upsert(
    { id: sessionId, payload: state, updated_at: new Date().toISOString() },
    { onConflict: "id" },
  );
  if (error) {
    console.error("Could not persist demo state:", error.message);
    throw new Error("demo_save_failed");
  }
}

/**
 * Demo mode is implicit when Supabase env is absent, and explicit (opt-in via
 * cookie) when Supabase is configured. The explicit path keeps the labeled
 * demo dataset reachable even when real auth is available.
 */
export async function isDemoMode(): Promise<boolean> {
  if (!hasSupabaseEnv()) return true;
  const store = await cookies();
  return isDemoCookieValue(store.get(DEMO_COOKIE)?.value);
}

/** This visitor's demo state: their persisted copy, or a fresh dataset. */
export async function getDemoStateForRequest(): Promise<DemoState> {
  const sessionId = await demoSessionId();
  if (!hasSupabaseEnv()) return getDemoState(sessionId ?? LOCAL_SESSION);
  if (!sessionId) return createDemoState();
  return (await readPersistedDemoState(sessionId)) ?? createDemoState();
}

/**
 * App state for the current request. Explicit/implicit demo sessions use the
 * shared in-memory dataset; signed-in users get their persisted Supabase data.
 */
export async function getStateForUser(): Promise<DemoState> {
  if (await isDemoMode()) return getDemoStateForRequest();

  const { getSessionUser } = await import("@/lib/supabase/server");
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const { loadUserState } = await import("@/lib/data/user-state");
  return loadUserState(user);
}

export async function resetStateForUser(): Promise<DemoState> {
  if (await isDemoMode()) {
    const seed = createDemoState();
    await saveDemoState(seed);
    return seed;
  }

  const { getSessionUser } = await import("@/lib/supabase/server");
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { loadUserState } = await import("@/lib/data/user-state");
  return loadUserState(user);
}
