# 08 — Polish, Error States & Build Verification

**What to build:** The finishing pass that turns a working prototype into a presentable product. Connection and loading states are handled gracefully so users are never left staring at a blank screen. Network failures surface as actionable messages rather than silent breakage. The visual design is tightened — dark mode, consistent spacing, subtle motion — and both TypeScript workspaces compile cleanly for production.

**Blocked by:** 06 — Core Game UI (Join → Play), 07 — Leaderboard Table.

**Status:** ready-for-agent

- [ ] While the Colyseus connection is being established a skeleton or spinner is shown in place of the game UI
- [ ] If the Colyseus connection fails or is lost an error banner is displayed with a "Reconnect" action; the app does not crash
- [ ] If the Quotable API is unreachable and the server falls back to a hardcoded sentence the client experiences no visible disruption (the fallback is transparent)
- [ ] The root layout applies a dark-mode colour scheme and the Geist font consistently across the page
- [ ] `GameHeader` sentence display, the typing input, and the leaderboard are visually cohesive and laid out without overflow or clipping on common viewport widths
- [ ] Micro-animations are present on at least: table row entry/exit, the countdown progress bar, and character colour transitions in the sentence display
- [ ] `bunx tsc --noEmit` passes with zero errors across both the Next.js and Colyseus TypeScript configurations
- [ ] `bun run build` completes successfully (Next.js bundle + Colyseus server compile)
- [ ] Manual QA checklist from `docs/plan.md` is fully checked off
