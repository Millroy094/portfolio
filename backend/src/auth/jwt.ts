import { verify } from "jsonwebtoken";
import { AuthContext } from "../types/auth.js";

export interface JWTPayload {
  sub: string;
  email?: string;
  email_verified?: boolean;
  cognito_username?: string;
  [key: string]: any;
}

const API_KEY_HEADER = "x-api-key";

export function extractAuthContext(request: any): AuthContext {
  const context: AuthContext = {
    isPublic: false,
  };

  const authHeader = request.headers?.authorization || request.headers?.Authorization;
  const apiKey = request.headers?.[API_KEY_HEADER];

  // Check for API Key (public access)
  if (apiKey) {
    context.apiKey = apiKey;
    context.isPublic = true;
    return context;
  }

  // Check for Bearer token (authenticated access)
  if (authHeader && typeof authHeader === "string") {
    const parts = authHeader.split(" ");
    if (parts.length === 2 && parts[0].toLowerCase() === "bearer") {
      try {
        const token = parts[1];
        // Note: In production, you should verify the JWT signature
        // For now, we decode it without verification as API Gateway authorizer
        // has already validated the JWT
        const decoded = verify(token, process.env.JWT_SECRET || "dummy", {
          algorithms: ["HS256", "RS256"],
        }) as JWTPayload;

        context.userId = decoded.sub;
        return context;
      } catch (error) {
        console.warn("Failed to decode JWT:", error);
        return context;
      }
    }
  }

  return context;
}

export function requireAuth(context: AuthContext): void {
  if (!context.userId) {
    throw new Error("Unauthorized: Valid JWT token required");
  }
}

export function requireAdmin(context: AuthContext): void {
  requireAuth(context);
  // Additional admin check can be added here if needed
  // For now, any authenticated user is considered admin
}

export function allowPublicRead(context: AuthContext): void {
  if (!context.isPublic && !context.userId) {
    throw new Error("Unauthorized: Valid API key or JWT token required");
  }
}
