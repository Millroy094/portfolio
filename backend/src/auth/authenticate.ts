import { CognitoJwtVerifier } from "aws-jwt-verify";
import type { Jwks } from "aws-jwt-verify/jwk";

import { config } from "../config.js";

import type { AuthUser } from "./context.js";

type Verifier = ReturnType<typeof createVerifier>;

function createVerifier(userPoolId: string, clientId: string) {
  return CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: "access" });
}

let verifier: Verifier | null | undefined;
let localJwks: Promise<void> | undefined;

async function getVerifier(): Promise<Verifier | null> {
  if (verifier === undefined) {
    const { userPoolId, clientId } = config.cognito;
    verifier = userPoolId && clientId ? createVerifier(userPoolId, clientId) : null;
    if (!verifier) {
      console.warn("Cognito is not configured; all write operations will be rejected");
    }
  }
  const localEndpoint = process.env.AWS_ENDPOINT_URL;
  if (verifier && localEndpoint && config.cognito.userPoolId) {
    const jwksUrl = new URL(`/${config.cognito.userPoolId}/.well-known/jwks.json`, localEndpoint);
    localJwks ??= fetch(jwksUrl).then(async (response) => {
      if (!response.ok) throw new Error(`Cognito JWKS request failed (${response.status})`);
      verifier!.cacheJwks((await response.json()) as Jwks);
    }).catch((error: unknown) => {
      localJwks = undefined;
      console.error("Could not load local Cognito signing keys:", error);
      throw error;
    });
    await localJwks;
  }
  return verifier;
}

export async function authenticate(
  authorization: string | undefined,
): Promise<AuthUser | undefined> {
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!match) return undefined;
  const activeVerifier = await getVerifier();
  if (!activeVerifier) return undefined;

  try {
    const payload = await activeVerifier.verify(match[1]);
    return { sub: payload.sub, username: payload.username as string | undefined };
  } catch (error) {
    console.warn("Rejected access token:", (error as Error).message);
    return undefined;
  }
}
