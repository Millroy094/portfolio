# Backend - GraphQL API

Apollo Server GraphQL API running on AWS Lambda.

## Setup

```bash
pnpm install
pnpm dev        # http://localhost:4000/graphql
pnpm build      # Build for Lambda
```

## Structure

- `src/index.ts` - Apollo Server handler
- `src/auth/` - JWT authentication
- `src/database/` - Dynamoose models
- `src/graphql/` - TypeGraphQL resolvers
- `src/services/` - S3 operations

## Build Output

```
dist/           → Lambda function code
layer/nodejs/   → Lambda layer (node_modules)
```

## Environment Variables

```
AWS_REGION=us-east-1
JWT_SECRET=your-secret
COGNITO_USER_POOL_ID=pool-id
```

## Deployment

```bash
pnpm build           # Builds dist/ and layer/
cd infra
terraform apply      # Deploys to Lambda
```

## GraphQL Endpoint

After deployment, available at:
```
https://yourdomain.com/api/graphql
```
