#!/bin/bash
set -e

echo "🔍 Checking health of all docker-compose services..."

# Get all container names from docker-compose
containers=$(docker-compose ps -q)

if [ -z "$containers" ]; then
  echo "❌ No containers are running. Start services first with 'docker-compose up -d'"
  exit 1
fi

# Iterate through each container
for container in $containers; do
  name=$(docker inspect --format='{{.Name}}' "$container" | sed 's#/##')
  health=$(docker inspect --format='{{.State.Health.Status}}' "$container" 2>/dev/null || echo "no healthcheck")

  if [ "$health" == "healthy" ]; then
    echo "✅ $name is healthy"
  elif [ "$health" == "unhealthy" ]; then
    echo "❌ $name is unhealthy!"
    # Optional: show last few logs
    docker logs --tail 10 "$container"
  else
    echo "⚠️ $name has no healthcheck defined (status: $health)"
  fi
done
