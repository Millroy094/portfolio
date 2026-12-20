import "reflect-metadata";
import { ApolloServer, BaseContext } from "@apollo/server";
import { buildSchema } from "type-graphql";
import { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { extractAuthContext } from "./auth/jwt.js";
import {
  ProfileResolver,
  RoleResolver,
  BadgeResolver,
  ExperienceResolver,
  EducationResolver,
  ProjectResolver,
  MediumPostResolver,
} from "./graphql/resolvers.js";

interface CustomContext extends BaseContext {
  authContext: any;
}

let server: ApolloServer<CustomContext> | null = null;

async function getApolloServer(): Promise<ApolloServer<CustomContext>> {
  if (!server) {
    const schema = await buildSchema({
      resolvers: [
        ProfileResolver,
        RoleResolver,
        BadgeResolver,
        ExperienceResolver,
        EducationResolver,
        ProjectResolver,
        MediumPostResolver,
      ],
    });

    server = new ApolloServer<CustomContext>({
      schema,
      includeStacktraceInErrorResponses: process.env.NODE_ENV !== "production",
    });

    await server.start();
  }

  return server;
}

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": process.env.CORS_ORIGINS || "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-API-Key",
  "Content-Type": "application/json",
};

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  try {
    // Handle CORS preflight
    if (event.requestContext.http.method === "OPTIONS") {
      return {
        statusCode: 200,
        headers: corsHeaders,
      };
    }

    // Extract auth context from request
    const authContext = extractAuthContext(event);

    const apolloServer = await getApolloServer();

    // Parse request body
    let body: any = {};
    if (event.body) {
      body = JSON.parse(event.body);
    }

    // Handle GraphQL request
    const result = await apolloServer.executeOperation(
      {
        query: body.query,
        variables: body.variables,
        operationName: body.operationName,
      },
      { authContext } as any,
    );

    // Extract response
    const statusCode = 200;
    const responseBody = JSON.stringify(result);

    return {
      statusCode,
      headers: corsHeaders,
      body: responseBody,
    };
  } catch (error) {
    console.error("Lambda handler error:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        errors: [
          {
            message: "Internal server error",
          },
        ],
      }),
    };
  }
};
