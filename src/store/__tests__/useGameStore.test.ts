// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock @colyseus/sdk before importing the store
const mockRoom = {
  sessionId: 'session-abc',
  roomId: 'room-xyz',
  send: vi.fn(),
  leave: vi.fn(),
  onStateChange: vi.fn(),
};

const mockCreate = vi.fn().mockResolvedValue(mockRoom);
const mockJoinById = vi.fn().mockResolvedValue(mockRoom);

vi.mock('@colyseus/sdk', () => ({
  Client: class {
    create = mockCreate;
    joinById = mockJoinById;
  },
}));

vi.mock('../../../../server/schema/GameState', () => ({
  GameState: class {},
}));

// Import store AFTER mocks are set up
const { useGameStore } = await import('../useGameStore');

describe('useGameStore — room actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRoom.onStateChange.mockImplementation(() => {});
    // Reset store to idle state
    useGameStore.setState({
      room: null,
      mySessionId: null,
      roomId: null,
      hostSessionId: null,
      phase: 'idle',
      sentence: '',
      endsAt: 0,
      players: {},
    });
  });

  // --- createRoom ---

  it('createRoom calls client.create with the player name', async () => {
    await useGameStore.getState().createRoom('Alice');
    expect(mockCreate).toHaveBeenCalledWith('game', { name: 'Alice' }, expect.anything());
  });

  it('createRoom sets mySessionId and roomId on success', async () => {
    await useGameStore.getState().createRoom('Alice');
    const state = useGameStore.getState();
    expect(state.mySessionId).toBe('session-abc');
    expect(state.roomId).toBe('room-xyz');
  });

  it('createRoom sets phase to "waiting" on success', async () => {
    await useGameStore.getState().createRoom('Alice');
    expect(useGameStore.getState().phase).toBe('waiting');
  });

  // --- joinRoom ---

  it('joinRoom calls client.joinById with roomId and player name', async () => {
    await useGameStore.getState().joinRoom('Bob', 'room-xyz');
    expect(mockJoinById).toHaveBeenCalledWith('room-xyz', { name: 'Bob' }, expect.anything());
  });

  it('joinRoom sets mySessionId and roomId on success', async () => {
    await useGameStore.getState().joinRoom('Bob', 'room-xyz');
    const state = useGameStore.getState();
    expect(state.mySessionId).toBe('session-abc');
    expect(state.roomId).toBe('room-xyz');
  });

  // --- startGame ---

  it('startGame sends "start" message to the room', async () => {
    await useGameStore.getState().createRoom('Alice');
    useGameStore.getState().startGame();
    expect(mockRoom.send).toHaveBeenCalledWith('start', {});
  });

  it('startGame does nothing if room is null', () => {
    useGameStore.getState().startGame();
    expect(mockRoom.send).not.toHaveBeenCalled();
  });

  // --- disconnect ---

  it('disconnect resets all state to defaults', async () => {
    await useGameStore.getState().createRoom('Alice');
    useGameStore.getState().disconnect();
    const state = useGameStore.getState();
    expect(state.room).toBeNull();
    expect(state.mySessionId).toBeNull();
    expect(state.roomId).toBeNull();
    expect(state.hostSessionId).toBeNull();
    expect(state.phase).toBe('idle');
    expect(state.sentence).toBe('');
    expect(state.players).toEqual({});
  });

  // --- onStateChange mapping ---

  it('onStateChange maps phase, hostSessionId, sentence, endsAt, players', async () => {
    let capturedCallback: ((state: any) => void) | null = null;
    mockRoom.onStateChange.mockImplementation((cb: any) => { capturedCallback = cb; });

    await useGameStore.getState().createRoom('Alice');

    const fakeServerState = {
      phase: 'playing',
      hostSessionId: 'host-session',
      sentence: 'The quick brown fox',
      endsAt: 9999,
      players: new Map([['p1', { name: 'Alice', typed: '', wpm: 0, accuracy: 0, finished: false }]]),
    };
    capturedCallback!(fakeServerState);

    const state = useGameStore.getState();
    expect(state.phase).toBe('playing');
    expect(state.hostSessionId).toBe('host-session');
    expect(state.sentence).toBe('The quick brown fox');
    expect(state.endsAt).toBe(9999);
    expect(state.players['p1'].name).toBe('Alice');
  });
});
