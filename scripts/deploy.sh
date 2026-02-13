#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
    echo "Usage: $0 <user@host> [image-file]"
    echo "Example: $0 pi@192.168.1.100"
    exit 1
fi

REMOTE="$1"
IMAGE_FILE="${2:-nis2check.tar.gz}"
REMOTE_DIR="~/nis2check"

if [ ! -f "${IMAGE_FILE}" ]; then
    echo "Error: ${IMAGE_FILE} not found. Run ./scripts/build.sh first."
    exit 1
fi

echo "Transferring ${IMAGE_FILE} to ${REMOTE}..."
scp "${IMAGE_FILE}" "${REMOTE}:~/"

echo "Deploying on ${REMOTE}..."
ssh "${REMOTE}" bash -s <<'REMOTE_SCRIPT'
set -euo pipefail

cd ~/nis2check

# Tag current image as previous for rollback
if docker image inspect nis2check:latest >/dev/null 2>&1; then
    echo "Tagging current image as nis2check:previous..."
    docker tag nis2check:latest nis2check:previous
fi

echo "Loading new image..."
docker load < ~/nis2check.tar.gz

echo "Restarting container..."
docker compose down
docker compose up -d

echo "Waiting for health check..."
sleep 3
if wget -q --spider http://localhost:8080/api/health; then
    echo "Deployment successful. Health check passed."
else
    echo "Warning: Health check failed. Check logs with: docker compose logs"
fi

rm -f ~/nis2check.tar.gz
REMOTE_SCRIPT

echo "Deploy complete."
