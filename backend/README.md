# Backend - GraphQL API

GraphQL API for the portfolio, built with TypeGraphQL and Dynamoose and run as an AWS Lambda
behind a Function URL.

## Commands

```bash
pnpm build        # tsc (decorator metadata) + esbuild bundle -> dist/index.mjs
pnpm type-check
```

## Structure

- `src/index.ts` - Lambda handler (executes the schema with `graphql()`)
- `src/auth.ts` - Cognito access-token verification and `@Authorized` checker
- `src/database/models.ts` - Single-document profile model
- `src/graphql/` - Types and resolvers
- `src/services/s3.ts` - Presigned upload/download URLs for avatars and badges

## API

| Operation | Auth | Purpose |
| --- | --- | --- |
| `profile` | public | The profile, with presigned `avatarUrl` and badge `url`s |
| `assetUrl(key)` | public | Presigned URL for an `avatars/` or `badges/` key |
| `saveProfile(input)` | Cognito access token | Replace the profile |
| `createUploadUrl(kind, fileName, contentType)` | Cognito access token | Presigned PUT for an image upload |

Send `Authorization: Bearer <access token>` for authenticated operations.

## Environment variables

| Name | Description |
| --- | --- |
| `PROFILE_TABLE` | DynamoDB table name |
| `ASSETS_BUCKET` | S3 bucket for uploads |
| `COGNITO_USER_POOL_ID`, `COGNITO_CLIENT_ID` | Token verification; writes are rejected if unset |
| `DYNAMODB_ENDPOINT` | Optional, for local DynamoDB |
