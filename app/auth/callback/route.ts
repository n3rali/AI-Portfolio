import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { hasSupabaseEnv, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";
import { DEMO_COOKIE } from "@/lib/demo/cookie";
import { saveGithubAccount } from "@/lib/github/account";
import { safeInternalPath } from "@/lib/auth/safe-redirect";

// GitHub OAuth callback. Exchanges the code for a Supabase session and returns
// the user to /dashboard. Redirects to /login?error=oauth when it fails.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/dashboard";

  if (!code || !hasSupabaseEnv()) {
    return NextResponse.redirect(new URL("/login?error=oauth", url.origin));
  }

  const store = await cookies();
  const supabase = createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll() {
        return store.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          store.set(name, value, options);
        });
      },
    },
  });

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.session) {
    return NextResponse.redirect(new URL("/login?error=oauth", url.origin));
  }

  // A successful real sign-in always leaves demo mode.
  store.set(DEMO_COOKIE, "", { path: "/", maxAge: 0 });

  // The GitHub provider token is only present on the exchange response. Store
  // it now so repository/commit sync can run without re-authorizing.
  if (data.session.provider_token) {
    try {
      await saveGithubAccount(data.session.user.id, data.session.provider_token);
    } catch (error) {
      // Auth still succeeded; the user can reconnect to grant repo access.
      console.error(
        "GitHub token could not be stored:",
        error instanceof Error ? error.message : "unknown error",
      );
    }
  }

  const safeNext = safeInternalPath(next);
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
