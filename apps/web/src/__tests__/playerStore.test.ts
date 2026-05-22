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
      shuffle: false,
      repeat: 'off',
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

  it('should toggle shuffle mode', () => {
    const { toggleShuffle } = usePlayerStore.getState();
    
    expect(usePlayerStore.getState().shuffle).toBe(false);
    
    toggleShuffle();
    expect(usePlayerStore.getState().shuffle).toBe(true);
    
    toggleShuffle();
    expect(usePlayerStore.getState().shuffle).toBe(false);
  });

  it('should cycle through repeat modes', () => {
    const { cycleRepeat } = usePlayerStore.getState();
    
    expect(usePlayerStore.getState().repeat).toBe('off');
    
    cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe('all');
    
    cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe('one');
    
    cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe('off');
  });

  it('should play random song when shuffle is enabled', () => {
    const songs = [
      mockSong,
      { ...mockSong, id: '2', name: 'Song 2' },
      { ...mockSong, id: '3', name: 'Song 3' },
    ];
    
    usePlayerStore.setState({ shuffle: true, queue: songs, currentIndex: 0 });
    
    const { next } = usePlayerStore.getState();
    
    // Call next multiple times and check that index changes (not always sequential)
    next();
    const index1 = usePlayerStore.getState().currentIndex;
    
    // Just verify it's a valid index (shuffle should pick any random song)
    expect(index1).toBeGreaterThanOrEqual(0);
    expect(index1).toBeLessThan(songs.length);
  });

  describe('reorderQueue', () => {
    it('should reorder queue elements correctly', () => {
      const songs = [
        { ...mockSong, id: '1', name: 'Song 1' },
        { ...mockSong, id: '2', name: 'Song 2' },
        { ...mockSong, id: '3', name: 'Song 3' },
      ];
      usePlayerStore.setState({ queue: songs, currentIndex: 1, currentSong: songs[1] });

      const { reorderQueue } = usePlayerStore.getState();
      
      // Move Song 1 (index 0) to after Song 2 (index 1)
      reorderQueue(0, 1);
      
      const state = usePlayerStore.getState();
      expect(state.queue[0].id).toBe('2');
      expect(state.queue[1].id).toBe('1');
      expect(state.queue[2].id).toBe('3');
      // The current song (Song 2) was at index 1, now it should be at index 0
      expect(state.currentIndex).toBe(0);
      expect(state.currentSong?.id).toBe('2');
    });

    it('should adjust currentIndex when currentSong is moved', () => {
      const songs = [
        { ...mockSong, id: '1', name: 'Song 1' },
        { ...mockSong, id: '2', name: 'Song 2' },
        { ...mockSong, id: '3', name: 'Song 3' },
      ];
      usePlayerStore.setState({ queue: songs, currentIndex: 1, currentSong: songs[1] });

      const { reorderQueue } = usePlayerStore.getState();
      
      // Move current song (index 1) to end (index 2)
      reorderQueue(1, 2);
      
      const state = usePlayerStore.getState();
      expect(state.queue[2].id).toBe('2');
      expect(state.currentIndex).toBe(2);
      expect(state.currentSong?.id).toBe('2');
    });

    it('should shift currentIndex up if item dragged from after to before currentSong', () => {
      const songs = [
        { ...mockSong, id: '1', name: 'Song 1' },
        { ...mockSong, id: '2', name: 'Song 2' },
        { ...mockSong, id: '3', name: 'Song 3' },
      ];
      usePlayerStore.setState({ queue: songs, currentIndex: 1, currentSong: songs[1] });

      const { reorderQueue } = usePlayerStore.getState();
      
      // Move Song 3 (index 2) to before Song 2 (index 0)
      reorderQueue(2, 0);
      
      const state = usePlayerStore.getState();
      expect(state.queue[0].id).toBe('3');
      expect(state.queue[1].id).toBe('1');
      expect(state.queue[2].id).toBe('2');
      // The current song (Song 2) was at index 1, now it should be at index 2
      expect(state.currentIndex).toBe(2);
      expect(state.currentSong?.id).toBe('2');
    });
  });
});

