import { describe, it, expect, beforeAll, afterAll, vi, beforeEach, afterEach } from 'vitest';
import { ColyseusTestServer, boot } from '@colyseus/testing';
import { GameRoom } from '../rooms/GameRoom';
import { Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';

describe('GameRoom: Round Timer & Sentence Rotation', () => {
  let colyseus: ColyseusTestServer;

  beforeAll(async () => {
    const server = new Server({
      transport: new WebSocketTransport()
    });
    server.define('game', GameRoom);
    colyseus = await boot(server);
  });

  afterAll(async () => {
    await colyseus.shutdown();
  });

  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = vi.fn(async (input: any, init?: any) => {
      const url = String(input);
      if (url.includes('quotable.io')) {
        return {
          ok: true,
          json: async () => ({ content: "The quick brown fox jumps over the lazy dog." })
        } as any;
      }
      return originalFetch(input, init);
    });
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(async () => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    await colyseus.cleanup();
  });

  it('fetches an initial sentence on room create', async () => {
    const mockSentence = "The quick brown fox jumps over the lazy dog.";

    const now = 1000000;
    vi.setSystemTime(now);

    const room = await colyseus.createRoom('game', {});
    await room.waitForNextPatch();
    
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('api.quotable.io/random'));
    expect(room.state.sentence).toBe(mockSentence);
    
    // endsAt should be ~60 seconds from now
    expect(room.state.endsAt).toBe(now + 60_000);
  });

  it('rotates sentence and emits round:new on timeout', async () => {
    let callCount = 0;
    global.fetch = vi.fn(async (input: any, init?: any) => {
      const url = String(input);
      if (url.includes('quotable.io')) {
        callCount++;
        return {
          ok: true,
          json: async () => ({ content: `Sentence ${callCount}` })
        } as any;
      }
      return originalFetch(input, init);
    });

    const room = await colyseus.createRoom('game', {});
    const client = await colyseus.connectTo(room);
    
    // Give it a moment to init
    await room.waitForNextPatch();
    expect(room.state.sentence).toBe('Sentence 1');

    // Spy on client messages
    const roundNewSpy = vi.fn();
    client.onMessage('round:new', roundNewSpy);

    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.now() + 61_000);
    // Wait for the next real 1s interval to fire and then patch
    await new Promise(r => setTimeout(r, 1050));
    await room.waitForNextPatch();

    expect(room.state.sentence).toBe('Sentence 2');
    expect(roundNewSpy).toHaveBeenCalled();
  });

  it('falls back gracefully if API is unreachable', async () => {
    global.fetch = vi.fn(async (input: any, init?: any) => {
      const url = String(input);
      if (url.includes('quotable.io')) {
        return Promise.reject(new Error("Network offline"));
      }
      return originalFetch(input, init);
    });

    const room = await colyseus.createRoom('game', {});
    await room.waitForNextPatch();
    
    expect(room.state.sentence).toBe("The quick brown fox jumps over the lazy dog.");
  });
});
