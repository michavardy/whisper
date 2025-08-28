#!/bin/bash
# scripts/clean.sh - Windows Git Bash compatible

PORTS=(3000 5000 9092 2181 8025 27017)

echo "Checking and freeing up ports..."
for PORT in "${PORTS[@]}"; do
  echo "Checking port $PORT..."
  # Feed netstat lines for this port
  while read -r line; do
    PID=$(echo $line | awk '{print $5}')
    if [[ "$PID" != "" ]]; then
      echo "Port $PORT is in use by PID $PID"
      taskkill //PID "$PID" //F || echo "Failed to kill PID $PID (may require admin)"
    fi
  done < <(netstat -ano | findstr ":$PORT" | findstr LISTENING)
done

echo "Stopping Docker Compose containers..."
docker-compose down

echo "Removing stopped containers..."
docker container prune -f

echo "Removing unused volumes..."
docker volume prune -f

echo "Removing unused networks..."
docker network prune -f

echo "Removing dangling images..."
docker image prune -f

echo "Clean complete!"
