export interface AuthConfig {
  domain: string;
  clientId: string;
  userPoolId: string;
  identityProvider: string;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

export function getAuthConfig(): AuthConfig {
  return {
    domain: required("COGNITO_DOMAIN").replace(/\/$/, ""),
    clientId: required("COGNITO_CLIENT_ID"),
    userPoolId: required("COGNITO_USER_POOL_ID"),
    identityProvider: process.env.OIDC_PROVIDER_NAME ?? "Auth",
  };
}

// Behind CloudFront the Lambda sees its own Function URL host, so prefer the
// configured public URL when building OAuth redirect URIs.
export function getSiteUrl(requestUrl: string): string {
  return (process.env.PUBLIC_URL ?? new URL(requestUrl).origin).replace(/\/$/, "");
}
