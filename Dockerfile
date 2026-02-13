# Stage 1: Build frontend
FROM node:20-alpine AS frontend
WORKDIR /build/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build backend with embedded frontend
FROM golang:1.24-alpine AS backend
WORKDIR /build/backend
COPY backend/go.mod backend/go.sum* ./
RUN go mod download
COPY backend/ ./
COPY --from=frontend /build/frontend/dist ./dist/
COPY nis2-data/audit.json ./data/audit.json
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o nis2check ./cmd/server

# Stage 3: Minimal production image
FROM alpine:3.19
RUN apk --no-cache add ca-certificates
WORKDIR /app
COPY --from=backend /build/backend/nis2check .
EXPOSE 8080
USER nobody:nobody
ENTRYPOINT ["./nis2check"]
