#!/usr/bin/env bash
set -euo pipefail

IMAGE_NAME="nis2check"
TAG="${1:-latest}"
OUTPUT_FILE="nis2check.tar.gz"

echo "Building ${IMAGE_NAME}:${TAG} for linux/arm64..."
docker buildx build \
    --platform linux/arm64 \
    -t "${IMAGE_NAME}:${TAG}" \
    --load \
    .

echo "Saving image to ${OUTPUT_FILE}..."
docker save "${IMAGE_NAME}:${TAG}" | gzip > "${OUTPUT_FILE}"

echo "Done. Image saved to ${OUTPUT_FILE} ($(du -h "${OUTPUT_FILE}" | cut -f1))"
