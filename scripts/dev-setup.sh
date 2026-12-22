#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

docker compose up -d --wait
pnpm --filter=./backend build
terraform -chdir=infra/local init -input=false
terraform -chdir=infra/local apply -auto-approve -input=false

graphql_url="$(terraform -chdir=infra/local output -raw graphql_url)"
uploads_bucket="$(terraform -chdir=infra/local output -raw uploads_bucket)"
cognito_user_pool_id="$(terraform -chdir=infra/local output -raw cognito_user_pool_id)"
cognito_client_id="$(terraform -chdir=infra/local output -raw cognito_client_id)"
printf '\nFrontend: http://localhost:3000\nGraphQL:  %s\nStackport: http://localhost:3002\nLocal admin: run bash scripts/create-local-admin.sh in another terminal\n\n' "$graphql_url"

GRAPHQL_URL="$graphql_url" \
PUBLIC_URL=http://localhost:3000 \
LOCAL_UPLOADS_BUCKET="$uploads_bucket" \
COGNITO_DOMAIN=http://localhost:4566 \
COGNITO_USER_POOL_ID="$cognito_user_pool_id" \
COGNITO_CLIENT_ID="$cognito_client_id" \
COGNITO_JWKS_URL="http://localhost:4566/$cognito_user_pool_id/.well-known/jwks.json" \
OIDC_PROVIDER_NAME=COGNITO \
exec pnpm dev
