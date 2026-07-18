# 04 — UI Screens: Lobby + Waiting Room

**What to build:** Replace the current single-button join screen with two new screens that cover the pre-race lifecycle.

**Lobby Screen** replaces `JoinScreen`. It has a mandatory name field plus two actions: "Create Room" (always enabled when name is filled) and a "Join Room" path (room code input + button, enabled only when both name and code are filled). Each button shows its own loading/error state independently.

**Waiting Room Screen** is a new screen shown after a player has joined or created a room (`phase === "waiting"`). It displays the room's ID prominently with a one-click copy button. It lists all currently connected players, with a crown icon on the host. The host sees a "Start Game" button. Guests see "Waiting for host to start…" text instead. Both host and guests have a "Leave Room" button.

**Blocked by:** 03 — Store room actions

**Status:** ready-for-agent

- [ ] Lobby Screen renders a name input, a "Create Room" button, a divider, a room-code input, and a "Join Room" button
- [ ] "Create Room" is disabled when the name field is empty
- [ ] "Join Room" is disabled when either the name field or the room-code field is empty
- [ ] Each button shows an independent loading spinner while its async action is in-flight
- [ ] An inline error message is shown if `createRoom` or `joinRoom` rejects (e.g. room not found, game in progress)
- [ ] Waiting Room Screen renders the room ID with a copy-to-clipboard button
- [ ] Player list updates in real time as players join or leave
- [ ] Host is visually distinguished (e.g. crown icon) in the player list
- [ ] "Start Game" button is visible only when `mySessionId === hostSessionId`
- [ ] Guests see a "Waiting for host to start…" message in place of the Start button
- [ ] "Leave Room" button is visible to all players and calls `disconnect()`
- [ ] Both screens match the existing dark glassmorphism design aesthetic
