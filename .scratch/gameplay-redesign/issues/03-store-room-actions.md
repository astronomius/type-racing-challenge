# 03 — Store: `createRoom` / `joinRoom` / `startGame`

**What to build:** Replace the single `connect()` action in the Zustand game store with three distinct actions that match the new room lifecycle. `createRoom(name)` creates a fresh Colyseus room. `joinRoom(name, roomId)` joins an existing room by its ID. `startGame()` sends the `"start"` message to the server. The store also tracks three new pieces of state — `phase`, `roomId`, and `hostSessionId` — derived from the server's `onStateChange` callback.

**Blocked by:** 01 — GameState Schema

**Status:** ready-for-agent

- [ ] `createRoom(name)` action calls `client.create('game', { name })` and stores the resulting room
- [ ] `joinRoom(name, roomId)` action calls `client.joinById(roomId, { name })` and stores the resulting room
- [ ] `startGame()` action sends `room.send('start')`
- [ ] Old `connect()` action removed
- [ ] Store state includes `phase` (default `'idle'`), `roomId` (default `null`), and `hostSessionId` (default `null`)
- [ ] `onStateChange` handler maps `state.phase`, `state.hostSessionId`, `state.sentence`, `state.endsAt`, and `state.players` into the Zustand store
- [ ] `disconnect()` resets all state including the new fields back to defaults
- [ ] TypeScript compiles without errors
