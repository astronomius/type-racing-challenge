# 03 — GameRoom: Round Timer & Sentence Rotation

**What to build:** The authoritative server-side clock that drives the competition. When the Colyseus room is created it fetches an opening sentence from the Quotable API, sets a 60-second deadline, and then ticks every second. When the deadline passes it fetches a fresh sentence, resets every player's typed text and finished flag, and broadcasts a `round:new` message so all clients know to clear their inputs. This ticket makes the time-keeping side of the game fully verifiable — a developer can connect with a WebSocket client and watch rounds rotate on schedule.

**Blocked by:** 02 — Prisma, SQLite & Colyseus Schema Types.

**Status:** ready-for-agent

- [ ] `GameRoom.onCreate` initialises `GameState`, calls `rotateRound()` immediately, and starts a 1-second `this.clock.setInterval` tick
- [ ] `rotateRound()` fetches a sentence from `https://api.quotable.io/random` (with reasonable min/max length bounds), sets `state.sentence` and `state.endsAt = Date.now() + 60_000`, clears `typed` and `finished` on every player in the map, then broadcasts `round:new`
- [ ] If the Quotable API is unreachable, `rotateRound()` falls back to a hardcoded sentence rather than crashing the room
- [ ] The tick handler checks `Date.now() >= state.endsAt` and calls `rotateRound()` when true; it does not call it more than once per expiry
- [ ] Colyseus server boots on port 2567 and the `"game"` room handler is registered
- [ ] Verifiable without a browser: connecting via `wscat` or the Colyseus Playground shows `state.sentence` and `state.endsAt` updating every 60 seconds
