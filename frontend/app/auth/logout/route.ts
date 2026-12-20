import { NextResponse } from "next/server";

import { getAuthConfig, getSiteUrl } from "@/lib/auth/config";
import { clearSessionCookies } from "@/lib/auth/cookies";

import type { NextRequest } from "next/server";

// POST-only so a cross-site link or image can't sign the admin out.
export async function POST(request: NextRequest) {
  const { domain, clientId } = getAuthConfig();
  const logoutUrl = new URL(`${domain}/logout`);
  logoutUrl.search = new URLSearchParams({
    client_id: clientId,
    logout_uri: `${getSiteUrl(request.url)}/login`,
  }).toString();

  const response = NextResponse.redirect(logoutUrl, 303);
  clearSessionCookies(response);
  return response;
}
