/**
 * Cookie used to opt into the labeled demo dataset. It is deliberately a
 * separate mechanism from Supabase auth so demo mode keeps working when
 * Supabase credentials are present in the environment. Its value is a random
 * per-visitor session id, so each visitor gets an isolated demo copy.
 */
export const DEMO_COOKIE = "devfolio_demo";

const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function newDemoSessionId() {
  return crypto.randomUUID();
}

export function isDemoCookieValue(value: string | undefined): value is string {
  return value !== undefined && SESSION_ID.test(value);
}
