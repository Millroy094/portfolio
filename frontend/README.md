# Frontend - Next.js

Next.js application running on AWS Lambda via OpenNext.

## Setup

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # Build for Lambda
```

## Structure

- `app/` - Next.js app directory
- `components/` - React components
- `hooks/` - Custom hooks
- `lib/` - Utilities
- `services/` - API clients

## Configuration

- `next.config.ts` - Next.js config
- `open-next.config.ts` - OpenNext (Lambda) config
- `tailwind.config.ts` - Tailwind CSS

## Build Output

```
.open-next/
├── server/     → Lambda function code
└── static/     → S3 static files
```

## Environment Variables

```
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
```

## Deployment

```bash
pnpm build           # Builds .open-next/
cd infra
terraform apply      # Uploads to Lambda + S3
```
