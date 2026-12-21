import "reflect-metadata";

import { graphql } from "graphql";

import { authenticate } from "./auth/authenticate.js";
import { schema } from "./graphql/schema.js";
import { errorResponse, jsonResponse, parseGraphQLRequest } from "./http/lambda.js";

import type { Context } from "./auth/context.js";
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";

export const handler = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyStructuredResultV2> => {
  if (event.requestContext.http.method !== "POST") {
    return errorResponse(405, "Method not allowed");
  }

  const request = parseGraphQLRequest(event);
  if (!request?.query) {
    return errorResponse(400, "Request body must include a GraphQL query");
  }

  const contextValue: Context = { user: await authenticate(event.headers.authorization) };

  const result = await graphql({
    schema,
    source: request.query,
    variableValues: request.variables,
    operationName: request.operationName,
    contextValue,
  });

  result.errors?.forEach((error) => console.error("GraphQL error:", error.message, error.path));

  return jsonResponse(200, result);
};
