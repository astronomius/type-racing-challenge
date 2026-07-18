// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import JoinScreen from '../JoinScreen';
import { useGameStore } from '../../store/useGameStore';

vi.mock('../../store/useGameStore', () => ({
  useGameStore: vi.fn()
}));

describe('JoinScreen', () => {
  let mockConnect: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockConnect = vi.fn();
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((selector) => {
      return selector({
        connect: mockConnect,
        mySessionId: null
      });
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('renders correctly', () => {
    render(<JoinScreen />);
    expect(screen.getByPlaceholderText(/Enter your name/i)).not.toBeNull();
    expect(screen.getByRole('button', { name: /Join Game/i })).not.toBeNull();
  });

  it('calls connect with name when button is clicked', () => {
    render(<JoinScreen />);
    
    const input = screen.getByPlaceholderText(/Enter your name/i);
    fireEvent.change(input, { target: { value: 'TestPlayer' } });
    
    const button = screen.getByRole('button', { name: /Join Game/i });
    fireEvent.click(button);
    
    expect(mockConnect).toHaveBeenCalledWith('TestPlayer');
  });

  it('does not call connect if name is empty', () => {
    render(<JoinScreen />);
    
    const button = screen.getByRole('button', { name: /Join Game/i });
    fireEvent.click(button);
    
    expect(mockConnect).not.toHaveBeenCalled();
  });
});
