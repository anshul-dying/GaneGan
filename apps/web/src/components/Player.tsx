'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2, Volume1, VolumeX, Maximize2, ListMusic, Heart, ChevronDown, X, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useTerms } from '@/hooks/useTerms';
import { isLikeableSaavnSong } from '@/lib/songGuards';
import { cn, isValidImageUrl } from '@/lib/utils';

const Player = () => {
  const { 
    currentSong, isPlaying, togglePlay, volume, next, previous, 
    setVolume, setIsPlaying, shuffle, toggleShuffle, repeat, 
    cycleRepeat, toggleQueue, showQueue, isMuted, toggleMute, setQueue, toggleBrainrotMode,
    clearQueue, removeFromQueue, queue, currentIndex
  } = usePlayerStore();
  const { toggleLike, isLiked, fetchLikedSongs } = useLibraryStore();
  const { t, isBrainrotMode } = useTerms();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastLoadedSongIdRef = useRef<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDraggingProgress, setIsDraggingProgress] = useState(false);
  const [isDraggingVolume, setIsDraggingVolume] = useState(false);
  
  // Mobile YT Music style UI/UX states
  const [isMaximized, setIsMaximized] = useState(false);
  const [showMobileQueue, setShowMobileQueue] = useState(false);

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
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const onTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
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

  if (!currentSong) return null;

  const canLike = isLikeableSaavnSong(currentSong);
  const imageUrl = getImageUrl(currentSong);
  const audioUrl = getAudioUrl(currentSong);
  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <>
      {/* Compact Mini Player Bar (Tappable on mobile to expand) */}
      <div 
        onClick={() => setIsMaximized(true)}
        className="h-24 bg-zinc-900/85 border border-zinc-800/60 backdrop-blur-xl rounded-2xl px-4 md:px-6 flex items-center justify-between text-white select-none shadow-2xl relative cursor-pointer lg:cursor-default"
      >
        {audioUrl && (
          <audio
            ref={audioRef}
            src={audioUrl}
            onTimeUpdate={onTimeUpdate}
            onLoadedMetadata={onLoadedMetadata}
            onEnded={handleEnded}
            onError={(e) => {
              console.error("Audio error:", e);
              next();
            }}
          />
        )}

        {/* Visual Accent Trace: Glowing playback progress line at the top edge */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-zinc-800/50 rounded-t-2xl overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 shadow-[0_0_8px_rgba(34,197,94,0.6)] transition-all duration-150"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Current Song Info */}
        <div className="flex items-center flex-1 lg:flex-initial lg:w-1/3 min-w-0 mr-4">
          <div className="w-12 h-12 md:w-14 md:h-14 bg-zinc-800 rounded-md mr-3 md:mr-4 overflow-hidden flex-shrink-0 relative shadow-md">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={currentSong.name}
                fill
                sizes="56px"
                className="object-cover"
              />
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
                className={cn(
                  "absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full pointer-events-none",
                  isDraggingProgress ? "from-emerald-400 to-cyan-400" : "group-hover:from-emerald-400 group-hover:to-cyan-400"
                )} 
                style={{ width: `${progressPercent}%` }} 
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
                onClick={() => toggleLike(currentSong.id)}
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
                  className={cn(
                    "absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full pointer-events-none",
                    isDraggingVolume ? "from-emerald-400 to-cyan-400" : "group-hover:from-emerald-400 group-hover:to-cyan-400"
                  )} 
                  style={{ width: `${volume * 100}%` }} 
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

      {/* Maximized Mobile/PC Player Overlay (YT Music Style) */}
      <div
        className={cn(
          "fixed inset-0 bg-zinc-950/98 z-[55] flex flex-col p-6 overflow-hidden select-none transition-transform duration-300 ease-out text-white",
          isMaximized ? "translate-y-0" : "translate-y-full pointer-events-none"
        )}
      >
        <div className="max-w-xl md:max-w-2xl lg:max-w-6xl xl:max-w-7xl w-full mx-auto flex flex-col flex-grow min-h-0">
          {/* Full-Screen Header */}
          <div className="flex items-center justify-between pb-4 border-b border-zinc-900/30">
            <button 
              onClick={() => setIsMaximized(false)}
              className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronDown size={28} />
            </button>
            
            <div className="flex flex-col items-center flex-1 min-w-0 mx-4">
              <span className="text-[10px] tracking-wider uppercase text-zinc-500 font-extrabold">
                {isBrainrotMode ? "⚡ CURRENT HEAT 🗿" : "NOW PLAYING"}
              </span>
              <span className="text-xs text-zinc-400 font-semibold truncate w-full text-center mt-0.5">
                {currentSong.album?.name || "Single"}
              </span>
            </div>

            <button
              onClick={toggleBrainrotMode}
              className={cn(
                "px-3 py-1 rounded-full text-[10px] font-extrabold border transition shadow-md",
                isBrainrotMode 
                  ? "border-emerald-500/50 text-emerald-400 bg-emerald-500/10 shadow-emerald-500/10 animate-pulse" 
                  : "border-zinc-800 text-zinc-400 hover:text-white"
              )}
            >
              {isBrainrotMode ? "🧠 OHIO" : "✨ CLASSIC"}
            </button>
          </div>

          {/* Main Grid: Split Layout on Widescreen, Centered Portrait Layout on Mobile */}
          <div className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 min-h-0 mt-4 items-stretch">
            
            {/* Left Panel: Cover Art & Core Controls (cols 1-7) */}
            <div className="lg:col-span-7 flex flex-col justify-between min-h-0">
              
              {/* Hero Artwork Section */}
              <div className="flex-1 flex flex-col justify-center items-center py-6 min-h-0">
                <div className="relative w-60 h-60 xs:w-68 xs:h-68 sm:w-76 sm:h-76 md:w-84 md:h-84 lg:w-[380px] lg:h-[380px] xl:w-[440px] xl:h-[440px] bg-zinc-900 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.85)] border border-zinc-800/40 transition-all duration-300">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={currentSong.name}
                      fill
                      sizes="(max-width: 640px) 320px, (max-width: 1024px) 400px, 500px"
                      className="object-cover"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-600 bg-zinc-900">
                      <ListMusic size={64} />
                    </div>
                  )}
                </div>
              </div>

              {/* Metadata Details Row (Title, Artist, Like) */}
              <div className="flex items-center justify-between w-full px-2 mb-4">
                <div className="flex flex-col min-w-0 mr-4">
                  <h2 className="text-xl xs:text-2xl font-black text-white truncate" title={currentSong.name}>
                    {currentSong.name}
                  </h2>
                  <div className="text-sm text-zinc-400 truncate mt-1.5 font-medium">
                    {currentSong.artists?.primary?.length > 0 ? (
                      currentSong.artists.primary.map((artist, i) => (
                        <span key={artist.id}>
                          <Link 
                            href={`/artist/${artist.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsMaximized(false);
                            }}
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
                    onClick={() => toggleLike(currentSong.id)}
                    className="focus:outline-none p-2 text-zinc-400 hover:text-white transition-colors"
                  >
                    <Heart
                      size={26}
                      className={cn(
                        "cursor-pointer transition",
                        isLiked(currentSong.id) ? "text-rose-500 fill-rose-500 scale-110 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]" : "text-zinc-400 hover:text-white"
                      )}
                    />
                  </button>
                )}
              </div>

              {/* Timeline Range Seeker */}
              <div className="w-full px-2 mb-4 space-y-2">
                <div className="relative flex items-center h-2 group">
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
                    className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-white hover:accent-emerald-400 transition-colors"
                  />
                  <div 
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-1.5 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full pointer-events-none"
                    style={{ width: `${progressPercent}%` }} 
                  />
                </div>
                <div className="flex justify-between text-xs text-zinc-400 font-bold px-0.5">
                  <span>{formatTime(progress)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Playback Controls Row */}
              <div className="flex items-center justify-between w-full px-4 mb-4">
                <button
                  onClick={toggleShuffle}
                  className="focus:outline-none p-2"
                  title="Shuffle"
                >
                  <Shuffle 
                    size={22} 
                    className={cn(
                      "cursor-pointer transition",
                      shuffle ? "text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.4)]" : "text-zinc-400 hover:text-white"
                    )}
                  />
                </button>

                <button
                  onClick={handlePrevious}
                  className="focus:outline-none p-2 text-zinc-200 hover:text-white active:scale-90 transition"
                  title="Previous"
                >
                  <SkipBack size={32} />
                </button>

                <button 
                  onClick={handleTogglePlay}
                  className="w-16 h-16 bg-white text-black rounded-full flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition cursor-pointer focus:outline-none"
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause size={28} fill="black" className="text-black" />
                  ) : (
                    <Play size={28} fill="black" className="text-black ml-1" />
                  )}
                </button>

                <button
                  onClick={handleNext}
                  className="focus:outline-none p-2 text-zinc-200 hover:text-white active:scale-90 transition"
                  title="Next"
                >
                  <SkipForward size={32} />
                </button>

                <button
                  onClick={cycleRepeat}
                  className="focus:outline-none p-2 relative flex items-center justify-center"
                  title="Repeat"
                >
                  <Repeat 
                    size={22} 
                    className={cn(
                      "cursor-pointer transition",
                      repeat !== 'off' ? "text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.4)]" : "text-zinc-400 hover:text-white"
                    )}
                  />
                  {repeat === 'one' && (
                    <span className="absolute text-[9px] font-black text-emerald-400 pointer-events-none translate-y-3.5">1</span>
                  )}
                </button>
              </div>

              {/* Mobile/Tablet Up Next Pill Trigger (Hidden on Desktop) */}
              <div className="lg:hidden mt-auto border-t border-zinc-900/60 pt-4 flex flex-col items-center">
                <button
                  onClick={() => setShowMobileQueue(true)}
                  className="flex items-center gap-2.5 px-6 py-2.5 bg-zinc-900/60 border border-zinc-800/40 hover:bg-zinc-800/80 active:scale-95 rounded-full transition text-xs font-semibold text-zinc-300"
                >
                  <ListMusic size={16} className="text-emerald-400" />
                  <span>{isBrainrotMode ? "Rizzler's Lineup (Queue)" : "Up Next"}</span>
                </button>
              </div>
            </div>

            {/* Right Panel: Dedicated Desktop Queue Column (cols 8-12, Hidden on Mobile/Tablet) */}
            <div className="hidden lg:flex lg:col-span-5 flex-col min-h-0 bg-zinc-900/20 border border-zinc-800/30 rounded-3xl p-6 backdrop-blur-md shadow-inner">
              
              {/* Desktop Queue Header */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-900/80 mb-4">
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <ListMusic size={18} className="text-emerald-400" />
                  <span>{isBrainrotMode ? "Rizzler's Lineup" : "Queue / Up Next"}</span>
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={clearQueue}
                    className="text-xs text-zinc-400 hover:text-rose-400 hover:font-bold transition cursor-pointer"
                  >
                    {t('queueClear')}
                  </button>
                </div>
              </div>

              {/* Desktop Scrollable Queue Track List */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-1.5 custom-scrollbar">
                {queue.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-8 text-center text-zinc-500">
                    <ListMusic size={40} className="mb-3 opacity-20 text-emerald-500" />
                    <p className="font-semibold text-zinc-400">{t('queueEmpty')}</p>
                    <p className="text-xs text-zinc-600 mt-1">
                      {isBrainrotMode ? "Add some fire content to the Sigma Vault first." : "Add tracks from the search panel or your playlists."}
                    </p>
                  </div>
                ) : (
                  queue.map((song, index) => {
                    const isCurrent = index === currentIndex;
                    const songImg = song.image?.[0] ? (song.image[song.image.length - 1]?.link || song.image[song.image.length - 1]?.url || '') : '';
                    
                    return (
                      <div
                        key={`desktop-queue-${song.id}-${index}`}
                        className={cn(
                          "flex items-center gap-3.5 p-2 rounded-xl hover:bg-zinc-900/50 active:bg-zinc-900 transition duration-200 group/item",
                          isCurrent ? "bg-zinc-900/80 ring-1 ring-emerald-500/30" : ""
                        )}
                      >
                        {/* Song Cover Art (Tappable to play) */}
                        <div 
                          onClick={() => setQueue(queue, index)}
                          className="relative w-11 h-11 flex-shrink-0 bg-zinc-800 rounded-lg overflow-hidden cursor-pointer"
                        >
                          {isValidImageUrl(songImg) && !songImg.includes('jiosaavn.com/_i/') ? (
                            <Image 
                              src={songImg} 
                              alt={song.name} 
                              fill 
                              className="object-cover"
                              sizes="44px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-500">
                              <ListMusic size={16} />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition">
                            <Play size={14} fill="white" className="text-white ml-0.5" />
                          </div>
                        </div>

                        {/* Song Name & Artists Details (Tappable to play) */}
                        <div 
                          onClick={() => setQueue(queue, index)}
                          className="flex-1 min-w-0 cursor-pointer"
                        >
                          <p className={cn(
                            "text-sm font-semibold truncate group-hover/item:text-emerald-400 transition-colors",
                            isCurrent ? "text-emerald-400 font-bold" : "text-white"
                          )}>
                            {song.name}
                          </p>
                          <p className="text-xs text-zinc-400 truncate mt-0.5">
                            {song.primaryArtists}
                          </p>
                        </div>

                        {/* Remove button */}
                        <button
                          onClick={() => removeFromQueue(index)}
                          className="p-2 opacity-0 group-hover/item:opacity-100 hover:text-rose-500 text-zinc-400 active:scale-95 transition"
                          title={t('queueRemove')}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Slide-Up Interactive Mobile/PC Queue Sheet */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 top-16 bg-zinc-950 rounded-t-3xl border-t border-zinc-900/80 shadow-2xl flex flex-col z-[60] transition-transform duration-300 ease-out",
          showMobileQueue ? "translate-y-0" : "translate-y-full"
        )}
      >
        <div className="max-w-xl md:max-w-2xl lg:max-w-3xl w-full mx-auto flex flex-col flex-grow min-h-0">
          {/* Top Sheet Grab Handle & Queue Header */}
          <div className="flex flex-col items-center pt-2 pb-4 border-b border-zinc-900/80">
            <div 
              onClick={() => setShowMobileQueue(false)}
              className="w-12 h-1 bg-zinc-800 rounded-full cursor-pointer hover:bg-zinc-700 transition mb-3" 
            />
            <div className="flex items-center justify-between w-full px-6">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <ListMusic size={18} className="text-emerald-400" />
                <span>{isBrainrotMode ? "Rizzler's Lineup" : "Queue / Up Next"}</span>
              </h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={clearQueue}
                  className="text-xs text-zinc-400 hover:text-rose-400 hover:font-bold transition cursor-pointer"
                >
                  {t('queueClear')}
                </button>
                <button
                  onClick={() => setShowMobileQueue(false)}
                  className="p-1 hover:bg-zinc-800 rounded-full transition cursor-pointer text-zinc-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Queue Sheet List Scrollable Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-1.5 pb-12">
            {queue.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center text-zinc-500">
                <ListMusic size={40} className="mb-3 opacity-20 text-emerald-500" />
                <p className="font-semibold text-zinc-400">{t('queueEmpty')}</p>
                <p className="text-xs text-zinc-600 mt-1">
                  {isBrainrotMode ? "Add some fire content to the Sigma Vault first." : "Add tracks from the search panel or your playlists."}
                </p>
              </div>
            ) : (
              queue.map((song, index) => {
                const isCurrent = index === currentIndex;
                const songImg = song.image?.[0] ? (song.image[song.image.length - 1]?.link || song.image[song.image.length - 1]?.url || '') : '';
                
                return (
                  <div
                    key={`mobile-queue-${song.id}-${index}`}
                    className={cn(
                      "flex items-center gap-3.5 p-2 rounded-xl hover:bg-zinc-900/50 active:bg-zinc-900 transition",
                      isCurrent ? "bg-zinc-900/80 ring-1 ring-emerald-500/30" : ""
                    )}
                  >
                    {/* Song Cover Art (Tappable to play) */}
                    <div 
                      onClick={() => setQueue(queue, index)}
                      className="relative w-11 h-11 flex-shrink-0 bg-zinc-800 rounded-lg overflow-hidden cursor-pointer"
                    >
                      {isValidImageUrl(songImg) && !songImg.includes('jiosaavn.com/_i/') ? (
                        <Image 
                          src={songImg} 
                          alt={song.name} 
                          fill 
                          className="object-cover"
                          sizes="44px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-500">
                          <ListMusic size={16} />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                        <Play size={14} fill="white" className="text-white ml-0.5" />
                      </div>
                    </div>

                    {/* Song Name & Artists Details (Tappable to play) */}
                    <div 
                      onClick={() => setQueue(queue, index)}
                      className="flex-1 min-w-0 cursor-pointer"
                    >
                      <p className={cn(
                        "text-sm font-semibold truncate",
                        isCurrent ? "text-emerald-400 font-bold" : "text-white"
                      )}>
                        {song.name}
                      </p>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">
                        {song.primaryArtists}
                      </p>
                    </div>

                    {/* Remove button */}
                    <button
                      onClick={() => removeFromQueue(index)}
                      className="p-2 hover:text-rose-500 text-zinc-400 active:scale-95 transition"
                      title={t('queueRemove')}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Player;
