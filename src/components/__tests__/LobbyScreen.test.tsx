// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import LobbyScreen from '../LobbyScreen';
import { useGameStore } from '../../store/useGameStore';

vi.mock('../../store/useGameStore', () => ({ useGameStore: vi.fn() }));

describe('LobbyScreen', () => {
  let mockCreateRoom: ReturnType<typeof vi.fn>;
  let mockJoinRoom: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockCreateRoom = vi.fn().mockResolvedValue(undefined);
    mockJoinRoom = vi.fn().mockResolvedValue(undefined);
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((sel: any) =>
      sel({ createRoom: mockCreateRoom, joinRoom: mockJoinRoom })
    );
  });

  afterEach(cleanup);

  it('renders name input, Create Room button, room code input, and Join Room button', () => {
    render(<LobbyScreen />);
    expect(screen.getByPlaceholderText(/enter your name/i)).not.toBeNull();
    expect(screen.getByRole('button', { name: /create room/i })).not.toBeNull();
    expect(screen.getByPlaceholderText(/room code/i)).not.toBeNull();
    expect(screen.getByRole('button', { name: /join room/i })).not.toBeNull();
  });

  it('"Create Room" is disabled when name is empty', () => {
    render(<LobbyScreen />);
    const btn = screen.getByRole('button', { name: /create room/i }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
  });

  it('"Join Room" is disabled when name or room code is empty', () => {
    render(<LobbyScreen />);
    const btn = screen.getByRole('button', { name: /join room/i }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);

    // Fill name only — still disabled
    fireEvent.change(screen.getByPlaceholderText(/enter your name/i), { target: { value: 'Alice' } });
    expect(btn.disabled).toBe(true);
  });

  it('"Create Room" calls createRoom with the entered name', async () => {
    render(<LobbyScreen />);
    fireEvent.change(screen.getByPlaceholderText(/enter your name/i), { target: { value: 'Alice' } });
    fireEvent.click(screen.getByRole('button', { name: /create room/i }));
    await waitFor(() => expect(mockCreateRoom).toHaveBeenCalledWith('Alice'));
  });

  it('"Join Room" calls joinRoom with name and room code', async () => {
    render(<LobbyScreen />);
    fireEvent.change(screen.getByPlaceholderText(/enter your name/i), { target: { value: 'Bob' } });
    fireEvent.change(screen.getByPlaceholderText(/room code/i), { target: { value: 'ROOM123' } });
    fireEvent.click(screen.getByRole('button', { name: /join room/i }));
    await waitFor(() => expect(mockJoinRoom).toHaveBeenCalledWith('Bob', 'ROOM123'));
  });
});
