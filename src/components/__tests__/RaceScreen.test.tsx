// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import RaceScreen from '../RaceScreen';
import { useGameStore } from '../../store/useGameStore';

vi.mock('../../store/useGameStore', () => ({
  useGameStore: vi.fn()
}));

describe('RaceScreen', () => {
  let mockType: ReturnType<typeof vi.fn>;
  let mockDisconnect: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockType = vi.fn();
    mockDisconnect = vi.fn();
    
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((selector) => {
      // Mock full store return since we don't use a selector in the basic setup
      return {
        sentence: "The quick brown fox.",
        endsAt: Date.now() + 60000,
        mySessionId: "session-1",
        players: {
          "session-1": { name: "Alice", typed: "The ", wpm: 40, accuracy: 100, finished: false },
          "session-2": { name: "Bob", typed: "Thx", wpm: 20, accuracy: 50, finished: false }
        },
        type: mockType,
        disconnect: mockDisconnect
      };
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('renders the sentence with typed characters', () => {
    const { container } = render(<RaceScreen />);
    expect(container.textContent).toMatch(/quick brown fox/);
  });

  it('renders the players leaderboard', () => {
    const { container } = render(<RaceScreen />);
    
    // Alice's stats
    expect(screen.getByText('Alice')).not.toBeNull();
    expect(container.textContent).toMatch(/40\s*WPM/);
    
    // Bob's stats
    expect(screen.getByText('Bob')).not.toBeNull();
    expect(container.textContent).toMatch(/20\s*WPM/);
  });

  it('calls type on input change', () => {
    render(<RaceScreen />);
    
    const input = screen.getByPlaceholderText(/Start typing/i);
    fireEvent.change(input, { target: { value: 'The q' } });
    
    expect(mockType).toHaveBeenCalledWith('The q');
  });

  it('calls disconnect on leave button click', () => {
    render(<RaceScreen />);
    
    const button = screen.getByRole('button', { name: /Leave Game/i });
    fireEvent.click(button);
    
    expect(mockDisconnect).toHaveBeenCalled();
  });
});
