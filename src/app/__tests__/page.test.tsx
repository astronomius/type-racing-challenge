// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import Home from '../page';
import { useGameStore } from '../../store/useGameStore';

vi.mock('../../store/useGameStore', () => ({ useGameStore: vi.fn() }));
vi.mock('../../components/LobbyScreen', () => ({ default: () => <div>LobbyScreen</div> }));
vi.mock('../../components/WaitingRoom', () => ({ default: () => <div>WaitingRoom</div> }));
vi.mock('../../components/RaceScreen', () => ({ default: () => <div>RaceScreen</div> }));
vi.mock('../../components/CountDownScreen', () => ({ default: () => <div>CountDownScreen</div> }));

function mockPhase(phase: string) {
  (useGameStore as unknown as ReturnType<typeof vi.fn>).mockImplementation((sel: any) =>
    sel({ phase })
  );
}

describe('Home page routing', () => {
  afterEach(cleanup);

  it('renders LobbyScreen when phase is "idle"', () => {
    mockPhase('idle');
    render(<Home />);
    expect(screen.getByText('LobbyScreen')).not.toBeNull();
    expect(screen.queryByText('WaitingRoom')).toBeNull();
    expect(screen.queryByText('RaceScreen')).toBeNull();
  });

  it('renders WaitingRoom when phase is "waiting"', () => {
    mockPhase('waiting');
    render(<Home />);
    expect(screen.getByText('WaitingRoom')).not.toBeNull();
    expect(screen.queryByText('LobbyScreen')).toBeNull();
    expect(screen.queryByText('RaceScreen')).toBeNull();
  });

  it('renders RaceScreen when phase is "playing"', () => {
    mockPhase('playing');
    render(<Home />);
    expect(screen.getByText('RaceScreen')).not.toBeNull();
    expect(screen.queryByText('LobbyScreen')).toBeNull();
    expect(screen.queryByText('WaitingRoom')).toBeNull();
    expect(screen.queryByText('CountDownScreen')).toBeNull();
  });

  it('renders CountDownScreen when phase is "starting"', () => {
    mockPhase('starting');
    render(<Home />);
    expect(screen.getByText('CountDownScreen')).not.toBeNull();
    expect(screen.queryByText('LobbyScreen')).toBeNull();
    expect(screen.queryByText('WaitingRoom')).toBeNull();
    expect(screen.queryByText('RaceScreen')).toBeNull();
  });
});
