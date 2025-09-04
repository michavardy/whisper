#!/bin/bash
set -e

# Symlink .env into services that need it
echo "copying .env..."
cp .env ./services/backend/.env
cp .env ./services/frontend/.env
cp .env ./services/whatsapp/.env

echo "🛠 Building all services..."
docker-compose build

echo "🚀 Starting all services in detached mode..."
docker-compose up -d

echo "📖 Showing logs (Ctrl+C to exit)..."
docker-compose logs -f
