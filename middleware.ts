import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";

/**
 * Refreshes the Supabase session on every request and guards /admin.
 * Writes nothing else — the public site is public.
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Public pages skip the auth round-trip entirely — it only matters for the
  // studio, and skipping it here saves hundreds of ms on every page load.
  if (
    request.nextUrl.pathname.startsWith("/admin") &&
    env.supabaseUrl &&
    env.supabaseAnonKey
  ) {
    const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;
    const isLogin = pathname === "/admin/login";

    // The authenticated section is /admin; let the login page through so it
    // can render and (on success) actually set the session cookies.
    if (pathname.startsWith("/admin") && !isLogin && !user) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      // Remember where they were headed, but only if it isn't itself login.
      url.search = "";
      if (pathname !== "/admin/login") url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  return response;
}

// Only the studio needs the session refresh. Matching every request (as
// before) cost a Worker middleware invocation on each public page and asset.
export const config = {
  matcher: ["/admin/:path*"],
};