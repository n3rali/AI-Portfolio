/**
 * Cookie used to opt into the labeled demo dataset. It is deliberately a
 * separate mechanism from Supabase auth so demo mode keeps working when
 * Supabase credentials are present in the environment.
 */
export const DEMO_COOKIE = "devfolio_demo";
export const DEMO_COOKIE_VALUE = "1";

export function isDemoCookieValue(value: string | undefined) {
  return value === DEMO_COOKIE_VALUE;
}
