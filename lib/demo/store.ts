import { createDemoState } from "./dataset";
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
 * Per-user state. Signed-in users (Supabase configured + session) get their own
 * isolated in-memory state seeded from the demo dataset; anonymous demo visitors
 * share the demo state. Without Supabase env there are no users, so everyone is demo.
 */
export async function getStateForUser(): Promise<DemoState> {
  const { getSessionUser } = await import("@/lib/supabase/server");
  const user = await getSessionUser();
  if (!user) return getDemoState();

  const byUser = globalStore as unknown as {
    __devfolioUsers?: Record<string, DemoState>;
  };
  byUser.__devfolioUsers ??= {};
  if (!byUser.__devfolioUsers[user.id]) {
    const seed = createDemoState();
    seed.profile.fullName =
      (user.user_metadata?.full_name as string | undefined) ?? seed.profile.fullName;
    seed.profile.username =
      (user.user_metadata?.user_name as string | undefined) ?? user.id.slice(0, 12);
    seed.profile.avatarUrl =
      (user.user_metadata?.avatar_url as string | undefined) ?? "";
    byUser.__devfolioUsers[user.id] = seed;
  }
  return byUser.__devfolioUsers[user.id];
}

export async function resetStateForUser(): Promise<DemoState> {
  const { getSessionUser } = await import("@/lib/supabase/server");
  const user = await getSessionUser();
  if (!user) return resetDemoState();
  const byUser = globalStore as unknown as {
    __devfolioUsers?: Record<string, DemoState>;
  };
  byUser.__devfolioUsers ??= {};
  byUser.__devfolioUsers[user.id] = createDemoState();
  return byUser.__devfolioUsers[user.id];
}
