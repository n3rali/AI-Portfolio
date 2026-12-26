import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { DEMO_COOKIE, isDemoCookieValue } from "@/lib/demo/cookie";

const PROTECTED = ["/dashboard", "/portfolio", "/resume", "/settings"];

// When Supabase is configured, refresh the auth session and require a user for
// app routes. Without Supabase the app runs in clearly labeled demo mode.
export async function middleware(request: NextRequest) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !anon) return NextResponse.next();

  const demoSession = isDemoCookieValue(request.cookies.get(DEMO_COOKIE)?.value);

  const response = NextResponse.next({ request });
  const supabase = createServerClient(base, anon, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isProtected = PROTECTED.some(
    (p) =>
      request.nextUrl.pathname === p ||
      request.nextUrl.pathname.startsWith(`${p}/`),
  );

  if (isProtected && !user && !demoSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set(
      "next",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );
    const redirect = NextResponse.redirect(url);
    // Keep any refreshed/cleared auth cookies produced by supabase.auth.getUser().
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/portfolio/:path*",
    "/resume/:path*",
    "/settings/:path*",
  ],
};
