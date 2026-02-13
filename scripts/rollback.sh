#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
    echo "Usage: $0 <user@host>"
    echo "Example: $0 pi@192.168.1.100"
    exit 1
fi

REMOTE="$1"

echo "Rolling back on ${REMOTE}..."
ssh "${REMOTE}" bash -s <<'REMOTE_SCRIPT'
set -euo pipefail

cd ~/nis2check

if ! docker image inspect nis2check:previous >/dev/null 2>&1; then
    echo "Error: No previous image found. Cannot rollback."
    exit 1
fi

echo "Restoring previous image..."
docker tag nis2check:previous nis2check:latest

echo "Restarting container..."
docker compose down
docker compose up -d

echo "Waiting for health check..."
sleep 3
if wget -q --spider http://localhost:8080/api/health; then
    echo "Rollback successful. Health check passed."
else
    echo "Warning: Health check failed. Check logs with: docker compose logs"
fi
REMOTE_SCRIPT

echo "Rollback complete."
