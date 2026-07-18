import * as Colyseus from '@colyseus/sdk';
import { GameState as SchemaGameState } from './server/schema/GameState';

async function test() {
  const client = new Colyseus.Client('ws://127.0.0.1:2567');
  try {
    console.log("Connecting...");
    const room = await client.joinOrCreate<SchemaGameState>('game', { name: "Test" }, SchemaGameState);
    console.log("Success! Room session:", room.sessionId);
    room.onStateChange((state: any) => {
      console.log("State updated. Players:", state.players.size);
      if (state.players.size > 0) {
        state.players.forEach((p: any, k: any) => {
          console.log("Player:", k, p.name);
        });
      }
    });
  } catch (e) {
    console.error("Failed:", e);
    process.exit(1);
  }
}
test();
