#!/bin/bash
set -e

echo "🛠 Building all services..."
docker-compose build

echo "🚀 Starting all services in detached mode..."
docker-compose up -d

echo "📖 Showing logs (Ctrl+C to exit)..."
docker-compose logs -f
