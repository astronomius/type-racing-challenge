# 04 — GameRoom: Player Join, Typing & Stats

**What to build:** The player-facing side of the game server. When a client joins the room the server looks up (or creates) the player record in SQLite, increments their race count, adds them to the live players map, and sends back their historical best WPM. While the round is active, every `player:type` message triggers a WPM and accuracy recalculation; if the new WPM beats the player's stored best, it is written back to the DB asynchronously. When a client disconnects their entry is removed from the live map so the leaderboard stays clean.

**Blocked by:** 02 — Prisma, SQLite & Colyseus Schema Types.  
*(Can be worked in parallel with 03 — GameRoom: Round Timer.)*

**Status:** ready-for-agent

- [ ] `onJoin(client, { name })` upserts the player in Prisma (`totalRaces` incremented), creates a `PlayerState` entry in `state.players`, and sends a `player:init` message to the joining client containing their `bestWpm`
- [ ] `onLeave(client)` removes the player's entry from `state.players`
- [ ] `onMessage("player:type", ...)` handler updates `player.typed`, recalculates `player.wpm` using the correct-words formula `(correctWords / elapsedSeconds) * 60`, and recalculates `player.accuracy` as `correctChars / totalSentenceChars`
- [ ] Only fully correct space-delimited words (matching the current sentence) count toward WPM; partially typed or mistyped words do not
- [ ] `player.finished` is set to `true` when `typed` equals `state.sentence`
- [ ] When a player's WPM exceeds their stored `bestWpm`, a fire-and-forget Prisma update persists the new value without blocking the message handler
- [ ] Colyseus state patches for `typed`, `wpm`, `accuracy`, and `finished` propagate automatically to all clients via `@colyseus/schema` — no manual broadcast needed
- [ ] Verifiable without a browser: two `wscat` connections joining the room both appear in the patched state and their stats update as messages are sent
