import { describe, it, expect } from 'vitest';
import { GameState, PlayerState } from '../schema/GameState';

describe('Colyseus Schema Types', () => {
  it('PlayerState should have default values', () => {
    const player = new PlayerState();
    expect(player.name).toBe('');
    expect(player.typed).toBe('');
    expect(player.wpm).toBe(0);
    expect(player.accuracy).toBe(0);
    expect(player.finished).toBe(false);
  });

  it('GameState should have default values and accept players', () => {
    const state = new GameState();
    expect(state.sentence).toBe('');
    expect(state.endsAt).toBe(0);
    expect(state.players.size).toBe(0);

    const player = new PlayerState();
    player.name = 'Alice';
    state.players.set('client-id-123', player);

    expect(state.players.get('client-id-123')?.name).toBe('Alice');
  });

  // Ticket 01 — new lifecycle fields
  it('GameState.phase defaults to "waiting"', () => {
    const state = new GameState();
    expect(state.phase).toBe('waiting');
  });

  it('GameState.hostSessionId defaults to empty string', () => {
    const state = new GameState();
    expect(state.hostSessionId).toBe('');
  });

  it('GameState.phase can be set to "playing"', () => {
    const state = new GameState();
    state.phase = 'playing';
    expect(state.phase).toBe('playing');
  });

  it('GameState.hostSessionId can be set to a session ID', () => {
    const state = new GameState();
    state.hostSessionId = 'abc123';
    expect(state.hostSessionId).toBe('abc123');
  });
});
