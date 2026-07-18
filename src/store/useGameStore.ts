import { create } from 'zustand';
import * as Colyseus from '@colyseus/sdk';
import { GameState as SchemaGameState } from '../../server/schema/GameState';

interface StoreState {
  room: Colyseus.Room | null;
  sentence: string;
  endsAt: number;
  players: Record<string, any>;
  mySessionId: string | null;
  roomId: string | null;
  hostSessionId: string | null;
  phase: 'idle' | 'waiting' | 'starting' | 'playing';
  createRoom: (name: string) => Promise<void>;
  joinRoom: (name: string, roomId: string) => Promise<void>;
  startGame: () => void;
  disconnect: () => void;
  type: (str: string) => void;
}

const COLYSEUS_URL = 'ws://127.0.0.1:2567';

function attachRoomListeners(room: Colyseus.Room, set: (partial: Partial<StoreState>) => void) {
  room.onStateChange((state: any) => {
    const playersObj: Record<string, any> = {};
    if (state.players) {
      state.players.forEach((p: any, k: string) => {
        playersObj[k] = p;
      });
    }
    set({
      phase: state.phase,
      hostSessionId: state.hostSessionId,
      sentence: state.sentence,
      endsAt: state.endsAt,
      players: playersObj,
    });
  });
}

export const useGameStore = create<StoreState>((set, get) => ({
  room: null,
  sentence: '',
  endsAt: 0,
  players: {},
  mySessionId: null,
  roomId: null,
  hostSessionId: null,
  phase: 'idle',

  createRoom: async (name: string) => {
    try {
      const client = new Colyseus.Client(COLYSEUS_URL);
      const room = await client.create<SchemaGameState>('game', { name }, SchemaGameState);
      set({ room, mySessionId: room.sessionId, roomId: room.roomId, phase: 'waiting' });
      attachRoomListeners(room, set);
    } catch (e) {
      console.error('Failed to create room', e);
      throw e;
    }
  },

  joinRoom: async (name: string, roomId: string) => {
    try {
      const client = new Colyseus.Client(COLYSEUS_URL);
      const room = await client.joinById<SchemaGameState>(roomId, { name }, SchemaGameState);
      set({ room, mySessionId: room.sessionId, roomId: room.roomId, phase: 'waiting' });
      attachRoomListeners(room, set);
    } catch (e) {
      console.error('Failed to join room', e);
      throw e;
    }
  },

  startGame: () => {
    const { room } = get();
    if (room) {
      room.send('start', {});
    }
  },

  disconnect: () => {
    const { room } = get();
    if (room) {
      room.leave();
    }
    set({
      room: null,
      players: {},
      mySessionId: null,
      roomId: null,
      hostSessionId: null,
      sentence: '',
      endsAt: 0,
      phase: 'idle',
    });
  },

  type: (str: string) => {
    const { room } = get();
    if (room) {
      room.send('type', { typed: str });
    }
  },
}));
