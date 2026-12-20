import { CognitoJwtVerifier } from "aws-jwt-verify";

import type { AuthChecker } from "type-graphql";

export interface AuthUser {
  sub: string;
  username?: string;
}

export interface Context {
  user?: AuthUser;
}

type Verifier = ReturnType<typeof createVerifier>;

function createVerifier(userPoolId: string, clientId: string) {
  return CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: "access" });
}

let verifier: Verifier | null | undefined;

function getVerifier(): Verifier | null {
  if (verifier === undefined) {
    const { COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID } = process.env;
    verifier =
      COGNITO_USER_POOL_ID && COGNITO_CLIENT_ID
        ? createVerifier(COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID)
        : null;
    if (!verifier) {
      console.warn("Cognito is not configured; all write operations will be rejected");
    }
  }
  return verifier;
}

export async function authenticate(authorization: string | undefined): Promise<AuthUser | undefined> {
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

export const authChecker: AuthChecker<Context> = ({ context }) => Boolean(context.user);
