# SQLFLIX Backend

Zero-dependency Node.js HTTP API + SQLite (`node:sqlite`) server for authentication, password recovery, and user progress sync.

## Requirements
- Node.js `v22.5+` / `v24+` (uses built-in `node:sqlite`, `node:crypto`, and `node:http`)

## Endpoints
- `GET /api/health`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/forgot-password`
- `POST /api/auth/verify-reset-code`
- `POST /api/auth/reset-password`
- `POST /api/auth/change-password`
- `GET /api/progress`
- `PUT /api/progress`

## Scripts
```powershell
npm start   # Start server on http://localhost:4000 (also serves ../frontend/dist if built)
npm run dev # Start server with --watch auto-reload
```
