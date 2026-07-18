import { create } from 'zustand';
import * as Colyseus from '@colyseus/sdk';

interface GameState {
  room: Colyseus.Room | null;
  sentence: string;
  endsAt: number;
  players: Record<string, any>;
  mySessionId: string | null;
  connect: (name: string) => Promise<void>;
  disconnect: () => void;
  type: (str: string) => void;
}

import { GameState as SchemaGameState } from '../../server/schema/GameState';

export const useGameStore = create<any>((set: any, get: any) => ({
  room: null,
  sentence: '',
  endsAt: 0,
  players: {},
  mySessionId: null,

  connect: async (name: string) => {
    try {
      const client = new Colyseus.Client('ws://127.0.0.1:2567');
      const room = await client.joinOrCreate<SchemaGameState>('game', { name }, SchemaGameState);

      set({ room, mySessionId: room.sessionId });

      room.onStateChange((state: any) => {
        const playersObj: Record<string, any> = {};
        if (state.players) {
          state.players.forEach((p: any, k: string) => {
            playersObj[k] = p;
          });
        }
        set({
          sentence: state.sentence,
          endsAt: state.endsAt,
          players: playersObj
        });
      });

    } catch (e) {
      console.log("error bos", e)
      console.error('Failed to connect', e);
    }
  },

  disconnect: () => {
    const { room } = get();
    if (room) {
      room.leave();
      set({ room: null, players: {}, mySessionId: null, sentence: '', endsAt: 0 });
    }
  },

  type: (str: string) => {
    const { room } = get();
    if (room) {
      room.send('type', { typed: str });
    }
  }
}));
