# 06 — E2E Tests: update for new flow

**What to build:** Update the Playwright end-to-end suite to cover the full redesigned flow end-to-end. The `GamePage` Page Object Model gains helpers for the Lobby and Waiting Room screens. The test suite covers: creating a room, sharing the room code to a second player who joins, the host starting the game, both players racing, and the app returning to the Waiting Room after the timer expires. The late-join guard is also covered (attempting to join an in-progress room returns an error).

**Blocked by:** 05 — Page routing

**Status:** ready-for-agent

- [ ] `GamePage` POM has a `createRoom(name)` helper
- [ ] `GamePage` POM has a `joinRoom(name, roomId)` helper that reads the room ID from the current page or accepts it as a parameter
- [ ] `GamePage` POM has a `getRoomId()` helper that reads the displayed room code from the Waiting Room screen
- [ ] `GamePage` POM has a `startGame()` helper (host action)
- [ ] Test: a user can create a room, see the Waiting Room with their name listed as host
- [ ] Test: a second user can join using the room code and appears in the Waiting Room player list
- [ ] Test: the host clicking "Start Game" transitions both players to the Race Screen
- [ ] Test: a user can type in the Race Screen and see correct-character highlighting
- [ ] Test: "Leave Room" from the Waiting Room returns the user to the Lobby
- [ ] All existing passing tests remain green
- [ ] `bunx playwright test` exits with code 0
