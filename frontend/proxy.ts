import { NextResponse } from "next/server";

import {
  ACCESS_COOKIE,
  ID_COOKIE,
  REFRESH_COOKIE,
  clearSessionCookies,
  setSessionCookies,
} from "@/lib/auth/cookies";
import { isValidAccessToken, refreshTokens } from "@/lib/auth/tokens";
import type { TokenSet } from "@/lib/auth/tokens";

import type { NextRequest } from "next/server";

async function resolveSession(request: NextRequest): Promise<{
  authenticated: boolean;
  refreshed?: TokenSet;
}> {
  if (await isValidAccessToken(request.cookies.get(ACCESS_COOKIE)?.value)) {
    return { authenticated: true };
  }

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return { authenticated: false };

  try {
    const refreshed = await refreshTokens(refreshToken);
    return { authenticated: true, refreshed };
  } catch (error) {
    console.warn("Session refresh failed:", error);
    return { authenticated: false };
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await resolveSession(request);

  if (pathname.startsWith("/login")) {
    if (session.authenticated) return NextResponse.redirect(new URL("/admin", request.url));
    return NextResponse.next();
  }

  if (!session.authenticated) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    clearSessionCookies(response);
    return response;
  }

  if (!session.refreshed) return NextResponse.next();

  // Forward the fresh tokens to this request's server components and actions,
  // and persist them in the browser for later requests.
  request.cookies.set(ACCESS_COOKIE, session.refreshed.accessToken);
  request.cookies.set(ID_COOKIE, session.refreshed.idToken);
  const response = NextResponse.next({ request: { headers: request.headers } });
  setSessionCookies(response, session.refreshed);
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
