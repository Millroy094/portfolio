import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ACCESS_COOKIE } from "@/lib/auth/cookies";

interface GraphQLResponse<T> {
  data?: T;
  errors?: { message: string }[];
}

interface RequestOptions {
  authenticated?: boolean;
  /** Seconds to reuse a cached public response; authenticated requests are never cached. */
  revalidate?: number;
}

function endpoint(): string {
  const url = process.env.GRAPHQL_URL;
  if (!url) throw new Error("GRAPHQL_URL is not configured");
  return url;
}

export async function graphqlRequest<T>(
  query: string,
  variables: Record<string, unknown> = {},
  { authenticated = false, revalidate }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };

  if (authenticated) {
    const token = (await cookies()).get(ACCESS_COOKIE)?.value;
    if (!token) redirect("/login");
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(endpoint(), {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
    ...(authenticated || revalidate === undefined
      ? { cache: "no-store" as const }
      : { next: { revalidate } }),
  });

  if (!response.ok) {
    throw new Error(`GraphQL request failed with status ${response.status}`);
  }

  const body = (await response.json()) as GraphQLResponse<T>;

  if (body.errors?.length) {
    const message = body.errors.map((error) => error.message).join("; ");
    // Next.js redacts server action error messages in production, so an expired
    // session is surfaced as a navigation instead of an error the client can't read.
    if (authenticated && message.includes("Access denied")) redirect("/login");
    throw new Error(message);
  }

  if (!body.data) throw new Error("GraphQL response contained no data");
  return body.data;
}
