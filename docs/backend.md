# Backend

`backend/` is the GraphQL API for the portfolio, built with TypeGraphQL and Dynamoose and run as an AWS Lambda
behind a Function URL.

## Commands

Run from `backend/` (or prefix with `pnpm --filter=./backend` from the root):

```bash
pnpm build        # tsc (decorator metadata) + esbuild bundle -> dist/index.mjs
pnpm type-check
```

## Structure

```
src/
├── index.ts                 Lambda handler: parse request, run schema, respond
├── config.ts                Environment variables
├── http/lambda.ts           Event parsing and JSON responses
├── auth/                    Cognito token verification, context, @Authorized checker
├── models/                  Dynamoose schema and model (single profile document)
├── repositories/            DynamoDB reads/writes
├── services/                Business logic (profile mapping/validation, S3 asset storage)
└── graphql/
    ├── schema.ts            buildSchemaSync with all resolvers
    ├── enums/  types/  inputs/   One file per GraphQL type
    └── resolvers/           Profile and asset operations
```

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
