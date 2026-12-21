import { CognitoJwtVerifier } from "aws-jwt-verify";

import { config } from "../config.js";

import type { AuthUser } from "./context.js";

type Verifier = ReturnType<typeof createVerifier>;

function createVerifier(userPoolId: string, clientId: string) {
  return CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: "access" });
}

let verifier: Verifier | null | undefined;

function getVerifier(): Verifier | null {
  if (verifier === undefined) {
    const { userPoolId, clientId } = config.cognito;
    verifier = userPoolId && clientId ? createVerifier(userPoolId, clientId) : null;
    if (!verifier) {
      console.warn("Cognito is not configured; all write operations will be rejected");
    }
  }
  return verifier;
}

export async function authenticate(
  authorization: string | undefined,
): Promise<AuthUser | undefined> {
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  const activeVerifier = getVerifier();
  if (!match || !activeVerifier) return undefined;

  try {
    const payload = await activeVerifier.verify(match[1]);
    return { sub: payload.sub, username: payload.username as string | undefined };
  } catch (error) {
    console.warn("Rejected access token:", (error as Error).message);
    return undefined;
  }
}
