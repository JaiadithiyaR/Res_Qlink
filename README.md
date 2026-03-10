# Intelligent-Architect

Lightweight emergency dispatch demo (TypeScript + Node + React + Vite). This repository runs a single Node/Express server that serves API endpoints and a Vite-powered React client in development.

## Stack
- Language: TypeScript
- Backend: Node.js + Express (server/index.ts)
- Frontend: React 18 + Vite (client/)
- Database: PostgreSQL with Drizzle ORM (`pg`, `drizzle-kit`)
- Auth/sessions: `passport`, `express-session`, `connect-pg-simple`
- Realtime: `ws` (WebSockets)
- Styling: TailwindCSS + Radix UI
- Media/ML: `ffmpeg-static`, `fluent-ffmpeg`, `wav-decoder`, `@xenova/transformers`, `openai`

## Prerequisites
- Node.js (18+ recommended)
- PostgreSQL (if you need DB features)

## Quick start (development)
1. Install deps:
```bash
npm install
```
2. Create or copy environment variables into `local.env` (the repo includes a `local.env` referenced by the dev script).
3. Start dev server (this runs the Node server and Vite middleware together):
```bash
npm run dev
```

The server listens on `127.0.0.1:5000` by default. Open http://127.0.0.1:5000 in your browser.

Notes:
- `npm run dev` runs `dotenv -e local.env -- tsx server/index.ts` (see `package.json`) so `local.env` is used automatically.
- If port 5000 is in use, free it or set `PORT` in `local.env` before starting.

## Build & Production
1. Build:
```bash
npm run build
```
2. Start production server (after build):
```bash
npm start
```

Production start expects compiled server output at `dist/index.cjs`.

## Database
- Apply schema migrations / push Drizzle schema (uses `local.env`):
```bash
npm run db:push
```

## Useful commands
- Run TypeScript check: `npm run check`
- Audit dependencies: `npm audit`

## Troubleshooting
- Port in use (Windows):
```powershell
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```
- If dev server exits with errors, inspect terminal output; Vite middleware errors are printed to the console.

## Useful files
- Server entry: [server/index.ts](server/index.ts#L1)
- Project scripts: [package.json](package.json#L1)

## Contributing
- Open an issue or submit a PR. Keep changes small and focused.

## License
MIT
