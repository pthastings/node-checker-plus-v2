# Node Checker Plus v2

See @d:/Paul/PRD.md for original product requirements and design wireframes.

## 1. Overview

A site status monitoring dashboard that checks HTTP sites and Tailscale network devices. Displays real-time status with auto-refresh. Supports dual deployment: Vercel serverless (production) and Express (local development).

## 2. Project Structure

```
node-checker-plus-v2/
├── api/                        # Vercel serverless functions
│   ├── status.js               # GET /api/status
│   ├── status/[siteId].js      # GET /api/status/:id
│   ├── refresh.js              # POST /api/refresh
│   ├── config.js               # GET /api/config
│   └── auth.js                 # POST /api/auth
├── lib/                        # Shared libraries
│   ├── checker.js              # HTTP + Tailscale check logic
│   └── tailscale.js            # Tailscale API client
├── server/                     # Local Express server
│   ├── index.js                # Server entry point
│   ├── routes/status.js        # Route handlers
│   └── services/checker.js     # Local check logic
├── public/                     # Frontend (vanilla JS)
│   ├── index.html
│   ├── app.js
│   └── styles.css
├── sites.json                  # Local dev configuration
├── package.json
└── vercel.json
```

## 3. Commands

| Command | Description |
|---------|-------------|
| `npm run start:local` | Start Express server on port 3000 |
| `npm run deploy` | Deploy to Vercel production |
| `npm run build` | No-op (no build step needed) |

## 4. Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| axios | ^1.6.0 | HTTP client for site checks |
| cors | ^2.8.5 | CORS middleware for local server |
| express | ^5.2.1 | Local development server |

Node engine: >=18

## 5. Environment Variables (Vercel)

| Variable | Description | Default |
|----------|-------------|---------|
| `SITES_CONFIG` | JSON string with sites and settings | Required |
| `TAILSCALE_API_KEY` | Tailscale admin API key | Optional |
| `TAILSCALE_TAILNET` | Tailnet name (`-` for default) | Optional |
| `DEFAULT_TIMEOUT` | Request timeout in ms | 5000 |
| `SLOW_THRESHOLD` | Slow response threshold in ms | 2000 |

## 6. Site Types

| Type | Check Method | Required Fields | Status Logic |
|------|-------------|-----------------|--------------|
| `http` | HTTP GET request | `url` | 2xx/3xx = up, slow if > threshold, else down |
| `tailscale` | Tailscale API lookup | `deviceId` (full name with `.ts.net` suffix) | `connectedToControl === true` = up |

## 7. Code Conventions

| Convention | Rule |
|-----------|------|
| Module system | CommonJS (`require` / `module.exports`) |
| Frontend | Vanilla JS, no frameworks, no build step |
| CORS | All API endpoints return `Access-Control-Allow-Origin: *` |
| XSS prevention | All user-facing text escaped with `escapeHtml()` |
| SSL handling | HTTPS checks use `rejectUnauthorized: false` for self-signed certs |
| User-Agent | `SiteStatusChecker/2.0` (Vercel), `SiteStatusChecker/1.0` (local) |

## 8. Status Indicators

| Status | Color | Condition |
|--------|-------|-----------|
| UP | Green | HTTP 2xx/3xx and response time < slow threshold |
| SLOW | Yellow | HTTP 2xx/3xx but response time >= slow threshold |
| DOWN | Red | HTTP 4xx/5xx, timeout, connection error, or device offline |

---

# Features & Completion Criteria

Implement features in order. After each feature, verify ALL criteria before moving on. Do not skip criteria.

## Feature 1: Project Setup

Initialize the project with package.json, directory structure, and deployment config.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | `npm install` completes without errors | [ ] |
| 2 | All directories exist: `api/`, `lib/`, `server/routes/`, `server/services/`, `public/` | [ ] |
| 3 | `package.json` has name, version 2.0.0, all 3 dependencies, and all scripts | [ ] |
| 4 | `vercel.json` has rewrite rule for `/api/*` and no-cache headers on API responses | [ ] |
| 5 | `sites.json` has settings (checkInterval, defaultTimeout, slowThreshold, password) and sample sites | [ ] |

## Feature 2: Tailscale API Client

Client that fetches device list from Tailscale API v2 and matches devices by ID.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | `lib/tailscale.js` exports `getDevices()`, `getDeviceStatus(deviceId)`, `isConfigured()` | [ ] |
| 2 | Authenticates with API key as username, empty password (Basic Auth) | [ ] |
| 3 | Fetches from `https://api.tailscale.com/api/v2/tailnet/{tailnet}/devices` | [ ] |
| 4 | `getDevices()` returns `null` (not throws) when credentials are missing or API errors | [ ] |
| 5 | `getDeviceStatus()` matches deviceId against `d.id`, `d.nodeKey`, `d.name`, `d.hostname` | [ ] |
| 6 | 10 second timeout on API requests | [ ] |

## Feature 3: Site Checker (Vercel)

Check HTTP sites and Tailscale devices, return structured status objects.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | `lib/checker.js` exports `getConfig()`, `checkSite()`, `checkHttpSite()`, `checkTailscaleSite()`, `DEFAULT_TIMEOUT`, `SLOW_THRESHOLD` | [ ] |
| 2 | HTTPS requests use `https.Agent({ rejectUnauthorized: false })` | [ ] |
| 3 | HTTP: status 200-399 = "up", response >= SLOW_THRESHOLD = "slow", else "down" | [ ] |
| 4 | HTTP: on error, returns status "down" with `error.code \|\| error.message` | [ ] |
| 5 | HTTP response includes: id, name, url, link (`site.link \|\| site.url`), type, status, statusCode, responseTime, checkedAt | [ ] |
| 6 | Tailscale response includes: id, name, type, deviceId, link (`site.link \|\| null`), hostname, status, lastSeen, checkedAt | [ ] |
| 7 | Tailscale device is "up" when `device.connectedToControl === true` | [ ] |
| 8 | `getConfig()` reads and parses `SITES_CONFIG` env var | [ ] |

## Feature 4: Site Checker (Local Express)

Local version that reads configuration from `sites.json` instead of environment variables.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | `server/services/checker.js` exports `checkAllSites()`, `checkSiteById(siteId)`, `loadConfig()` | [ ] |
| 2 | Reads config from `sites.json` file | [ ] |
| 3 | Uses `https.Agent({ rejectUnauthorized: false })` for HTTPS requests | [ ] |
| 4 | Same up/slow/down status logic as Vercel checker | [ ] |
| 5 | `checkAllSites()` returns `{ checkedAt, sites: [...] }` | [ ] |
| 6 | `checkSiteById()` returns `null` for unknown siteId | [ ] |

## Feature 5: Vercel API Endpoints

Five serverless functions handling all API routes with CORS support.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | All endpoints return CORS headers and handle OPTIONS preflight (200) | [ ] |
| 2 | `GET /api/status` returns `{ checkedAt, sites: [...] }` | [ ] |
| 3 | `GET /api/status/:siteId` returns single site, 404 if not found | [ ] |
| 4 | `POST /api/refresh` triggers fresh check, same response format as /api/status | [ ] |
| 5 | `GET /api/config` returns `{ settings, siteCount, tailscaleConfigured }` | [ ] |
| 6 | `POST /api/auth` accepts `{ password }`, returns `{ success: true/false }` | [ ] |
| 7 | Auth returns `success: true` when no password is configured | [ ] |
| 8 | Invalid HTTP method returns 405 | [ ] |
| 9 | Tailscale devices fetched once per request, shared across all site checks | [ ] |

## Feature 6: Local Express Server

Express server for local development with the same API surface as Vercel.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | `npm run start:local` starts server on port 3000 | [ ] |
| 2 | Serves static files from `public/` directory | [ ] |
| 3 | CORS enabled for all origins | [ ] |
| 4 | Routes: `/api/status`, `/api/status/:id`, `/api/refresh`, `/api/config`, `/api/auth` | [ ] |
| 5 | Auth validates against password in `sites.json` settings | [ ] |

## Feature 7: Frontend - Login & Auth

Password-protected dashboard with a full-page login overlay.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | Login overlay covers full page when not authenticated | [ ] |
| 2 | Password field with submit button; error message on failure | [ ] |
| 3 | On success: overlay hides, dashboard loads, `localStorage['authenticated']` set | [ ] |
| 4 | Logout button clears localStorage, shows overlay, stops auto-refresh | [ ] |
| 5 | Page reload skips login if already authenticated | [ ] |

## Feature 8: Frontend - Status Dashboard

Display site status cards with real-time information and clickable site names.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | Each site shows: status dot, name, URL/hostname, status text, response time or error | [ ] |
| 2 | Status colors: green = up, yellow = slow, red = down | [ ] |
| 3 | Site names are clickable links (`site.link \|\| site.url`), open in new tab | [ ] |
| 4 | "Last checked: X ago" updates every 1 second | [ ] |
| 5 | Time format: "just now" (<5s), "N seconds ago", "N minutes ago", "N hours ago" | [ ] |
| 6 | Shows "No sites configured" when sites array is empty | [ ] |
| 7 | All displayed text escaped with `escapeHtml()` | [ ] |

## Feature 9: Frontend - Auto-Refresh

Automatic 30-second status refresh with manual override.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | Status refreshes automatically every 30 seconds | [ ] |
| 2 | Refresh button triggers immediate check | [ ] |
| 3 | Button shows "Checking..." and disables while loading | [ ] |
| 4 | Button re-enables after check completes (success or failure) | [ ] |
| 5 | Error shown if fetch fails: "Failed to load status. Is the server running?" | [ ] |

## Feature 10: Frontend - Theme Toggle

Dark/light mode toggle with persistence and system preference detection.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | Toggle button switches between dark and light themes | [ ] |
| 2 | Theme saved to `localStorage['theme']` | [ ] |
| 3 | On load: uses saved theme, falls back to `prefers-color-scheme` | [ ] |
| 4 | Dark mode shows sun icon, light mode shows moon icon | [ ] |
| 5 | Theme applied via `data-theme` attribute on `<html>` | [ ] |
| 6 | CSS uses custom properties (variables) for theme colors | [ ] |

## Feature 11: Frontend - Export

Export current status as a downloadable JSON file.

| # | Criterion | Verified |
|---|-----------|----------|
| 1 | Export button fetches fresh status data | [ ] |
| 2 | Downloads as `status-report-YYYY-MM-DDTHH-mm-ss.json` | [ ] |
| 3 | JSON is pretty-printed with 2-space indent | [ ] |
| 4 | Alert shown on export failure | [ ] |
