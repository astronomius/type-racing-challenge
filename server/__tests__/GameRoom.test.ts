import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GameRoom } from '../rooms/GameRoom';
import { prisma } from '../lib/prisma';

const originalFetch = global.fetch;

function mockQuotable(content = 'A quote from the API.') {
  global.fetch = vi.fn(async (input: any) => {
    if (String(input).includes('quotable.io')) {
      return { ok: true, json: async () => ({ content }) } as any;
    }
    return originalFetch(input);
  });
}

function createDummyClient(sessionId: string) {
  return { sessionId, send: vi.fn(), leave: vi.fn(), error: vi.fn() } as any;
}

describe('GameRoom: host-controlled start', () => {
  let room: GameRoom;

  beforeEach(async () => {
    mockQuotable();
    vi.useFakeTimers({ toFake: ['Date'] });

    // @ts-expect-error prisma mocks
    vi.spyOn(prisma.player, 'findUnique').mockResolvedValue(null);
    // @ts-expect-error prisma mocks
    vi.spyOn(prisma.player, 'create').mockResolvedValue({} as any);
    // @ts-expect-error prisma mocks
    vi.spyOn(prisma.player, 'update').mockResolvedValue({} as any);

    room = new GameRoom();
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

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    room.onDispose();
  });

  const triggerMessage = (type: string, client: any, payload: any) => {
    const handler = (room as any).messageHandlers[type];
    return handler?.(client, payload);
  };

  // --- Phase on create ---

  it('room starts in "waiting" phase', () => {
    expect(room.state.phase).toBe('waiting');
  });

  it('does NOT fetch a quote on room creation', () => {
    expect(global.fetch).not.toHaveBeenCalled();
  });

  // --- Host assignment ---

  it('first player to join becomes host', () => {
    const alice = createDummyClient('alice-session');
    room.onJoin(alice, { name: 'Alice' });
    expect(room.state.hostSessionId).toBe('alice-session');
  });

  it('second player is not the host', () => {
    const alice = createDummyClient('alice-session');
    const bob = createDummyClient('bob-session');
    room.onJoin(alice, { name: 'Alice' });
    room.onJoin(bob, { name: 'Bob' });
    expect(room.state.hostSessionId).toBe('alice-session');
    expect(room.state.hostSessionId).not.toBe('bob-session');
  });

  // --- Late-join guard ---

  it('player joining during "playing" phase throws', async () => {
    const alice = createDummyClient('alice-session');
    room.onJoin(alice, { name: 'Alice' });
    await triggerMessage('start', alice, {});
    // Give startRound() time to resolve
    await new Promise(r => setTimeout(r, 10));

    expect(room.state.phase).toBe('playing');

    const latePlayer = createDummyClient('late-session');
    expect(() => room.onJoin(latePlayer, { name: 'Late' })).toThrow();
  });

  // --- Start message ---

  it('host sending "start" transitions phase to "playing"', async () => {
    const alice = createDummyClient('alice-session');
    room.onJoin(alice, { name: 'Alice' });

    await triggerMessage('start', alice, {});
    await new Promise(r => setTimeout(r, 10));

    expect(room.state.phase).toBe('playing');
  });

  it('host sending "start" fetches 5 quotes and concatenates them', async () => {
    mockQuotable('one quote');
    const alice = createDummyClient('alice-session');
    room.onJoin(alice, { name: 'Alice' });

    await triggerMessage('start', alice, {});
    await new Promise(r => setTimeout(r, 10));

    expect(global.fetch).toHaveBeenCalledTimes(5);
    expect(room.state.sentence).toBe('one quote one quote one quote one quote one quote');
  });

  it('host sending "start" sets endsAt ~60 seconds from now', async () => {
    const now = 1_000_000;
    vi.setSystemTime(now);

    const alice = createDummyClient('alice-session');
    room.onJoin(alice, { name: 'Alice' });

    await triggerMessage('start', alice, {});
    await new Promise(r => setTimeout(r, 10));

    expect(room.state.endsAt).toBe(now + 60_000);
  });

  it('non-host sending "start" does not change phase', async () => {
    const alice = createDummyClient('alice-session');
    const bob = createDummyClient('bob-session');
    room.onJoin(alice, { name: 'Alice' });
    room.onJoin(bob, { name: 'Bob' });

    await triggerMessage('start', bob, {});
    await new Promise(r => setTimeout(r, 10));

    expect(room.state.phase).toBe('waiting');
  });

  // --- Phase resets after timer ---

  it('phase returns to "waiting" when timer expires', async () => {
    const now = 1_000_000;
    vi.setSystemTime(now);

    const alice = createDummyClient('alice-session');
    room.onJoin(alice, { name: 'Alice' });

    await triggerMessage('start', alice, {});
    await new Promise(r => setTimeout(r, 10));
    expect(room.state.phase).toBe('playing');

    // Simulate some typing stats before the timer expires
    const player = room.state.players.get('alice-session');
    if (player) {
      player.wpm = 100;
      player.accuracy = 95;
    }

    // Advance time past the round
    vi.setSystemTime(now + 61_000);
    await new Promise(r => setTimeout(r, 1050));

    expect(room.state.phase).toBe('waiting');
    
    // WPM and Accuracy should be preserved in waiting state
    const waitingPlayer = room.state.players.get('alice-session');
    expect(waitingPlayer?.wpm).toBe(100);
    expect(waitingPlayer?.accuracy).toBe(95);

    // Host starts a new game
    await triggerMessage('start', alice, {});
    await new Promise(r => setTimeout(r, 10));

    // Stats should be cleanly reset
    const playingPlayer = room.state.players.get('alice-session');
    expect(playingPlayer?.wpm).toBe(0);
    expect(playingPlayer?.accuracy).toBe(0);
  });

  // --- Fallback sentences ---

  it('falls back gracefully if API is unreachable', async () => {
    global.fetch = vi.fn(async (input: any) => {
      if (String(input).includes('quotable.io')) return Promise.reject(new Error('offline'));
      return originalFetch(input);
    });

    const alice = createDummyClient('alice-session');
    room.onJoin(alice, { name: 'Alice' });

    await triggerMessage('start', alice, {});
    await new Promise(r => setTimeout(r, 10));

    expect(room.state.sentence.length).toBeGreaterThan(0);
    expect(room.state.phase).toBe('playing');
  });
});
