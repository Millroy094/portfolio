import "reflect-metadata";

import { graphql } from "graphql";
import { buildSchemaSync } from "type-graphql";

import { authChecker, authenticate, type Context } from "./auth.js";
import { ProfileResolver } from "./graphql/resolvers.js";

import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";

const schema = buildSchemaSync({
  resolvers: [ProfileResolver],
  authChecker,
  validate: false,
});

interface GraphQLRequest {
  query?: string;
  variables?: Record<string, unknown>;
  operationName?: string;
}

function respond(statusCode: number, body: unknown): APIGatewayProxyStructuredResultV2 {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function parseBody(event: APIGatewayProxyEventV2): GraphQLRequest | null {
  if (!event.body) return null;
  const raw = event.isBase64Encoded ? Buffer.from(event.body, "base64").toString("utf8") : event.body;
  try {
    return JSON.parse(raw) as GraphQLRequest;
  } catch {
    return null;
  }
}

export const handler = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyStructuredResultV2> => {
  if (event.requestContext.http.method !== "POST") {
    return respond(405, { errors: [{ message: "Method not allowed" }] });
  }

  const request = parseBody(event);
  if (!request?.query) {
    return respond(400, { errors: [{ message: "Request body must include a GraphQL query" }] });
  }

  const contextValue: Context = { user: await authenticate(event.headers.authorization) };

  const result = await graphql({
    schema,
    source: request.query,
    variableValues: request.variables,
    operationName: request.operationName,
    contextValue,
  });

  if (result.errors) {
    result.errors.forEach((error) => console.error("GraphQL error:", error.message, error.path));
  }

  return respond(200, result);
};
