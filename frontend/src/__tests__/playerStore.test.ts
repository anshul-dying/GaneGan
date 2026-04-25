import { describe, it, expect, beforeEach } from 'vitest';
import { usePlayerStore } from '../store/usePlayerStore';

const mockSong = {
  id: '1',
  name: 'Test Song',
  type: 'song',
  album: { id: 'a1', name: 'Test Album', url: '' },
  year: '2024',
  releaseDate: '2024-01-01',
  duration: '180',
  label: 'Test Label',
  primaryArtists: 'Test Artist',
  artists: { primary: [] },
  image: [{ quality: '500x500', url: 'test.jpg' }],
  downloadUrl: [{ quality: '320kbps', url: 'test.mp3' }],
  url: 'test-url',
};

describe('usePlayerStore', () => {
  beforeEach(() => {
    // Reset store state
    usePlayerStore.setState({
      currentSong: null,
      isPlaying: false,
      queue: [],
      currentIndex: -1,
    });
  });

  it('should set current song and start playing', () => {
    const { setCurrentSong } = usePlayerStore.getState();
    
    setCurrentSong(mockSong);
    
    const state = usePlayerStore.getState();
    expect(state.currentSong).toEqual(mockSong);
    expect(state.isPlaying).toBe(true);
  });

  it('should toggle play state', () => {
    const { togglePlay } = usePlayerStore.getState();
    
    togglePlay();
    expect(usePlayerStore.getState().isPlaying).toBe(true);
    
    togglePlay();
    expect(usePlayerStore.getState().isPlaying).toBe(false);
  });

  it('should handle queue and navigation', () => {
    const songs = [mockSong, { ...mockSong, id: '2', name: 'Song 2' }];
    const { setQueue, next, previous } = usePlayerStore.getState();
    
    setQueue(songs, 0);
    expect(usePlayerStore.getState().currentSong?.id).toBe('1');
    expect(usePlayerStore.getState().currentIndex).toBe(0);
    
    next();
    expect(usePlayerStore.getState().currentSong?.id).toBe('2');
    expect(usePlayerStore.getState().currentIndex).toBe(1);
    
    previous();
    expect(usePlayerStore.getState().currentSong?.id).toBe('1');
    expect(usePlayerStore.getState().currentIndex).toBe(0);
  });
});
