# 07 — Leaderboard Table

**What to build:** A live-updating table below the typing interface that shows every connected player's current progress, WPM, and accuracy. Column headers are clickable to sort ascending or descending. The active sort is reflected in the page URL (`?sort=wpm&dir=desc`) so refreshing the page restores the same view. A rows-per-page selector and prev/next pagination controls let the user manage how many rows are visible. Because the table reads exclusively from the Zustand store, it can be built and verified before the game UI (ticket 06) is complete — mock state in the store is sufficient.

**Blocked by:** 05 — Colyseus Client Hook & Zustand Store.

**Status:** ready-for-agent

- [ ] `LeaderboardTable` renders a Shadcn `Table` with four columns: Live Progress, Player, WPM, Accuracy
- [ ] The Live Progress column shows the text the player has typed so far this round (sourced from `playerState.typed`)
- [ ] WPM and Accuracy columns are sortable; clicking a header cycles through ascending → descending → unsorted (or ascending → descending only, your choice)
- [ ] Active sort column and direction are stored in the Zustand `sortConfig` slice and also reflected in the URL as `?sort=<column>&dir=<asc|desc>` using `router.replace` with `useSearchParams`
- [ ] On page load, `sortConfig` is initialised from the URL query params so the same sort is restored after a refresh
- [ ] A rows-per-page selector offers options of 10, 25, and 50 rows; the active choice is stored in the Zustand `pagination` slice
- [ ] Prev/next pagination buttons are present and correctly disabled at the first and last pages
- [ ] The table re-renders whenever `gameState.players` changes (i.e., on every Colyseus state patch) without any manual refresh
- [ ] The table is usable with zero players (shows an empty state message) and with one or more players
