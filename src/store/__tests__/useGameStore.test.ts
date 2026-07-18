import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useGameStore } from '../useGameStore';

vi.mock('colyseus.js', () => {
  return {
    Client: class {
      joinOrCreate = vi.fn().mockResolvedValue({
        sessionId: 'mock-session-id',
        state: {
          sentence: 'mock sentence',
          endsAt: 12345,
          players: {
            onAdd: vi.fn((cb) => {
              // Trigger immediately for test
              cb({ name: 'MockPlayer', onChange: vi.fn() }, 'mock-session-id');
            }),
            onRemove: vi.fn(),
          },
          listen: vi.fn()
        },
        onStateChange: vi.fn((cb) => {
          cb({ sentence: 'mock sentence', endsAt: 12345 });
        }),
        onMessage: vi.fn(),
        send: vi.fn(),
        leave: vi.fn()
      })
    }
  };
});

describe('useGameStore', () => {
  beforeEach(() => {
    useGameStore.setState({
      room: null,
      sentence: '',
      endsAt: 0,
      players: {},
      mySessionId: null
    });
    vi.clearAllMocks();
  });

  it('connects to room and initializes state', async () => {
    await useGameStore.getState().connect('Alice');
    
    const state = useGameStore.getState();
    expect(state.room).not.toBeNull();
    expect(state.mySessionId).toBe('mock-session-id');
    expect(state.sentence).toBe('mock sentence');
    expect(state.endsAt).toBe(12345);
  });

  it('sends type message to room', async () => {
    await useGameStore.getState().connect('Bob');
    
    const { room } = useGameStore.getState();
    useGameStore.getState().type('Hello');

    expect(room?.send).toHaveBeenCalledWith('type', { typed: 'Hello' });
  });

  it('leaves room on disconnect', async () => {
    await useGameStore.getState().connect('Charlie');
    const { room } = useGameStore.getState();
    
    useGameStore.getState().disconnect();
    
    expect(room?.leave).toHaveBeenCalled();
    expect(useGameStore.getState().room).toBeNull();
  });
});
