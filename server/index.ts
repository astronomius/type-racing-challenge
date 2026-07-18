import { Server } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";

import { GameRoom } from "./rooms/GameRoom";

const server = new Server({
  transport: new WebSocketTransport()
});

server.define('game', GameRoom);

server.listen(2567).then(() => {
  console.log("Colyseus listening on :2567");
});
