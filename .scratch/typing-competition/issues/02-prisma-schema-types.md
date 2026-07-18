# 02 — Prisma, SQLite & Colyseus Schema Types

**What to build:** Two foundational contracts that every other ticket depends on. First, the database layer: a `Player` record that persists a player's name, their best WPM ever, and total races played — surviving server restarts. Second, the shared typed state: `GameState` and `PlayerState` defined with `@colyseus/schema` decorators, which are the single source of truth for what data flows between the Colyseus server and every connected client.

These two concerns are merged into one ticket because the schema types reference player fields that mirror the DB model, and shipping them together avoids a coordination gap between two separate PRs.

**Blocked by:** 01 — Project Scaffold & Tooling.

**Status:** ready-for-agent

- [ ] `prisma/schema.prisma` defines a `Player` model with `id`, `name` (unique), `bestWpm`, `totalRaces`, `createdAt`, `updatedAt`
- [ ] `bunx prisma migrate dev` runs cleanly and produces `prisma/dev.db`
- [ ] A shared Prisma client singleton is importable from the `server/` workspace without instantiating multiple connections
- [ ] `PlayerState` schema class declares `name`, `typed`, `wpm`, `accuracy`, and `finished` fields with correct `@colyseus/schema` `@type` decorators
- [ ] `GameState` schema class declares `sentence`, `endsAt`, and a `MapSchema<PlayerState>` players map
- [ ] Both schema classes export cleanly with no TypeScript errors
- [ ] The schema types can be imported from a shared path accessible to both `server/rooms/` and (as plain types) `src/hooks/`
