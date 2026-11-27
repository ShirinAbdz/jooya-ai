import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export async function proxy(request: NextRequest) {
  const isApiRoute = request.nextUrl.pathname.startsWith("/api/");

  // "let" because for API routes we rebuild the response after a token refresh.
  let response = isApiRoute
    ? NextResponse.next({ request })
    : createMiddleware(routing)(request);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet, headers) {
          // Update the request cookies first, so what we read later is fresh.
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          // For API routes: rebuild the response so the route handler
          // receives the refreshed cookies (not the old expired ones).
          if (isApiRoute) {
            response = NextResponse.next({ request });
          }

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });

          Object.entries(headers ?? {}).forEach(([name, value]) => {
            response.headers.set(name, value);
          });
        },
      },
    },
  );

  await supabase.auth.getClaims();

  return response;
}

export const config = {
  matcher: "/((?!trpc|_next|_vercel|.*\\..*).*)",
};
