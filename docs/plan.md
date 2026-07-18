# Real-Time Typing Competition Platform — Implementation Plan

## Goal

Build a **TypeRacer-style** real-time writing competition app.  
Players visit the page, enter a name, and immediately join a live round where they race against others to type a given sentence. Results stream live — progress, WPM, accuracy — via **WebSockets (Colyseus)**. Rounds are fixed-time (60 s) and automatically rotate. Player stats are persisted across sessions in **SQLite via Prisma**.

---

## Resolved Decisions

| # | Question | Answer |
|---|---|---|
| 1 | Round duration | **60 seconds** |
| 2 | Persistence | **SQLite + Prisma** |
| 3 | Player name | **Prompt via modal on first visit** |
| 4 | Sentences | **Quotable API** — `https://api.quotable.io/random` |
| 5 | Real-time backend | **Colyseus** (self-hosted, separate process) |
| 6 | Deployment model | Next.js + Colyseus as **two separate services** |

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend framework | Next.js 15 (App Router) | Challenge requirement |
| Real-time server | **Colyseus** | Purpose-built multiplayer room framework |
| State sync | **@colyseus/schema** | Auto-broadcasts typed state to all clients |
| Styling | Tailwind CSS + Shadcn/ui | Pre-built table, dialog, badge |
| Persistence | Prisma + SQLite | Zero-setup file DB |
| Client state | Zustand | Lightweight, no boilerplate |
| Client WS SDK | colyseus.js | Official Colyseus client |
| Fonts | Geist | Included in Next.js 15 template |

---

## Architecture Overview

```
┌─────────────────────────┐        ┌──────────────────────────────────┐
│   Next.js  (port 3000)  │        │   Colyseus Server  (port 2567)   │
│                         │        │                                  │
│  App Router pages       │◄──WS──►│  GameRoom extends Room           │
│  Shadcn/ui components   │        │    ├── onCreate()  → init round  │
│  Zustand store          │        │    ├── onJoin()    → load player │
│  colyseus.js client     │        │    ├── onLeave()   → clean up    │
│                         │        │    └── onMessage() → player:type │
└─────────────────────────┘        │                                  │
                                   │  @colyseus/schema (auto-sync)    │
         Vercel (or any)           │  this.clock.setInterval (timer)  │
                                   │  Prisma → SQLite (persistence)   │
                                   └──────────────────────────────────┘
                                        Railway / Fly.io / Render
```

### Local Development
Both services run from one repo via `concurrently`:
```bash
bun run dev
# → concurrently "next dev" "ts-node server/index.ts"
```

---

## Repository Structure

```
tonik-nextjs-challange/
│
├── server/                          # Colyseus server (separate Node process)
│   ├── index.ts                     # Colyseus app bootstrap (port 2567)
│   ├── rooms/
│   │   └── GameRoom.ts              # All game logic lives here
│   └── schema/
│       └── GameState.ts             # @colyseus/schema typed state
│
├── prisma/
│   ├── schema.prisma
│   └── dev.db                       # Auto-generated SQLite file
│
├── src/                             # Next.js frontend
│   ├── app/
│   │   ├── layout.tsx               # Root layout (Geist font, dark theme)
│   │   └── page.tsx                 # Main game page
│   ├── components/
│   │   ├── JoinModal.tsx            # Name prompt (Shadcn Dialog)
│   │   ├── GameHeader.tsx           # Sentence display + countdown
│   │   ├── TypingInput.tsx          # Controlled textarea with char feedback
│   │   └── LeaderboardTable.tsx     # Sortable + paginated table
│   ├── hooks/
│   │   └── useColyseus.ts           # Colyseus client hook (singleton)
│   └── store/
│       └── gameStore.ts             # Zustand store
│
└── docs/
    ├── plan.md                      # This file
    └── backend-options.md           # Backend comparison notes
```

---

## Colyseus Schema (Shared Typed State)

```ts
// server/schema/GameState.ts
import { Schema, MapSchema, type } from "@colyseus/schema";

class PlayerState extends Schema {
  @type("string") name: string = "";
  @type("string") typed: string = "";
  @type("number") wpm: number = 0;
  @type("number") accuracy: number = 0;
  @type("boolean") finished: boolean = false;
}

class GameState extends Schema {
  @type("string")              sentence: string = "";
  @type("number")              endsAt: number = 0;       // unix ms
  @type({ map: PlayerState })  players = new MapSchema<PlayerState>();
}
```

`@colyseus/schema` diffs and patches state automatically — no manual `broadcast()` needed for state changes.

---

## Game Room

```ts
// server/rooms/GameRoom.ts
import { Room, Client } from "@colyseus/core";
import { GameState, PlayerState } from "../schema/GameState";
import { prisma } from "../lib/prisma";

export class GameRoom extends Room<GameState> {

  async onCreate() {
    this.setState(new GameState());
    await this.rotateRound();                         // fetch first sentence
    this.clock.setInterval(() => {
      if (Date.now() >= this.state.endsAt) {
        this.rotateRound();                           // new sentence every 60 s
      }
    }, 1000);

    this.onMessage("player:type", (client, { typed }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      player.typed    = typed;
      player.wpm      = this.calcWpm(typed, player);
      player.accuracy = this.calcAccuracy(typed);
      this.persistBestWpm(player);                   // fire-and-forget DB write
    });
  }

  async onJoin(client: Client, { name }: { name: string }) {
    const dbPlayer = await prisma.player.upsert({
      where: { name },
      update: { totalRaces: { increment: 1 } },
      create: { name },
    });
    const p = new PlayerState();
    p.name = name;
    this.state.players.set(client.sessionId, p);
    client.send("player:init", { bestWpm: dbPlayer.bestWpm });
  }

  onLeave(client: Client) {
    this.state.players.delete(client.sessionId);
  }

  private async rotateRound() {
    const res  = await fetch("https://api.quotable.io/random?minLength=80&maxLength=120");
    const data = await res.json();
    this.state.sentence = data.content;
    this.state.endsAt   = Date.now() + 60_000;
    // clear all players' typed text
    this.state.players.forEach(p => { p.typed = ""; p.finished = false; });
    this.broadcast("round:new", { sentence: this.state.sentence, endsAt: this.state.endsAt });
  }
}
```

### Metrics Formulas

- **WPM** = `(correctWords / elapsedSeconds) * 60`  
  Only fully correct space-delimited words count.
- **Accuracy** = `correctChars / totalSentenceChars`  
  `correctChars` = positions where `typed[i] === sentence[i]`.

---

## Colyseus Server Bootstrap

```ts
// server/index.ts
import { Server } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { GameRoom } from "./rooms/GameRoom";

const server = new Server({ transport: new WebSocketTransport() });
server.define("game", GameRoom);
server.listen(2567).then(() => console.log("Colyseus listening on :2567"));
```

---

## Data Model

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}
model Player {
  id         String   @id @default(cuid())
  name       String   @unique
  bestWpm    Float    @default(0)
  totalRaces Int      @default(0)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
```

---

## Frontend

### `useColyseus.ts` hook
- Connects to `ws://localhost:2567` (dev) / prod URL via env var
- Joins the `"game"` room with `{ name: playerName }`
- Exposes `gameState`, `send()` helper
- Listens to `round:new` and `player:init` messages
- Cleans up on unmount

### `JoinModal.tsx`
- Shadcn `<Dialog>` shown when no `playerName` in Zustand store
- Single text input + "Join Game" button
- On submit → connects to Colyseus room

### `GameHeader.tsx`
- Target sentence with **character-level coloring** (⬜ untyped / 🟢 correct / 🔴 wrong)
- Linear progress bar for time remaining
- Countdown timer ("0:42 left")
- "Waiting for next round…" between rounds

### `TypingInput.tsx`
- Controlled `<textarea>`, disabled between rounds
- Sends `player:type` on every `onChange`
- Auto-clears on `round:new`

### `LeaderboardTable.tsx`
Shadcn `<Table>` with:

| Column | Detail |
|---|---|
| Live Progress | Player's typed text snippet |
| Player | Name badge |
| WPM | Sortable (click header) |
| Accuracy | Sortable, shown as `97.3%` |

- **URL-synced sort**: `?sort=wpm&dir=desc` via `useSearchParams` + `router.replace`
- **Pagination**: rows-per-page selector (10 / 25 / 50) + prev/next

---

## bun Scripts

```json
{
  "scripts": {
    "dev":          "concurrently \"next dev\" \"ts-node server/index.ts\"",
    "dev:web":      "next dev",
    "dev:server":   "ts-node server/index.ts",
    "build":        "next build && tsc -p server/tsconfig.json",
    "start:web":    "next start",
    "start:server": "node dist/server/index.js"
  }
}
```

---

## Feature Coverage Matrix

| Feature from CHALLENGE.md | Implementation |
|---|---|
| Real-time results + live progress column | Schema patch auto-broadcast by Colyseus |
| Fixed-time rounds with rotation | `this.clock.setInterval` in `GameRoom.onCreate` |
| WPM & Accuracy metrics | Calculated in `GameRoom` on every `player:type` |
| Saving / loading player stats | Prisma `upsert` on `onJoin` |
| Loading / error states | Zustand flags + React Suspense |
| Sortable table, pagination, rows-per-page | Client-side in `LeaderboardTable` |
| URL-persisted sort state | `useSearchParams` / `router.replace` |

---

## Implementation Order

```
Step 1 — Scaffold
  bunx create-next-app (TypeScript, Tailwind, App Router, src/)

Step 2 — Install dependencies
  bun add colyseus @colyseus/core @colyseus/ws-transport @colyseus/schema
  bun add colyseus.js          (client)
  bun add prisma @prisma/client zustand
  bun add -D concurrently ts-node
  bunx shadcn@latest init
  bunx shadcn@latest add table dialog badge button input

Step 3 — Database
  prisma/schema.prisma → bunx prisma migrate dev

Step 4 — Colyseus server
  server/schema/GameState.ts
  server/rooms/GameRoom.ts
  server/index.ts

Step 5 — Client hook + store
  src/hooks/useColyseus.ts
  src/store/gameStore.ts

Step 6 — UI components
  JoinModal → GameHeader → TypingInput

Step 7 — Leaderboard
  LeaderboardTable (sort + URL sync + pagination)

Step 8 — Polish
  Loading states, error boundaries, dark theme, animations

Step 9 — Verify
  bunx tsc --noEmit
  bun run build
```

---

## Verification Plan

### Build Checks
```bash
bunx tsc --noEmit    # TypeScript type check (both Next.js + server)
bun run build       # Next.js build + server compile
```

### Manual QA Checklist
- [ ] Open two tabs → both appear in the leaderboard
- [ ] Type in tab A → tab B's "Live Progress" updates in real time
- [ ] WPM and Accuracy update live
- [ ] After 60 s → both tabs rotate to the new sentence simultaneously
- [ ] Refresh tab → `?sort=wpm&dir=desc` sort is preserved via URL
- [ ] Re-join with the same name → previous best WPM loaded from DB
- [ ] Quotable API down → graceful error banner shown
