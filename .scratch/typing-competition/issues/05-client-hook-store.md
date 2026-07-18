# 05 — Colyseus Client Hook & Zustand Store

**What to build:** The client-side wiring that bridges the Colyseus WebSocket connection to the React component tree. A `useColyseus` hook manages the singleton room connection, listens for state patches and discrete messages (`round:new`, `player:init`), and writes everything into a Zustand store. Components read from the store — they never touch the socket directly. This ticket is completable and testable without any game UI: logging the store to the console in a bare page is enough to verify it.

**Blocked by:** 02 — Prisma, SQLite & Colyseus Schema Types.  
*(Can be worked in parallel with 03 and 04.)*

**Status:** ready-for-agent

- [ ] Zustand store holds `playerName`, `gameState` (a snapshot of `GameState`), `myBestWpm`, `sortConfig` (`{ column, direction }`), and `pagination` (`{ page, rowsPerPage }`)
- [ ] `useColyseus` hook creates a `colyseus.js` `Client` pointed at `NEXT_PUBLIC_COLYSEUS_URL` (falls back to `ws://localhost:2567` in development)
- [ ] The hook joins the `"game"` room only when `playerName` is set; it is a no-op if called before the player has entered their name
- [ ] `onStateChange` patches from the Colyseus room are mapped into the Zustand `gameState` slice so React components re-render reactively
- [ ] `round:new` message clears any locally tracked round-start timestamp used for client-side elapsed-time display
- [ ] `player:init` message stores `myBestWpm` in the Zustand store
- [ ] The hook returns a stable `send(type, payload)` helper that components call to emit messages (e.g., `player:type`)
- [ ] The connection is torn down and the room is left cleanly when the hook unmounts
- [ ] No duplicate connections are created if the hook re-runs due to React Strict Mode double-invocation
