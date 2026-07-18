// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import CountDownScreen from '../CountDownScreen';
import { useGameStore } from '../../store/useGameStore';

vi.mock('../../store/useGameStore', () => ({ useGameStore: vi.fn() }));

describe('CountDownScreen', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((sel: any) =>
      sel({ startGame: vi.fn() })
    );
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    cleanup();
    vi.clearAllMocks();
  });

  it('renders countdown starting at 5', () => {
    render(<CountDownScreen />);
    expect(screen.getByText('5')).not.toBeNull();
  });

  it('counts down to 0 and shows Initializing Game...', () => {
    render(<CountDownScreen />);
    
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('4')).not.toBeNull();
    
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByText('Initializing Game...')).not.toBeNull();
  });
});
