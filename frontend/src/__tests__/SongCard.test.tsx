import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import SongCard from '../components/SongCard';
import { usePlayerStore } from '../store/usePlayerStore';

// Mock usePlayerStore
vi.mock('../store/usePlayerStore', () => ({
  usePlayerStore: vi.fn(),
}));

const mockSong = {
  id: '1',
  name: 'Test Song',
  primaryArtists: 'Test Artist',
  image: [{ quality: '500x500', url: 'test.jpg' }],
};

describe('SongCard', () => {
  it('renders song information correctly', () => {
    (usePlayerStore as any).mockReturnValue({
      setCurrentSong: vi.fn(),
      togglePlay: vi.fn(),
      currentSong: null,
      isPlaying: false,
    });

    render(<SongCard song={mockSong as any} />);

    expect(screen.getByText('Test Song')).toBeInTheDocument();
    expect(screen.getByText('Test Artist')).toBeInTheDocument();
  });

  it('calls setCurrentSong when clicked', () => {
    const setCurrentSong = vi.fn();
    (usePlayerStore as any).mockReturnValue({
      setCurrentSong,
      togglePlay: vi.fn(),
      currentSong: null,
      isPlaying: false,
    });

    render(<SongCard song={mockSong as any} />);
    
    fireEvent.click(screen.getByText('Test Song'));
    
    expect(setCurrentSong).toHaveBeenCalledWith(mockSong);
  });
});
