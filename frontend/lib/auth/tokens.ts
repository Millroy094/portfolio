import { CognitoJwtVerifier } from "aws-jwt-verify";

import { getAuthConfig } from "./config";

import type { Jwks } from "aws-jwt-verify/jwk";

export interface TokenSet {
  accessToken: string;
  idToken: string;
  refreshToken?: string;
  expiresIn: number;
}

let verifiers: ReturnType<typeof createVerifiers> | undefined;
let localJwks: Promise<void> | undefined;

function createVerifiers() {
  const { userPoolId, clientId } = getAuthConfig();
  return {
    access: CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: "access" }),
    id: CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: "id" }),
  };
}

async function getVerifiers() {
  verifiers ??= createVerifiers();
  const jwksUrl = process.env.COGNITO_JWKS_URL;
  if (jwksUrl) {
    localJwks ??= fetch(jwksUrl, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Cognito JWKS request failed (${response.status})`);
        const jwks = (await response.json()) as Jwks;
        verifiers!.access.cacheJwks(jwks);
        verifiers!.id.cacheJwks(jwks);
      })
      .catch((error: unknown) => {
        localJwks = undefined;
        console.error("Could not load local Cognito signing keys:", error);
        throw error;
      });
    await localJwks;
  }
  return verifiers;
}

export async function isValidAccessToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    await (await getVerifiers()).access.verify(token);
    return true;
  } catch {
    return false;
  }
}

export async function getUserEmail(idToken: string | undefined): Promise<string | null> {
  if (!idToken) return null;
  try {
    const payload = await (await getVerifiers()).id.verify(idToken);
    return typeof payload.email === "string" ? payload.email : null;
  } catch {
    return null;
  }
}

async function requestTokens(params: Record<string, string>): Promise<TokenSet> {
  const { domain, clientId } = getAuthConfig();
  const response = await fetch(`${domain}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId, ...params }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Token request failed (${response.status}): ${await response.text()}`);
  }

  const body = (await response.json()) as {
    access_token: string;
    id_token: string;
    refresh_token?: string;
    expires_in: number;
  };

  return {
    accessToken: body.access_token,
    idToken: body.id_token,
    refreshToken: body.refresh_token,
    expiresIn: body.expires_in,
  };
}

export function exchangeCode(code: string, codeVerifier: string, redirectUri: string) {
  return requestTokens({
    grant_type: "authorization_code",
    code,
    code_verifier: codeVerifier,
    redirect_uri: redirectUri,
  });
}

export function refreshTokens(refreshToken: string) {
  return requestTokens({ grant_type: "refresh_token", refresh_token: refreshToken });
}
