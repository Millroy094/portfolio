export interface AuthUser {
  sub: string;
  username?: string;
}

export interface Context {
  user?: AuthUser;
}
