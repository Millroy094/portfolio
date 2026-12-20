namespace NodeJS {
  interface ProcessEnv {
    PUBLIC_URL: string;
    NEXT_PUBLIC_G_TAG: string;
    GRAPHQL_URL?: string;
    COGNITO_DOMAIN?: string;
    COGNITO_CLIENT_ID?: string;
    COGNITO_USER_POOL_ID?: string;
    OIDC_PROVIDER_NAME?: string;
  }
}
