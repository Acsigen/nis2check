# Security Audit Report — NIS2CHECK

**Date:** 2026-02-13
**Scope:** Full-stack security review (Go backend, Svelte 5 frontend, Docker deployment)

---

## Architecture Security Summary

NIS2CHECK is a single-user, browser-storage-only web application. The Go backend serves static files and a read-only JSON template. There is no database, no authentication, and no user-submitted data processed server-side. The attack surface is minimal by design.

**Trust boundaries:**
- External → Traefik reverse proxy (TLS termination)
- Traefik → Go server (plain HTTP, internal network only)
- Go server → Embedded filesystem (read-only, compile-time)
- Browser → localStorage (client-side only)

---

## Security Headers

All responses include the following headers via `middleware/security.go`:

| Header | Value |
|--------|-------|
| Content-Security-Policy | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` |
| X-Content-Type-Options | `nosniff` |
| X-Frame-Options | `DENY` |
| X-XSS-Protection | `0` (disabled; CSP is the modern replacement) |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=()` |

**Note:** `style-src 'unsafe-inline'` is required for Svelte's scoped styles. All other directives are restrictive.

---

## Vulnerability Scanning

### Go Dependencies (`govulncheck`)

```
govulncheck ./...
```

**Result:** 1 finding, **non-applicable**.

- **GO-2026-4337** — TLS session resumption vulnerability in `crypto/tls`
- **Impact on this project:** None. The Go server listens on plain HTTP behind Traefik, which handles all TLS termination. The vulnerable code path (`crypto/tls.(*Conn).readHandshake`) is never executed.
- **Mitigation:** No action required. Traefik manages TLS with its own certificate store.

### Frontend Dependencies (`npm audit`)

```
npm audit
```

**Result:** 0 vulnerabilities found across all dependencies.

---

## Security Tests

Located in `backend/internal/handler/security_test.go`. All pass with `-race` flag.

### Path Traversal (6 vectors)
Tested against the SPA handler with payloads including `/../secret.txt`, `/../../etc/passwd`, URL-encoded variants (`%2e%2e`, `%2f`), and nested traversal (`/dist/../secret.txt`). None leaked data outside the embedded `dist/` directory.

### XSS Reflection (3 vectors)
Tested URL paths containing encoded `<script>`, `<svg onload=...>`, and `<img onerror=...>` payloads. The SPA handler returns `index.html` for unknown routes without reflecting the URL path in the response body.

### Information Leakage — Health Endpoint
Verified `/api/health` response does not contain hostnames, Go version, GOPATH, file paths, or other internal details. Returns only: `status`, `version`, `timestamp`.

### Information Leakage — Error Responses
Verified that when the template handler fails (nil data), the error response contains a generic error code (`template_load_failed`) without stack traces, file paths, or runtime details.

---

## Frontend XSS Prevention

Grep for `{@html}` across all `.svelte` files returned **zero matches**. Svelte auto-escapes all interpolated values by default, which prevents reflected and stored XSS in the UI layer.

---

## Docker Security

- **Multi-stage build:** Final image is `alpine:3.19` with only the compiled binary and CA certificates.
- **Non-root execution:** Container runs as `nobody:nobody`.
- **No shell needed:** Binary is statically compiled (`CGO_ENABLED=0`).
- **Minimal attack surface:** No package manager cache, no build tools, no source code in final image.

---

## Server Hardening

Configured in `cmd/server/main.go`:

| Setting | Value | Purpose |
|---------|-------|---------|
| ReadHeaderTimeout | 10s | Slowloris mitigation |
| ReadTimeout | 30s | Request body timeout |
| WriteTimeout | 60s | Response write timeout |
| IdleTimeout | 120s | Keep-alive connection limit |
| MaxHeaderBytes | 1 MB | Header size limit |

CORS is only enabled when `ENV=development`, restricting the allowed origin to `http://localhost:5173`.

---

## Residual Risks

1. **No rate limiting.** Acceptable for single-user deployment behind Traefik (which can add rate limiting if needed).
2. **No authentication.** By design — this is a personal tool. If multi-user access is ever needed, authentication must be added at the Traefik or application layer.
3. **`style-src 'unsafe-inline'`** in CSP. Required by Svelte's scoped CSS. Mitigated by the fact that there is no user-generated content rendered server-side.
4. **localStorage is not encrypted.** Audit data is stored in plaintext in the browser. Acceptable for the threat model (single user, local machine). If sensitive data handling is required, consider the Web Crypto API for at-rest encryption.
