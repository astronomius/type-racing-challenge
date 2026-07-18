# Waiting Room Leaderboard Plan

## Goal
Show the latest leaderboard (WPM and Accuracy) in the Waiting Room after a game ends, so players can see the final results of the previous race before the host starts a new one.

## Context
Currently, when the race timer expires, the server changes the game phase back to `"waiting"`, which automatically returns all clients to the `WaitingRoom` screen. The player states (`wpm`, `accuracy`) remain in the server state, but the `WaitingRoom` UI only displays player names. 

## Proposed Changes

### 1. Server — Room (`server/rooms/GameRoom.ts`)
We need to ensure that the stats from the previous game are cleanly reset when a *new* round starts, but preserved while in the waiting room.
- **`startRound()`**: Add logic to reset `wpm` and `accuracy` to `0`. Currently, only `typed` and `finished` are reset.
```diff
    this.state.players.forEach((p) => {
      p.typed = "";
      p.finished = false;
+     p.wpm = 0;
+     p.accuracy = 0;
    });
```

### 2. Frontend — Waiting Room (`src/components/WaitingRoom.tsx`)
Update the player list to act as a leaderboard if there are results from a previous game.
- **Sort Players**: Convert the `players` object to an array and sort it descending by `wpm`.
- **Display Stats**: If a player has `wpm > 0` (indicating they played a round), display their WPM and Accuracy next to their name.
- **UI Enhancements**: Add a column or badges for the stats to make it look like a leaderboard.

```tsx
// Example sorting logic
const sortedPlayers = Object.entries(players).sort(([, a], [, b]) => b.wpm - a.wpm);

// ... inside the render loop ...
{p.wpm > 0 && (
  <div className="flex gap-3 text-sm">
    <span className="text-emerald-400 font-bold">{p.wpm} WPM</span>
    <span className="text-cyan-400">{p.accuracy}% ACC</span>
  </div>
)}
```

## Verification Plan

### Automated Tests
- Update `WaitingRoom.test.tsx` to verify that WPM and Accuracy are displayed if present in the store state, and that players are sorted correctly.
- Run unit tests: `bun run test`

### Manual Verification
1. Create a room and join with a second player.
2. Start the game.
3. Type some text to generate WPM and Accuracy.
4. Wait for the 60-second timer to expire.
5. Verify that the Waiting Room now shows the leaderboard with the correct WPM and Accuracy for both players, sorted highest WPM first.
6. Start a new game and verify the stats reset cleanly.
