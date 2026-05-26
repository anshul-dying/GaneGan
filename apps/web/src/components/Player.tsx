'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2, Volume1, VolumeX, Maximize2, ListMusic, Heart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useTerms } from '@/hooks/useTerms';
import { isLikeableSaavnSong } from '@/lib/songGuards';
import { cn, isValidImageUrl } from '@/lib/utils';
import { useAudioAnalysis } from '@/hooks/useAudioAnalysis';
import { useColorPalette } from '@/hooks/useColorPalette';
import { CinematicPlayer } from './player/CinematicPlayer';
import { AmbientBackground } from './player/AmbientBackground';
import { MiniVisualizer } from './player/MiniVisualizer';
import { api } from '@/lib/api';

const Player = () => {
  const { 
    currentSong, isPlaying, togglePlay, volume, next, previous, 
    setVolume, setIsPlaying, shuffle, toggleShuffle, repeat, 
    cycleRepeat, toggleQueue, showQueue, isMuted, toggleMute, setQueue, toggleBrainrotMode,
    clearQueue, removeFromQueue, queue, currentIndex, setAudioElement,
    currentLyrics, lyricsLoading, lyricsError, activeLyricIndex, fetchLyrics, setActiveLyricIndex,
    setCurrentSong
  } = usePlayerStore();
  const { toggleLike, isLiked, fetchLikedSongs } = useLibraryStore();
  const { t, isBrainrotMode } = useTerms();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastLoadedSongIdRef = useRef<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sharedSongId = searchParams.get('song');
  const isOnVisualizerPage = pathname === '/visualizer';

  // Listen to shared song query parameter
  useEffect(() => {
    if (!sharedSongId) return;

    const loadAndPlaySharedSong = async () => {
      try {
        const songDetails = await api.getSongDetails(sharedSongId);
        if (songDetails) {
          setCurrentSong(songDetails);
          setIsPlaying(true);
        }
      } catch (err) {
        console.error("Failed to load shared song:", err);
      } finally {
        // Strip the song query parameter from URL so it doesn't re-trigger
        const params = new URLSearchParams(window.location.search);
        params.delete('song');
        const newSearch = params.toString();
        const newUrl = `${pathname}${newSearch ? `?${newSearch}` : ''}`;
        router.replace(newUrl);
      }
    };

    void loadAndPlaySharedSong();
  }, [sharedSongId, setCurrentSong, setIsPlaying, pathname, router]);

  useEffect(() => {
    if (audioRef.current) {
      setAudioElement(audioRef.current);
    }
  }, [audioRef, setAudioElement, currentSong]);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDraggingProgress, setIsDraggingProgress] = useState(false);
  const [isDraggingVolume, setIsDraggingVolume] = useState(false);
  
  // Mobile YT Music style UI/UX states
  const [isMaximized, setIsMaximized] = useState(false);
  const [startFlipped, setStartFlipped] = useState(false);

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDraggingProgress(false);
      setIsDraggingVolume(false);
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, []);

  const getVolumeIcon = () => {
    if (isMuted || volume === 0) {
      return <VolumeX size={20} className="text-zinc-400 hover:text-white cursor-pointer flex-shrink-0" />;
    }
    if (volume < 0.5) {
      return <Volume1 size={20} className="text-zinc-400 hover:text-white cursor-pointer flex-shrink-0" />;
    }
    return <Volume2 size={20} className="text-zinc-400 hover:text-white cursor-pointer flex-shrink-0" />;
  };

  const isAutoplayBlocked = (err: unknown) => err instanceof Error && err.name === 'NotAllowedError';

  // Smooth linear faders
  const handleTogglePlay = useCallback(async () => {
    if (!audioRef.current) {
      togglePlay();
      return;
    }

    if (isPlaying) {
      // Fade out
      const startVolume = audioRef.current.volume;
      const steps = 10;
      const durationTime = 200; // ms
      const intervalTime = durationTime / steps;
      
      for (let i = 0; i <= steps; i++) {
        if (!audioRef.current) break;
        audioRef.current.volume = startVolume * (1 - i / steps);
        await new Promise(r => setTimeout(r, intervalTime));
      }
      togglePlay();
    } else {
      audioRef.current.volume = 0;
      togglePlay();
    }
  }, [isPlaying, togglePlay]);

  const handleNext = useCallback(async () => {
    if (audioRef.current && isPlaying) {
      // Fade out current song first
      const startVolume = audioRef.current.volume;
      const steps = 10;
      const durationTime = 200; // ms
      const intervalTime = durationTime / steps;
      
      for (let i = 0; i <= steps; i++) {
        if (!audioRef.current) break;
        audioRef.current.volume = startVolume * (1 - i / steps);
        await new Promise(r => setTimeout(r, intervalTime));
      }
    }
    next();
  }, [isPlaying, next]);

  const handlePrevious = useCallback(async () => {
    if (audioRef.current && isPlaying) {
      // Fade out current song first
      const startVolume = audioRef.current.volume;
      const steps = 10;
      const durationTime = 200; // ms
      const intervalTime = durationTime / steps;
      
      for (let i = 0; i <= steps; i++) {
        if (!audioRef.current) break;
        audioRef.current.volume = startVolume * (1 - i / steps);
        await new Promise(r => setTimeout(r, intervalTime));
      }
    }
    previous();
  }, [isPlaying, previous]);

  useEffect(() => {
    void fetchLikedSongs();
  }, [fetchLikedSongs]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.hasAttribute('contenteditable'))
      ) {
        return;
      }

      switch (e.key) {
        case ' ': // Space: play / pause
          e.preventDefault();
          void handleTogglePlay();
          break;
        case 'ArrowLeft': // Seek backward 10s
          if (audioRef.current) {
            e.preventDefault();
            audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
            setProgress(audioRef.current.currentTime);
          }
          break;
        case 'ArrowRight': // Seek forward 10s
          if (audioRef.current) {
            e.preventDefault();
            audioRef.current.currentTime = Math.min(duration, audioRef.current.currentTime + 10);
            setProgress(audioRef.current.currentTime);
          }
          break;
        case 'ArrowUp': // Volume up 10%
          e.preventDefault();
          setVolume(Math.min(1, volume + 0.1));
          break;
        case 'ArrowDown': // Volume down 10%
          e.preventDefault();
          setVolume(Math.max(0, volume - 0.1));
          break;
        case 'm':
        case 'M': // Toggle mute
          e.preventDefault();
          toggleMute();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleTogglePlay, volume, toggleMute, setVolume, duration]);

  useEffect(() => {
    let active = true;
    const playAudio = async () => {
      if (!audioRef.current) return;
      
      try {
        if (isPlaying) {
          audioRef.current.volume = 0;
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            await playPromise;
          }
          
          // Fade in
          const steps = 10;
          const durationTime = 200; // ms
          const intervalTime = durationTime / steps;
          for (let i = 0; i <= steps; i++) {
            if (!active || !audioRef.current) break;
            audioRef.current.volume = volume * (i / steps);
            await new Promise(r => setTimeout(r, intervalTime));
          }
          if (active && audioRef.current) {
            audioRef.current.volume = volume;
          }
        } else {
          audioRef.current.pause();
          audioRef.current.volume = volume;
        }
      } catch (err) {
        if (isAutoplayBlocked(err)) {
          setIsPlaying(false);
          return;
        }
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error("Playback failed", err);
        }
      }
    };

    playAudio();
    return () => {
      active = false;
    };
  }, [isPlaying, setIsPlaying, volume]);

  useEffect(() => {
    let active = true;
    if (audioRef.current && currentSong) {
      if (lastLoadedSongIdRef.current !== currentSong.id) {
        lastLoadedSongIdRef.current = currentSong.id;
        audioRef.current.load();
        
        if (isPlaying) {
          audioRef.current.volume = 0;
          audioRef.current.play().then(async () => {
            // Fade in
            const steps = 10;
            const durationTime = 200; // ms
            const intervalTime = durationTime / steps;
            for (let i = 0; i <= steps; i++) {
              if (!active || !audioRef.current) break;
              audioRef.current.volume = volume * (i / steps);
              await new Promise(r => setTimeout(r, intervalTime));
            }
            if (active && audioRef.current) {
              audioRef.current.volume = volume;
            }
          }).catch((err) => {
            if (isAutoplayBlocked(err)) {
              setIsPlaying(false);
              return;
            }
            if (err instanceof Error && err.name !== 'AbortError') console.error("Play failed after load", err);
          });
        }
      }
    }
    return () => {
      active = false;
    };
  }, [currentSong, isPlaying, setIsPlaying, volume]);

  useEffect(() => {
    if (currentSong) {
      void fetchLyrics(currentSong);
    }
  }, [currentSong, fetchLyrics]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const onTimeUpdate = () => {
    if (audioRef.current) {
      const time = audioRef.current.currentTime;
      setProgress(time);

      if (currentLyrics?.isSynced && currentLyrics.lines.length > 0) {
        let activeIndex = -1;
        const lines = currentLyrics.lines;

        for (let i = 0; i < lines.length; i++) {
          if (time >= lines[i].time) {
            activeIndex = i;
          } else {
            break;
          }
        }
        
        if (activeIndex !== activeLyricIndex) {
          setActiveLyricIndex(activeIndex);
        }
      }
    }
  };

  const onLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    if (repeat === 'one') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch((err) => {
          if (!isAutoplayBlocked(err)) {
            console.error("Replay failed", err);
          }
        });
      }
    } else {
      next();
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getImageUrl = (song: any) => {
    if (!song.image) return '';
    const lastImg = song.image[song.image.length - 1];
    const url = lastImg.link || lastImg.url || '';
    if (!isValidImageUrl(url) || url.includes('jiosaavn.com/_i/')) return '';
    return url;
  };

  const getAudioUrl = (song: any) => {
    if (!song.downloadUrl) return '';
    const lastAudio = song.downloadUrl[song.downloadUrl.length - 1];
    return lastAudio.url || lastAudio.link || '';
  };

  const imageUrl = currentSong ? getImageUrl(currentSong) : '';
  const palette = useColorPalette(imageUrl);
  useAudioAnalysis(audioRef, isPlaying);

  if (!currentSong) return null;

  const canLike = isLikeableSaavnSong(currentSong);
  const audioUrl = getAudioUrl(currentSong);
  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <>
      {/* Global audio-reactive immersive ambient background wash & rising particles */}
      {!isOnVisualizerPage && (
        <AmbientBackground palette={palette} audioRef={audioRef} isMaximized={isMaximized} />
      )}

      {/* Audio element — always rendered to keep playback alive */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          crossOrigin="anonymous"
          onTimeUpdate={onTimeUpdate}
          onLoadedMetadata={onLoadedMetadata}
          onEnded={handleEnded}
          onError={(e) => {
            console.error("Audio error:", e);
            next();
          }}
        />
      )}

      {/* Mini-Player Layout wrapper — hidden on /visualizer */}
      {!isOnVisualizerPage && (
      <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+12px)] md:bottom-6 left-3 md:left-[280px] right-3 md:right-6 z-40">
        {/* Compact Mini Player Bar (Tappable on mobile to expand) */}
        <div 
          onClick={() => {
            setStartFlipped(false);
            setIsMaximized(true);
          }}
          className="h-16 lg:h-24 bg-zinc-900/85 border border-zinc-800/60 backdrop-blur-xl rounded-2xl px-4 md:px-6 flex items-center justify-between text-white select-none shadow-2xl relative cursor-pointer lg:cursor-default transition-all duration-500 hover:border-zinc-700/50"
          style={{
            boxShadow: isPlaying
              ? `0 10px 35px -10px hsla(${palette.primaryRaw[0]}, ${palette.primaryRaw[1]}%, ${palette.primaryRaw[2]}%, 0.35), 0 1px 1px rgba(255, 255, 255, 0.05) inset`
              : '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4)',
          }}
        >
          {/* Visual Accent Trace: Glowing playback progress line at the top edge */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-zinc-800/50 rounded-t-2xl overflow-hidden">
            <div 
              className="h-full transition-all duration-150"
              style={{ 
                width: `${progressPercent}%`,
                backgroundImage: `linear-gradient(to right, ${palette.primary}, ${palette.secondary})`,
                boxShadow: `0 0 8px ${palette.primary}`
              }}
            />
          </div>

          {/* Current Song Info */}
          <div className="flex items-center flex-1 lg:flex-initial lg:w-1/3 min-w-0 mr-4">
            <div className="w-12 h-12 md:w-14 md:h-14 bg-zinc-800 rounded-md mr-3 md:mr-4 overflow-hidden flex-shrink-0 relative shadow-md">
              {imageUrl ? (
                <>
                  <Image
                    src={imageUrl}
                    alt={currentSong.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                  {isPlaying && (
                    <MiniVisualizer 
                      audioRef={audioRef} 
                      palette={palette} 
                      isPlaying={isPlaying} 
                    />
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-800 text-zinc-500">
                  <ListMusic size={20} />
                </div>
              )}
            </div>
            <div className="flex flex-col min-w-0 mr-3 md:mr-4">
              <span className="text-xs md:text-sm font-semibold hover:underline cursor-pointer truncate text-zinc-100" title={currentSong.name}>
                {currentSong.name}
              </span>
              <div className="text-[10px] md:text-xs text-zinc-400 truncate">
                {currentSong.artists?.primary?.length > 0 ? (
                  currentSong.artists.primary.map((artist, i) => (
                    <span key={artist.id}>
                      <Link 
                        href={`/artist/${artist.id}`}
                        prefetch={false}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:underline hover:text-white transition"
                      >
                        {artist.name}
                      </Link>
                      {i < currentSong.artists.primary.length - 1 ? ', ' : ''}
                    </span>
                  ))
                ) : (
                  <span className="hover:underline cursor-pointer">
                    {currentSong.primaryArtists}
                  </span>
                )}
              </div>
            </div>
            {canLike && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLike(currentSong.id);
                }}
                aria-label={isBrainrotMode ? "Rizz up this track (+1000 Aura)" : "Like this track"}
                title={isLiked(currentSong.id) ? t('playerLikeActive') : t('playerLikeInactive')}
                className="focus:outline-none flex-shrink-0 hidden lg:block"
              >
                <Heart
                  size={18}
                  className={cn(
                    "cursor-pointer transition",
                    isLiked(currentSong.id) ? "text-rose-500 fill-rose-500 hover:scale-110" : "text-zinc-400 hover:text-white"
                  )}
                />
              </button>
            )}
          </div>

          {/* Playback Controls (Desktop Only) */}
          <div 
            onClick={(e) => e.stopPropagation()}
            className="hidden lg:flex flex-col items-center max-w-[40%] w-full space-y-1"
          >
            <div className="flex items-center space-x-6">
              <button
                onClick={toggleShuffle}
                title={isBrainrotMode ? "Ohio Mode (Shuffle)" : "Shuffle"}
                className="focus:outline-none flex items-center justify-center"
              >
                <Shuffle 
                  size={20} 
                  className={cn(
                    "cursor-pointer transition",
                    shuffle ? "text-emerald-400" : "text-zinc-400 hover:text-white"
                  )}
                />
              </button>
              <button
                onClick={handlePrevious}
                title="Previous"
                className="text-zinc-400 hover:text-white cursor-pointer transition focus:outline-none"
              >
                <SkipBack size={24} />
              </button>
              <button 
                onClick={handleTogglePlay}
                className="bg-white rounded-full p-2 hover:scale-105 transition active:scale-95 cursor-pointer focus:outline-none"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause size={24} fill="black" className="text-black" />
                ) : (
                  <Play size={24} fill="black" className="text-black ml-1" />
                )}
              </button>
              <button
                onClick={handleNext}
                title="Next"
                className="text-zinc-400 hover:text-white cursor-pointer transition focus:outline-none"
              >
                <SkipForward size={24} />
              </button>
              <button
                onClick={cycleRepeat}
                title={isBrainrotMode ? "Mew Mode (Repeat)" : "Repeat"}
                className="focus:outline-none flex items-center justify-center relative"
              >
                <Repeat 
                  size={20} 
                  className={cn(
                    "cursor-pointer transition",
                    repeat !== 'off' ? "text-emerald-400" : "text-zinc-400 hover:text-white"
                  )}
                />
                {repeat === 'one' && (
                  <span className="absolute text-[10px] font-bold text-emerald-400 pointer-events-none translate-y-3">1</span>
                )}
              </button>
            </div>
            
            <div className="flex items-center space-x-2 w-full group">
              <span className="text-[10px] text-zinc-400 min-w-[35px] text-right">{formatTime(progress)}</span>
              <div className="relative flex-1 h-1 flex items-center">
                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  value={progress}
                  onChange={handleProgressChange}
                  onMouseDown={() => setIsDraggingProgress(true)}
                  onMouseUp={() => setIsDraggingProgress(false)}
                  onTouchStart={() => setIsDraggingProgress(true)}
                  onTouchEnd={() => setIsDraggingProgress(false)}
                  className={cn(
                    "absolute w-full h-1 bg-zinc-600 rounded-full appearance-none cursor-pointer accent-white hover:accent-emerald-400 z-10 transition-opacity duration-150",
                    isDraggingProgress ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  )}
                />
                <div 
                  className="absolute left-0 top-0 h-full rounded-full pointer-events-none animate-pulse-slow"
                  style={{ 
                    width: `${progressPercent}%`,
                    backgroundImage: `linear-gradient(to right, ${palette.primary}, ${palette.secondary})`
                  }} 
                />
                <div className="w-full h-full bg-zinc-600 rounded-full" />
              </div>
              <span className="text-[10px] text-zinc-400 min-w-[35px]">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Volume & Other Controls (Desktop) OR Simple Playback Controls (Mobile) */}
          <div 
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-end flex-shrink-0 space-x-3 md:space-x-4"
          >
            {/* Mobile Controls (< lg) */}
            <div className="flex lg:hidden items-center space-x-3.5">
              {canLike && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(currentSong.id);
                  }}
                  aria-label={isBrainrotMode ? "Rizz up this track (+1000 Aura)" : "Like this track"}
                  title={isLiked(currentSong.id) ? t('playerLikeActive') : t('playerLikeInactive')}
                  className="focus:outline-none p-1 text-zinc-400 hover:text-white transition"
                >
                  <Heart
                    size={20}
                    className={cn(
                      "cursor-pointer transition",
                      isLiked(currentSong.id) ? "text-rose-500 fill-rose-500 hover:scale-110" : "text-zinc-400 hover:text-white"
                    )}
                  />
                </button>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setStartFlipped(true);
                  setIsMaximized(true);
                }}
                title="View Synced Lyrics"
                className="focus:outline-none p-1 text-zinc-400 hover:text-white transition active:scale-95 duration-150 flex items-center justify-center cursor-pointer"
              >
                <span className="text-lg leading-none">🎤</span>
              </button>
              <button
                onClick={handleTogglePlay}
                className="bg-white rounded-full p-2.5 hover:scale-105 active:scale-95 transition cursor-pointer text-black flex items-center justify-center shadow-md focus:outline-none"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause size={16} fill="black" className="text-black" />
                ) : (
                  <Play size={16} fill="black" className="text-black ml-0.5" />
                )}
              </button>
              <button
                onClick={handleNext}
                title="Next"
                className="p-1 text-zinc-400 hover:text-white transition focus:outline-none"
              >
                <SkipForward size={20} />
              </button>
            </div>

            {/* Desktop Controls (>= lg) */}
            <div className="hidden lg:flex items-center space-x-3">
              <button
                onClick={toggleQueue}
                title={isBrainrotMode ? "Rizzler's Lineup (Queue)" : "Queue"}
                className="focus:outline-none flex items-center justify-center"
              >
                <ListMusic 
                  size={20} 
                  className={cn(
                    "cursor-pointer transition",
                    showQueue ? "text-emerald-400" : "text-zinc-400 hover:text-white"
                  )} 
                />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setStartFlipped(true);
                  setIsMaximized(true);
                }}
                title="View Synced Lyrics"
                className="focus:outline-none flex items-center justify-center p-1 text-zinc-400 hover:text-white transition active:scale-95 duration-150 cursor-pointer"
              >
                <span className="text-lg leading-none">🎤</span>
              </button>
              <div className="flex items-center space-x-2 w-32 group" title={isBrainrotMode ? "Aura Level (Volume)" : "Volume"}>
                <button
                  onClick={toggleMute}
                  title={isMuted ? "Unmute" : "Mute"}
                  className="focus:outline-none flex items-center justify-center cursor-pointer text-zinc-400 hover:text-white transition"
                >
                  {getVolumeIcon()}
                </button>
                <div className="relative flex-1 h-1 flex items-center">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    onMouseDown={() => setIsDraggingVolume(true)}
                    onMouseUp={() => setIsDraggingVolume(false)}
                    onTouchStart={() => setIsDraggingVolume(true)}
                    onTouchEnd={() => setIsDraggingVolume(false)}
                    className={cn(
                      "absolute w-full h-1 bg-zinc-600 rounded-full appearance-none cursor-pointer accent-white hover:accent-emerald-400 z-10 transition-opacity duration-150",
                      isDraggingVolume ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    )}
                  />
                  <div 
                    className="absolute left-0 top-0 h-full rounded-full pointer-events-none"
                    style={{ 
                      width: `${volume * 100}%`,
                      backgroundImage: `linear-gradient(to right, ${palette.primary}, ${palette.secondary})`
                    }} 
                  />
                  <div className="w-full h-full bg-zinc-600 rounded-full" />
                </div>
              </div>
              <Maximize2 
                size={18} 
                className="text-zinc-400 hover:text-white cursor-pointer" 
                onClick={() => setIsMaximized(true)}
              />
            </div>
          </div>
        </div>
      </div>
      )}

      {isMaximized && (
        <CinematicPlayer
          currentSong={currentSong}
          imageUrl={imageUrl}
          isPlaying={isPlaying}
          progress={progress}
          duration={duration}
          repeat={repeat}
          shuffle={shuffle}
          volume={volume}
          isLiked={isLiked}
          canLike={canLike}
          queue={queue}
          currentIndex={currentIndex}
          isBrainrotMode={isBrainrotMode}
          palette={palette}
          audioRef={audioRef}
          currentLyrics={currentLyrics}
          lyricsLoading={lyricsLoading}
          lyricsError={lyricsError}
          activeLyricIndex={activeLyricIndex}
          onClose={() => {
            setIsMaximized(false);
            setStartFlipped(false);
          }}
          onTogglePlay={handleTogglePlay}
          onNext={handleNext}
          onPrevious={handlePrevious}
          onSeek={(time) => {
            if (audioRef.current) {
              audioRef.current.currentTime = time;
              setProgress(time);
            }
          }}
          onCycleRepeat={cycleRepeat}
          onToggleShuffle={toggleShuffle}
          onToggleLike={toggleLike}
          onSetVolume={setVolume}
          onClearQueue={clearQueue}
          onRemoveFromQueue={removeFromQueue}
          onSetQueue={setQueue}
          onToggleBrainrotMode={toggleBrainrotMode}
          initialFlipped={startFlipped}
        />
      )}
    </>
  );
};

export default Player;
