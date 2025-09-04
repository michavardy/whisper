#!/usr/bin/env bash
# scripts/clean.sh - Linux-compatible Docker + port cleanup

set -e  # exit on errors

echo "Removing .env..."
rm -rf ./services/backend/.env
rm -rf ./services/frontend/.env
rm -rf ./services/whatsapp/.env

# List of ports to free
PORTS=(3000 5000 9092 2181 8025 27017 8083)

echo "Checking and freeing up ports..."
for PORT in "${PORTS[@]}"; do
    echo "Checking port $PORT..."
    # Find PIDs listening on the port
    PIDS=$(lsof -ti tcp:"$PORT" || true)
    if [[ -n "$PIDS" ]]; then
        echo "Port $PORT is in use by PID(s): $PIDS"
        echo "$PIDS" | xargs -r kill -9
        echo "Killed processes on port $PORT"
    else
        echo "Port $PORT is free"
    fi
done

echo "Stopping Docker Compose containers..."
docker-compose down -v

echo "Removing stopped containers..."
docker container prune -f

echo "Removing unused volumes..."
docker volume prune -f

echo "Removing unused networks..."
docker network prune -f

echo "Removing dangling images..."
docker image prune -f

echo "Clean complete!"
