# Gameplay Redesign Plan

## Goal

Redesign the gameplay flow to support **explicit room creation/joining** and a **host-controlled start with a waiting room**.  
Additionally improve the quote content by fetching **5+ quotes** concatenated into a longer passage so 60 seconds feels realistic to complete.

---

## Current Flow (Before)

```
Land on page → Enter name → "Join Game" → immediately placed in shared game room → race starts instantly
```

## New Flow (After)

```
Land on page
  → Enter name (mandatory)
  → Choose:
      [Create Room]  →  Waiting Room (host)  →  [Start Game]  →  Race Screen
      [Join Room]    →  Enter Room Code       →  Waiting Room (guest) →  host clicks Start → Race Screen
```

---

## Open Questions

| Decision | Answer |
|----------|--------|
| **Multiple rounds** | ✅ Return to Waiting Room after timer — host must click Start again |
| **Late-join guard** | ✅ Block players from joining a room already in `playing` phase |
| **Room code format** | ✅ Use the Colyseus-generated `room.roomId` as-is |

---

## Proposed Changes

### Architecture Overview

```mermaid
stateDiagram-v2
    [*] --> LobbyScreen: user lands
    LobbyScreen --> WaitingRoom: createRoom OR joinRoom with code
    WaitingRoom --> RaceScreen: host sends start message
    RaceScreen --> WaitingRoom: timer ends
    WaitingRoom --> LobbyScreen: user leaves
```

---

### 1. Server — Schema (`server/schema/GameState.ts`)

Add two new fields to `GameState`:
- `phase`: `"waiting" | "playing"` — controls which screen clients render
- `hostSessionId`: `string` — tracks who the room creator is (only they can start)

```diff
 export class GameState extends Schema {
   @type("string") sentence: string = "";
   @type("number") endsAt: number = 0;
+  @type("string") phase: string = "waiting";
+  @type("string") hostSessionId: string = "";
   @type({ map: PlayerState }) players = new MapSchema<PlayerState>();
 }
```

---

### 2. Server — Room (`server/rooms/GameRoom.ts`)

**Key changes:**

#### `onCreate(options)`
- Do **not** start any timer or fetch quotes on create
- Register new message handler: `"start"` — only the host can trigger it
- Remove the auto-rotating `setInterval` from `onCreate`

#### `onJoin(client, options)`
- If `this.state.phase === "playing"`, reject with an error message (late-join guard)
- If first joiner (`this.state.hostSessionId === ""`), set `this.state.hostSessionId = client.sessionId`

#### `"start"` message handler
- Validate `client.sessionId === this.state.hostSessionId`
- Call `startRound()` which:
  1. Fetches 5 quotes from `quotable.io` concurrently
  2. Concatenates them with spaces into a single long passage
  3. Sets `this.state.sentence`, `this.state.endsAt`, `this.state.phase = "playing"`
  4. Resets all player `typed`, `finished`
  5. Starts a one-time interval that sets `phase = "waiting"` when timer expires

#### Timer behavior (after start)
- `setInterval` checks every second
- When `Date.now() >= endsAt`, set `this.state.phase = "waiting"` and clear the interval

```typescript
// Pseudocode for startRound()
async startRound() {
  const quotes = await Promise.all(
    Array.from({ length: 5 }, () =>
      fetch("https://api.quotable.io/random?minLength=60&maxLength=100")
        .then(r => r.json())
        .then(d => d.content)
        .catch(() => pickFallback())
    )
  );
  this.state.sentence = quotes.join(" ");
  this.state.endsAt = Date.now() + 60_000;
  this.state.phase = "playing";
  this.state.players.forEach(p => { p.typed = ""; p.finished = false; });

  this.timer = setInterval(() => {
    if (Date.now() >= this.state.endsAt) {
      this.state.phase = "waiting";
      clearInterval(this.timer);
    }
  }, 1000);
}
```

---

### 3. Frontend — Store (`src/store/useGameStore.ts`)

Add new state and actions:

```typescript
interface StoreState {
  // existing
  room: Colyseus.Room | null;
  sentence: string;
  endsAt: number;
  players: Record<string, any>;
  mySessionId: string | null;
  // NEW
  phase: 'idle' | 'waiting' | 'playing';
  roomId: string | null;
  hostSessionId: string | null;
  // actions
  createRoom: (name: string) => Promise<void>;
  joinRoom: (name: string, roomId: string) => Promise<void>;
  startGame: () => void;
  disconnect: () => void;
  type: (str: string) => void;
}
```

- `createRoom(name)` → `client.create('game', { name })`
- `joinRoom(name, roomId)` → `client.joinById(roomId, { name })`
- `startGame()` → `room.send('start')`
- `onStateChange` now also maps `state.phase` and `state.hostSessionId`
- Remove the old `connect()` function

---

### 4. Frontend — Components

#### [MODIFY] `JoinScreen.tsx` → becomes `LobbyScreen.tsx`

Split the single "Join Game" button into two actions:

```
┌─────────────────────────────────┐
│        ⚡ TypeRacer              │
│                                 │
│  [Player Name Input]            │
│                                 │
│       [Create Room]             │
│                                 │
│  ── or join existing ──         │
│  [Room Code Input]              │
│       [Join Room]               │
└─────────────────────────────────┘
```

- "Create Room" is enabled when name is filled.
- "Join Room" is enabled only when both name and a room code are entered.
- Shows a spinner/loading state per-button.

#### [NEW] `WaitingRoom.tsx`

A new screen shown when `phase === "waiting"` (after joining but before game starts):

```
┌──────────────────────────────────────────┐
│  Waiting Room                            │
│  ROOM CODE: X4T9PQ  [Copy]              │
│                                          │
│  Players (2/8):                          │
│   👑 Alice (host) — You                  │
│      Bob                                 │
│                                          │
│  [Start Game]  ← host only              │
│  [Leave Room]                            │
│                                          │
│  (guests see "Waiting for host...")      │
└──────────────────────────────────────────┘
```

- Displays the Colyseus `room.roomId` prominently with a copy button.
- Shows a crown icon on the host.
- "Start Game" button is only **visible** to the host (`mySessionId === hostSessionId`).
- Guests see "Waiting for host to start..." text instead.

#### [MODIFY] `page.tsx`

Three-state render:
```typescript
if (phase === 'idle')    return <LobbyScreen />;
if (phase === 'waiting') return <WaitingRoom />;
if (phase === 'playing') return <RaceScreen />;
```

#### [MODIFY] `RaceScreen.tsx`

Minor — when `phase` transitions back to `"waiting"`, the store updates and `page.tsx` automatically re-renders to `<WaitingRoom />`. No extra logic needed in `RaceScreen`.

---

### 5. Quote Fetching Strategy

To make the passage feel realistic for a 60-second race:
- Average typist ~60 WPM = ~300 chars/min
- Fetch **5 quotes** in parallel, each 60–100 chars → ~350–450 chars total
- Concatenate with a space separator
- Keep 5 hardcoded fallback sentences for API-down scenarios

```typescript
const FALLBACKS = [
  "The quick brown fox jumps over the lazy dog.",
  "To be or not to be, that is the question.",
  "All that glitters is not gold in this world.",
  "A journey of a thousand miles begins with a single step.",
  "The only way to do great work is to love what you do.",
];
```

---

### 6. Host Identification Strategy

When using `client.create()`, the creator's `sessionId` isn't available until `onJoin`. So:
- In `onJoin`, check `this.state.hostSessionId === ""` — if empty, this is the first joiner (creator), mark them as host.
- This is reliable because Colyseus calls `onJoin` synchronously for the creating client before anyone else can join.

---

## File Summary

| File | Action |
|------|--------|
| `server/schema/GameState.ts` | MODIFY — add `phase`, `hostSessionId` |
| `server/rooms/GameRoom.ts` | MODIFY — add `start` handler, refactor round logic, add phase transitions |
| `src/store/useGameStore.ts` | MODIFY — add `createRoom`, `joinRoom`, `startGame`, new state fields |
| `src/components/JoinScreen.tsx` | MODIFY — add two buttons + room code input (rename to `LobbyScreen`) |
| `src/components/WaitingRoom.tsx` | NEW — waiting room UI |
| `src/app/page.tsx` | MODIFY — three-state render logic |
| `src/components/RaceScreen.tsx` | MINOR MODIFY — no structural changes needed |
| `tests/e2e/game.spec.ts` | MODIFY — update tests for new flow |
| `tests/pages/GamePage.ts` | MODIFY — add POM methods for new screens |

---

## Verification Plan

### Automated Tests

```bash
bun run test         # unit tests
bunx playwright test # e2e tests
```

### Manual Verification

1. Open two browser tabs to `http://localhost:3000`.
2. Tab A: enter name → **Create Room** → copy room code from Waiting Room.
3. Tab B: enter name → paste code → **Join Room** → Tab A sees Tab B appear in player list.
4. Tab A (host): click **Start Game** → both tabs transition to Race Screen simultaneously.
5. Type in both tabs — verify real-time leaderboard updates.
6. After 60 seconds, both tabs return to **Waiting Room**.
7. Host can start a second round.
8. Verify Tab B cannot see/click "Start Game".
9. Open Tab C **after** game starts — should be rejected with an error.
