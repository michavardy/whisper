#!/usr/bin/env bash
set -e

# Color definitions
GREEN=$(tput setaf 2)
RED=$(tput setaf 1)
YELLOW=$(tput setaf 3)
BOLD=$(tput bold)
RESET=$(tput sgr0)

echo "${BOLD}================ Docker Compose Health Report ================${RESET}"
printf "%-25s %-15s %s\n" "CONTAINER" "STATUS" "LAST LOGS"
printf "%-25s %-15s %s\n" "---------" "------" "---------"

# Get all container IDs from docker-compose
containers=$(docker-compose ps -q)

if [ -z "$containers" ]; then
  echo "❌ No containers are running. Start services first with 'docker-compose up -d'"
  exit 1
fi

# Iterate through each container
for container in $containers; do
  name=$(docker inspect --format='{{.Name}}' "$container" | sed 's#/##')
  health=$(docker inspect --format='{{.State.Health.Status}}' "$container" 2>/dev/null || echo "no healthcheck")

  last_logs=$(docker logs --tail 5 "$container" 2>/dev/null | tr '\n' ' ')

  case "$health" in
    healthy)
      status="${GREEN}healthy${RESET}"
      ;;
    unhealthy)
      status="${RED}unhealthy${RESET}"
      ;;
    *)
      status="${YELLOW}no healthcheck${RESET}"
      ;;
  esac

  printf "%-25s %-15s %s\n" "$name" "$status" "$last_logs"
done

echo "${BOLD}==============================================================${RESET}"
