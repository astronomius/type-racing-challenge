import { describe, it, expect, beforeAll, afterAll, vi, beforeEach, afterEach } from 'vitest';
import { GameRoom } from '../rooms/GameRoom';
import { prisma } from '../lib/prisma';
import { PlayerState } from '../schema/GameState';
import { Room } from '@colyseus/core';

describe('GameRoom: Player Join, Typing & Stats', () => {
  let room: GameRoom;

  const originalFetch = global.fetch;

  beforeEach(async () => {
    global.fetch = vi.fn(async (input: any, init?: any) => {
      const url = String(input);
      if (url.includes('quotable.io')) {
        return {
          ok: true,
          json: async () => ({ content: "Hello world this is a typing test." })
        } as any;
      }
      return originalFetch(input, init);
    });
    vi.useFakeTimers();
    // @ts-expect-error type mismatches due to Prisma internals in tests
    vi.spyOn(prisma.player, 'upsert').mockImplementation(async () => ({} as any));
    // @ts-expect-error
    vi.spyOn(prisma.player, 'findUnique').mockImplementation(async () => null);
    // @ts-expect-error
    vi.spyOn(prisma.player, 'create').mockImplementation(async () => ({} as any));
    // @ts-expect-error
    vi.spyOn(prisma.player, 'update').mockImplementation(async () => ({} as any));

    room = new GameRoom();
    
    // Mock room methods
    room.broadcast = vi.fn();
    (room as any).clock = { start: vi.fn(), stop: vi.fn(), setInterval: vi.fn(), setTimeout: vi.fn(), clear: vi.fn() };
    
    // Capture onMessage handlers
    (room as any).messageHandlers = {};
    room.onMessage = vi.fn((type, handler) => {
      (room as any).messageHandlers[type] = handler;
      return room as any;
    });

    await room.onCreate();
  });

  afterEach(async () => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    room.onDispose();
  });

  const createDummyClient = (sessionId: string) => ({
    sessionId,
    send: vi.fn(),
    leave: vi.fn(),
    error: vi.fn()
  } as any);

  it('handles player join and leave', async () => {
    const client = createDummyClient('alice-123');
    room.onJoin(client, { name: 'Alice' });
    
    expect(room.state.players.size).toBe(1);
    expect(room.state.players.get('alice-123')?.name).toBe('Alice');

    room.onLeave(client);
    expect(room.state.players.size).toBe(0);
  });

  it('calculates stats on "type" message', async () => {
    const client = createDummyClient('bob-123');
    room.onJoin(client, { name: 'Bob' });

    const start = Date.now();
    vi.setSystemTime(start + 2000); // 2 seconds later
    
    // Manually trigger start to populate sentence
    const startHandler = (room as any).messageHandlers['start'];
    await startHandler(client, {});
    await vi.advanceTimersByTimeAsync(5010);
    
    // Manually trigger type message
    const handler = (room as any).messageHandlers['type'];
    await handler(client, { typed: 'Hello world' });
    
    const p = room.state.players.get('bob-123')!;
    expect(p.typed).toBe('Hello world');
    expect(p.wpm).toBeGreaterThan(0);
    expect(p.accuracy).toBe(100);
    expect(p.finished).toBe(false);
  });

  it('saves stats to Prisma when sentence is finished', async () => {
    const client = createDummyClient('charlie-123');
    room.onJoin(client, { name: 'Charlie' });

    const singleQuote = "Hello world this is a typing test.";
    const sentence = Array(5).fill(singleQuote).join(" ");
    
    // Manually trigger start to populate sentence
    const startHandler = (room as any).messageHandlers['start'];
    await startHandler(client, {});
    await vi.advanceTimersByTimeAsync(5010);
    
    const handler = (room as any).messageHandlers['type'];
    await handler(client, { typed: sentence });
    
    const p = room.state.players.get('charlie-123')!;
    console.log("Expected:", sentence);
    console.log("Actual:", room.state.sentence);
    expect(p.finished).toBe(true);
    expect(prisma.player.create).toHaveBeenCalled();
  });
});
