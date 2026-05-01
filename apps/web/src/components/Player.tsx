'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2, Maximize2, ListMusic, Heart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { isLikeableSaavnSong } from '@/lib/songGuards';
import { cn } from '@/lib/utils';

const Player = () => {
  const { 
    currentSong, isPlaying, togglePlay, volume, next, previous, 
    setVolume, setIsPlaying, shuffle, toggleShuffle, repeat, 
    cycleRepeat, toggleQueue, showQueue 
  } = usePlayerStore();
  const { toggleLike, isLiked, fetchLikedSongs } = useLibraryStore();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const isAutoplayBlocked = (err: unknown) => err instanceof Error && err.name === 'NotAllowedError';

  useEffect(() => {
    void fetchLikedSongs();
  }, [fetchLikedSongs]);

  useEffect(() => {
    const playAudio = async () => {
      if (!audioRef.current) return;
      
      try {
        if (isPlaying) {
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            await playPromise;
          }
        } else {
          audioRef.current.pause();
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
  }, [isPlaying, setIsPlaying]);

  useEffect(() => {
    if (audioRef.current && currentSong) {
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch((err) => {
          if (isAutoplayBlocked(err)) {
            setIsPlaying(false);
            return;
          }
          if (err instanceof Error && err.name !== 'AbortError') console.error("Play failed after load", err);
        });
      }
    }
  }, [currentSong, isPlaying, setIsPlaying]);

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
    if (url.includes('jiosaavn.com/_i/')) return '';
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
    <div className="h-24 bg-black border-t border-zinc-900 px-4 flex items-center justify-between text-white select-none">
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

      {/* Current Song Info */}
      <div className="flex items-center w-1/3 min-w-0">
        <div className="w-14 h-14 bg-zinc-800 rounded-md mr-4 overflow-hidden flex-shrink-0 relative">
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
              <ListMusic size={24} />
            </div>
          )}
        </div>        <div className="flex flex-col min-w-0 mr-4">
          <span className="text-sm font-semibold hover:underline cursor-pointer truncate" title={currentSong.name}>
            {currentSong.name}
          </span>
          <div className="text-xs text-zinc-400 truncate">
            {currentSong.artists?.primary?.length > 0 ? (
              currentSong.artists.primary.map((artist, i) => (
                <span key={artist.id}>
                  <Link 
                    href={`/artist/${artist.id}`}
                    prefetch={false}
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
        {canLike ? (
          <Heart
            size={18}
            className={cn(
              "cursor-pointer transition flex-shrink-0",
              isLiked(currentSong.id) ? "text-green-500 fill-green-500" : "text-zinc-400 hover:text-white"
            )}
            onClick={() => toggleLike(currentSong.id)}
            aria-label="Save to liked songs"
          />
        ) : (
          <span className="w-[18px] flex-shrink-0" title="Likes are for songs only" aria-hidden />
        )}
      </div>

      {/* Playback Controls */}
      <div className="flex flex-col items-center max-w-[40%] w-full space-y-1">
        <div className="flex items-center space-x-6">
          <Shuffle 
            size={20} 
            className={cn(
              "cursor-pointer transition",
              shuffle ? "text-green-500" : "text-zinc-400 hover:text-white"
            )}
            onClick={toggleShuffle}
          />
          <SkipBack size={24} onClick={previous} className="text-zinc-400 hover:text-white cursor-pointer transition" />
          <button 
            onClick={togglePlay}
            className="bg-white rounded-full p-2 hover:scale-105 transition active:scale-95"
          >
            {isPlaying ? (
              <Pause size={24} fill="black" className="text-black" />
            ) : (
              <Play size={24} fill="black" className="text-black ml-1" />
            )}
          </button>
          <SkipForward size={24} onClick={next} className="text-zinc-400 hover:text-white cursor-pointer transition" />
          <Repeat 
            size={20} 
            className={cn(
              "cursor-pointer transition",
              repeat !== 'off' ? "text-green-500" : "text-zinc-400 hover:text-white"
            )}
            onClick={cycleRepeat}
          />
          {repeat === 'one' && (
            <span className="absolute text-xs font-bold text-green-500 pointer-events-none">1</span>
          )}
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
              className="absolute w-full h-1 bg-zinc-600 rounded-full appearance-none cursor-pointer accent-white hover:accent-green-500 z-10 opacity-0 group-hover:opacity-100"
            />
            <div className="absolute left-0 top-0 h-full bg-white group-hover:bg-green-500 rounded-full pointer-events-none" style={{ width: `${progressPercent}%` }} />
            <div className="w-full h-full bg-zinc-600 rounded-full" />
          </div>
          <span className="text-[10px] text-zinc-400 min-w-[35px]">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume & Other Controls */}
      <div className="flex items-center justify-end w-1/3 space-x-3">
        <ListMusic 
          size={20} 
          onClick={toggleQueue}
          className={cn(
            "cursor-pointer transition",
            showQueue ? "text-green-500" : "text-zinc-400 hover:text-white"
          )} 
        />
        <div className="flex items-center space-x-2 w-32 group">
          <Volume2 size={20} className="text-zinc-400 hover:text-white cursor-pointer flex-shrink-0" />
          <div className="relative flex-1 h-1 flex items-center">
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="absolute w-full h-1 bg-zinc-600 rounded-full appearance-none cursor-pointer accent-white hover:accent-green-500 z-10 opacity-0 group-hover:opacity-100"
            />
            <div className="absolute left-0 top-0 h-full bg-white group-hover:bg-green-500 rounded-full pointer-events-none" style={{ width: `${volume * 100}%` }} />
            <div className="w-full h-full bg-zinc-600 rounded-full" />
          </div>
        </div>
        <Maximize2 size={18} className="text-zinc-400 hover:text-white cursor-pointer" />
      </div>
    </div>
  );
};

export default Player;
