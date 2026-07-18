# 05 — Page routing: three-state render

**What to build:** Wire the top-level page to the three `phase` values so the correct screen is always shown. When `phase` is `"idle"` the user sees the Lobby. When `phase` is `"waiting"` they see the Waiting Room. When `phase` is `"playing"` they see the Race Screen. The transition from `"playing"` back to `"waiting"` (when the server timer expires) must happen automatically without any user action — the store's `phase` change drives it.

**Blocked by:** 04 — UI Screens (Lobby + Waiting Room)

**Status:** ready-for-agent

- [ ] `page.tsx` renders `<LobbyScreen>` when `phase === 'idle'`
- [ ] `page.tsx` renders `<WaitingRoom>` when `phase === 'waiting'`
- [ ] `page.tsx` renders `<RaceScreen>` when `phase === 'playing'`
- [ ] When the server sets `phase` back to `"waiting"` after the timer expires, the UI transitions to the Waiting Room without any user action
- [ ] No screen flicker or layout shift during phase transitions
- [ ] App builds without TypeScript errors
