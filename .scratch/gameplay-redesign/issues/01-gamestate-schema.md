# 01 — GameState Schema: add `phase` & `hostSessionId`

**What to build:** Extend the shared Colyseus schema so all clients automatically receive two new synchronized fields — `phase` (the room lifecycle state: `"waiting"` or `"playing"`) and `hostSessionId` (the session ID of the room creator). The server must compile and existing clients must still be able to connect after this change.

**Blocked by:** None — can start immediately

**Status:** ready-for-agent

- [ ] `phase` field (string, default `"waiting"`) added to `GameState` schema and synchronized to all clients
- [ ] `hostSessionId` field (string, default `""`) added to `GameState` schema and synchronized to all clients
- [ ] Server compiles without errors
- [ ] Existing join flow still works (no regression on current behaviour)
