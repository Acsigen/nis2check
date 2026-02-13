# Deployment Guide

NIS2CHECK deploys as a single Docker container on a Raspberry Pi 4B behind a Traefik reverse proxy. No GitHub Actions — all CI/CD is local via SSH.

## Prerequisites

**Build machine (your laptop/workstation):**
- Docker with buildx (for ARM64 cross-compilation)
- SSH access to the Raspberry Pi

**Raspberry Pi 4B:**
- Raspberry Pi OS (64-bit) or Ubuntu Server 22.04+
- Docker and Docker Compose installed
- Traefik running as reverse proxy
- Domain name pointing to the Pi's public IP

## Build

### Build locally for ARM64

```bash
# From project root
docker buildx build --platform linux/arm64 -t nis2check:latest --load .
```

### Save image for transfer

```bash
docker save nis2check:latest | gzip > nis2check.tar.gz
```

### Using the build script

```bash
./scripts/build.sh
```

This builds the ARM64 image and saves it to `nis2check.tar.gz`.

## Deploy

### Manual deployment

```bash
# Transfer image to Pi
scp nis2check.tar.gz pi@<PI_IP>:~/

# SSH into Pi
ssh pi@<PI_IP>

# Load image
docker load < nis2check.tar.gz

# Start container
cd ~/nis2check
docker compose up -d
```

### Using the deploy script

```bash
./scripts/deploy.sh pi@<PI_IP>
```

This transfers the image, loads it, and restarts the container via SSH.

## Docker Compose on the Pi

Create `~/nis2check/docker-compose.yml` on the Raspberry Pi:

```yaml
services:
  nis2check:
    image: nis2check:latest
    ports:
      - "8080:8080"
    environment:
      - PORT=8080
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:8080/api/health"]
      interval: 30s
      timeout: 5s
      retries: 3
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.nis2check.rule=Host(`nis2check.yourdomain.com`)"
      - "traefik.http.routers.nis2check.entrypoints=websecure"
      - "traefik.http.routers.nis2check.tls.certresolver=letsencrypt"
      - "traefik.http.services.nis2check.loadbalancer.server.port=8080"
```

Replace `nis2check.yourdomain.com` with your actual domain.

## Traefik Configuration

Traefik handles TLS termination with Let's Encrypt. The Go server runs plain HTTP internally.

Example `traefik.yml` on the Pi:

```yaml
entryPoints:
  web:
    address: ":80"
    http:
      redirections:
        entryPoint:
          to: websecure
          scheme: https
  websecure:
    address: ":443"

certificatesResolvers:
  letsencrypt:
    acme:
      email: your@email.com
      storage: /etc/traefik/acme.json
      httpChallenge:
        entryPoint: web

providers:
  docker:
    exposedByDefault: false
```

## Health Check

Verify the deployment:

```bash
# On the Pi
curl http://localhost:8080/api/health

# Expected response:
# {"status":"ok","version":"1.0.0","timestamp":"2026-02-13T10:00:00Z"}
```

From outside (via Traefik):

```bash
curl https://nis2check.yourdomain.com/api/health
```

## Rollback

```bash
./scripts/rollback.sh pi@<PI_IP>
```

Or manually:

```bash
ssh pi@<PI_IP>
cd ~/nis2check
docker compose down
docker tag nis2check:previous nis2check:latest
docker compose up -d
```

## Viewing Logs

```bash
# On the Pi
docker compose logs -f nis2check

# Last 100 lines
docker compose logs --tail=100 nis2check
```

## Troubleshooting

**Container won't start:**
```bash
docker compose logs nis2check
# Check for port conflicts
ss -tlnp | grep 8080
```

**Health check failing:**
```bash
# Check if container is running
docker compose ps
# Test health endpoint directly
docker exec nis2check wget -q -O- http://localhost:8080/api/health
```

**Traefik not routing traffic:**
```bash
# Check Traefik logs
docker logs traefik
# Verify labels are correct
docker inspect nis2check | grep -A 20 Labels
```

**Image won't load on Pi (wrong architecture):**
```bash
# Verify image platform
docker inspect nis2check:latest | grep Architecture
# Must be arm64 for Raspberry Pi 4B
# Rebuild with: docker buildx build --platform linux/arm64 ...
```

**Old version still showing after deploy:**
- Browser may be caching. Hard refresh with Ctrl+Shift+R.
- Hashed assets (`/assets/*`) are immutable-cached. New deploys get new hashes automatically.
- `index.html` has `Cache-Control: no-cache`, so it always fetches the latest version.

## Resource Usage

Expected resource consumption on Raspberry Pi 4B:

| Resource | Usage |
|----------|-------|
| RAM | ~15-25 MB |
| CPU | <1% idle, brief spikes on requests |
| Disk | ~15 MB (Docker image) |
| Network | Minimal (static file serving) |
