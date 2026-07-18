# 02 — GameRoom: host-controlled start & phase transitions

**What to build:** Rework the Colyseus `GameRoom` so the game no longer auto-starts on room creation. The first player to join becomes the host. Only the host can send a `"start"` message to begin the race. Starting the game fetches 5 quotes concurrently and concatenates them into a single passage (with hardcoded fallbacks if the API is down). A server-side timer watches for expiry and flips `phase` back to `"waiting"` — it does NOT auto-rotate to a new round. Players who attempt to join a room already in the `"playing"` phase are rejected with a clear error message.

**Blocked by:** 01 — GameState Schema

**Status:** ready-for-agent

- [ ] Room no longer fetches quotes or sets a timer in `onCreate`
- [ ] First player to join is assigned as host (`hostSessionId` set on `GameState`)
- [ ] `"start"` message handler exists and is only honoured when `client.sessionId === state.hostSessionId`
- [ ] `startRound()` fetches 5 quotes concurrently from `quotable.io` (60–100 chars each), joins them into one passage; falls back to hardcoded sentences on API failure
- [ ] After `startRound()`, `phase` is set to `"playing"` and a 60-second countdown begins
- [ ] When the timer expires, `phase` flips back to `"waiting"` and the interval is cleared — no auto-restart
- [ ] A player joining while `phase === "playing"` is rejected (Colyseus `onJoin` throws or `send` error)
- [ ] Server compiles without errors
