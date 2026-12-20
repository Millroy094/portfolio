#!/bin/bash

set -e

echo "🚀 Starting local development environment with MiniStack + Stackport..."
echo

# Start Docker Compose services
echo "📦 Starting MiniStack (AWS emulator) and Stackport (web UI)..."
docker-compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 3

# Display service information
echo
echo "✅ Services started successfully!"
echo
echo "📊 Service endpoints:"
echo "  🔌 MiniStack:   http://localhost:4566"
echo "  🎨 Stackport:   http://localhost:3002"
echo "  📝 AWS CLI:     aws --endpoint-url=http://localhost:4566"
echo "  🌍 Region:      eu-west-2"
echo
echo "🎯 Next steps:"
echo "  1. Open Stackport: http://localhost:3002"
echo "  2. Install pnpm dependencies: pnpm install"
echo "  3. Build packages: pnpm build"
echo "  4. Deploy locally: cd infra/local && terraform init && terraform apply"
echo "  5. Start dev server: GRAPHQL_URL=<graphql_url output> pnpm dev"
echo
echo "💡 To stop services: docker-compose down"
echo "💡 To view logs: docker-compose logs -f"
echo


