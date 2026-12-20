import type { TokenSet } from "./tokens";
import type { NextResponse } from "next/server";

export const ACCESS_COOKIE = "pf_at";
export const ID_COOKIE = "pf_id";
export const REFRESH_COOKIE = "pf_rt";
export const OAUTH_COOKIE = "pf_oauth";
// Readable by client JS only as a UI hint (e.g. show the edit link); never trusted for access.
export const SIGNED_IN_COOKIE = "pf_signed_in";

const REFRESH_MAX_AGE = 60 * 60 * 24 * 30;

function secure(): boolean {
  return process.env.NODE_ENV === "production";
}

export function setSessionCookies(response: NextResponse, tokens: TokenSet): void {
  const base = { httpOnly: true, secure: secure(), sameSite: "lax" as const, path: "/" };
  response.cookies.set(ACCESS_COOKIE, tokens.accessToken, { ...base, maxAge: tokens.expiresIn });
  response.cookies.set(ID_COOKIE, tokens.idToken, { ...base, maxAge: tokens.expiresIn });
  if (tokens.refreshToken) {
    response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, { ...base, maxAge: REFRESH_MAX_AGE });
    response.cookies.set(SIGNED_IN_COOKIE, "1", {
      ...base,
      httpOnly: false,
      maxAge: REFRESH_MAX_AGE,
    });
  }
}

export function clearSessionCookies(response: NextResponse): void {
  for (const name of [ACCESS_COOKIE, ID_COOKIE, REFRESH_COOKIE, SIGNED_IN_COOKIE]) {
    response.cookies.delete(name);
  }
}
