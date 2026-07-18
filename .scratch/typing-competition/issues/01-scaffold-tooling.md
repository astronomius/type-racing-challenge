# 01 — Project Scaffold & Tooling

**What to build:** A monorepo-style single repository that boots both the Next.js frontend (port 3000) and the Colyseus game server (port 2567) with a single `bun run dev` command. A developer cloning the repo should be able to install dependencies and have both services running locally with zero manual steps.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] Next.js 15 app initialised with TypeScript, Tailwind CSS, App Router, and `src/` directory layout
- [ ] Colyseus server workspace created under `server/` with its own `tsconfig.json`
- [ ] All runtime dependencies installed: `colyseus`, `@colyseus/core`, `@colyseus/ws-transport`, `@colyseus/schema`, `colyseus.js`, `prisma`, `@prisma/client`, `zustand`
- [ ] Dev dependencies installed: `concurrently`, `ts-node`
- [ ] Shadcn/ui initialised; `table`, `dialog`, `badge`, `button`, and `input` components added
- [ ] `bun run dev` runs both services concurrently and both respond (Next.js serves a page, Colyseus accepts a WebSocket connection)
- [ ] `bun run build` compiles both the Next.js bundle and the Colyseus server TypeScript without errors
- [ ] Environment variable convention documented: `NEXT_PUBLIC_COLYSEUS_URL` for the client to locate the game server
