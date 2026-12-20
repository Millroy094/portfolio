import { NextResponse } from "next/server";

import { getSiteUrl } from "@/lib/auth/config";
import { OAUTH_COOKIE, setSessionCookies } from "@/lib/auth/cookies";
import { exchangeCode } from "@/lib/auth/tokens";

import type { NextRequest } from "next/server";

function failure(siteUrl: string, message: string) {
  const response = NextResponse.redirect(`${siteUrl}/login?error=${encodeURIComponent(message)}`);
  response.cookies.delete({ name: OAUTH_COOKIE, path: "/auth" });
  return response;
}

export async function GET(request: NextRequest) {
  const siteUrl = getSiteUrl(request.url);
  const params = request.nextUrl.searchParams;

  const oauthError = params.get("error_description") ?? params.get("error");
  if (oauthError) {
    console.error("OAuth callback error:", oauthError);
    return failure(siteUrl, oauthError);
  }

  let pending: { state?: string; verifier?: string } = {};
  try {
    pending = JSON.parse(request.cookies.get(OAUTH_COOKIE)?.value ?? "{}");
  } catch {
    // Treated as a missing login attempt below.
  }

  const code = params.get("code");
  if (!code || !pending.verifier || params.get("state") !== pending.state) {
    return failure(siteUrl, "Sign in expired or was tampered with. Please try again.");
  }

  try {
    const tokens = await exchangeCode(code, pending.verifier, `${siteUrl}/auth/callback`);
    const response = NextResponse.redirect(`${siteUrl}/admin`);
    response.cookies.delete({ name: OAUTH_COOKIE, path: "/auth" });
    setSessionCookies(response, tokens);
    return response;
  } catch (error) {
    console.error("Token exchange failed:", error);
    return failure(siteUrl, "Sign in failed. Please try again.");
  }
}
