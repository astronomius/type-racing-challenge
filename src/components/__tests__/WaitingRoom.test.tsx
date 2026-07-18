// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import WaitingRoom from '../WaitingRoom';
import { useGameStore } from '../../store/useGameStore';

vi.mock('../../store/useGameStore', () => ({ useGameStore: vi.fn() }));

const baseMockState = {
  roomId: 'ROOM-ABC',
  mySessionId: 'alice-session',
  hostSessionId: 'alice-session',
  players: {
    'alice-session': { name: 'Alice' },
    'bob-session': { name: 'Bob' },
  },
  startGame: vi.fn(),
  disconnect: vi.fn(),
};

describe('WaitingRoom', () => {
  beforeEach(() => {
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((sel: any) =>
      sel(baseMockState)
    );
  });

  afterEach(cleanup);

  it('displays the room ID', () => {
    render(<WaitingRoom />);
    expect(screen.getByText(/ROOM-ABC/)).not.toBeNull();
  });

  it('lists all connected players', () => {
    render(<WaitingRoom />);
    expect(screen.getByText(/Alice/)).not.toBeNull();
    expect(screen.getByText(/Bob/)).not.toBeNull();
  });

  it('shows "Start Game" button only to the host', () => {
    render(<WaitingRoom />);
    expect(screen.getByRole('button', { name: /start game/i })).not.toBeNull();
  });

  it('hides "Start Game" button for non-host players', () => {
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((sel: any) =>
      sel({ ...baseMockState, mySessionId: 'bob-session' })
    );
    render(<WaitingRoom />);
    expect(screen.queryByRole('button', { name: /start game/i })).toBeNull();
  });

  it('shows "Waiting for host" text for non-host players', () => {
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((sel: any) =>
      sel({ ...baseMockState, mySessionId: 'bob-session' })
    );
    render(<WaitingRoom />);
    expect(screen.getByText(/waiting for host/i)).not.toBeNull();
  });

  it('"Start Game" button calls startGame', () => {
    const startGame = vi.fn();
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((sel: any) =>
      sel({ ...baseMockState, startGame })
    );
    render(<WaitingRoom />);
    fireEvent.click(screen.getByRole('button', { name: /start game/i }));
    expect(startGame).toHaveBeenCalled();
  });

  it('"Leave Room" button calls disconnect', () => {
    const disconnect = vi.fn();
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((sel: any) =>
      sel({ ...baseMockState, disconnect })
    );
    render(<WaitingRoom />);
    fireEvent.click(screen.getByRole('button', { name: /leave room/i }));
    expect(disconnect).toHaveBeenCalled();
  });

  it('displays leaderboard stats (WPM, Accuracy) if player has wpm > 0', () => {
    const stateWithStats = {
      ...baseMockState,
      players: {
        'alice-session': { name: 'Alice', wpm: 85, accuracy: 98 },
        'bob-session': { name: 'Bob', wpm: 60, accuracy: 92 },
      },
    };
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((sel: any) =>
      sel(stateWithStats)
    );
    render(<WaitingRoom />);
    expect(screen.getByText(/85 WPM/i)).not.toBeNull();
    expect(screen.getByText(/98% ACC/i)).not.toBeNull();
    expect(screen.getByText(/60 WPM/i)).not.toBeNull();
    expect(screen.getByText(/92% ACC/i)).not.toBeNull();
  });

  it('sorts players descending by WPM', () => {
    const stateWithStats = {
      ...baseMockState,
      players: {
        'p1': { name: 'SlowPlayer', wpm: 40, accuracy: 90 },
        'p2': { name: 'FastPlayer', wpm: 120, accuracy: 99 },
        'p3': { name: 'MediumPlayer', wpm: 80, accuracy: 95 },
      },
    };
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((sel: any) =>
      sel(stateWithStats)
    );
    render(<WaitingRoom />);
    
    // Check order of players rendered
    const playerElements = screen.getAllByTestId('player-name');
    expect(playerElements[0].textContent).toBe('FastPlayer');
    expect(playerElements[1].textContent).toBe('MediumPlayer');
    expect(playerElements[2].textContent).toBe('SlowPlayer');
  });
});
