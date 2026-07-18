# 06 — Core Game UI (Join → Play)

**What to build:** The complete play loop that a first-time visitor experiences: a name-prompt modal on arrival, followed by a live typing interface. The player enters their name, the modal closes, the app connects to the Colyseus room, and the game screen appears. The current sentence is displayed with per-character colour feedback (correct = green, wrong = red, untyped = neutral). A countdown shows time left in the round. The typing input emits keystrokes to the server in real time and clears automatically when a new round starts. Opening two browser tabs and racing against yourself should be fully possible at the end of this ticket.

**Blocked by:** 03 — GameRoom: Round Timer & Sentence Rotation, 04 — GameRoom: Player Join, Typing & Stats, 05 — Colyseus Client Hook & Zustand Store.

**Status:** ready-for-agent

- [ ] `JoinModal` renders as a Shadcn `Dialog` on top of the game page whenever `playerName` is absent from the Zustand store; it has a single name input and a "Join Game" submit button
- [ ] Submitting the modal sets `playerName` in the store, closes the modal, and triggers `useColyseus` to join the room
- [ ] `GameHeader` renders the target sentence as a sequence of individually styled characters: correctly typed characters are visually distinct from incorrect ones and untyped ones
- [ ] `GameHeader` displays a linear progress bar and a countdown timer (e.g. "0:42 left") that update every second using a local `setInterval`; the source of truth for `endsAt` is `gameState.endsAt` from the store
- [ ] Between rounds (when the current time is past `endsAt` but a new sentence has not yet arrived) the header shows a "Waiting for next round…" state
- [ ] `TypingInput` is a controlled textarea that is disabled outside of an active round
- [ ] Every `onChange` in `TypingInput` calls `send("player:type", { typed })` via the hook helper
- [ ] On receiving a `round:new` message the input value is cleared without losing focus
- [ ] The main page assembles `JoinModal`, `GameHeader`, and `TypingInput` into a coherent layout
- [ ] Two browser tabs connected simultaneously both see the same sentence and the same countdown; typing in one tab does not affect the input of the other
