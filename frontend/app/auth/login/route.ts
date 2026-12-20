import { NextResponse } from "next/server";

import { getAuthConfig, getSiteUrl } from "@/lib/auth/config";
import { OAUTH_COOKIE } from "@/lib/auth/cookies";
import { codeChallenge, randomToken } from "@/lib/auth/pkce";

import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { domain, clientId, identityProvider } = getAuthConfig();
  const siteUrl = getSiteUrl(request.url);
  const state = randomToken();
  const verifier = randomToken();

  const authorizeUrl = new URL(`${domain}/oauth2/authorize`);
  authorizeUrl.search = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: `${siteUrl}/auth/callback`,
    identity_provider: identityProvider,
    scope: "openid email profile",
    state,
    code_challenge: await codeChallenge(verifier),
    code_challenge_method: "S256",
  }).toString();

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set(OAUTH_COOKIE, JSON.stringify({ state, verifier }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/auth",
    maxAge: 600,
  });
  return response;
}
