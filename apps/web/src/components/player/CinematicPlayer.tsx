'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Repeat, 
  Shuffle, 
  Heart, 
  ListMusic, 
  ChevronDown, 
  Volume2, 
  VolumeX,
  Trash2, 
  Sparkles,
  Share2
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { ColorPalette } from '../../hooks/useColorPalette';
import { getAudioFrequencyData } from '../../hooks/useAudioAnalysis';
import { WaveformProgress } from './WaveformProgress';
import { CircularVisualizer } from './CircularVisualizer';
import { LyricsPanel } from './LyricsPanel';

interface CinematicPlayerProps {
  currentSong: any;
  imageUrl: string;
  isPlaying: boolean;
  progress: number;
  duration: number;
  repeat: 'off' | 'all' | 'one';
  shuffle: boolean;
  volume: number;
  isLiked: (id: string) => boolean;
  canLike: boolean;
  queue: any[];
  currentIndex: number;
  isBrainrotMode: boolean;
  palette: ColorPalette;
  audioRef: React.RefObject<HTMLAudioElement | null>;

  currentLyrics: any;
  lyricsLoading: boolean;
  lyricsError: string | null;
  activeLyricIndex: number;

  onClose: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (time: number) => void;
  onCycleRepeat: () => void;
  onToggleShuffle: () => void;
  onToggleLike: (id: string) => void;
  onSetVolume: (volume: number) => void;
  onClearQueue: () => void;
  onRemoveFromQueue: (index: number) => void;
  onSetQueue: (queue: any[], index: number) => void;
  onToggleBrainrotMode: () => void;
  initialFlipped?: boolean;
}

export const CinematicPlayer: React.FC<CinematicPlayerProps> = ({
  currentSong,
  imageUrl,
  isPlaying,
  progress,
  duration,
  repeat,
  shuffle,
  volume,
  isLiked,
  canLike,
  queue,
  currentIndex,
  isBrainrotMode,
  palette,
  audioRef,
  currentLyrics,
  lyricsLoading,
  lyricsError,
  activeLyricIndex,
  onClose,
  onTogglePlay,
  onNext,
  onPrevious,
  onSeek,
  onCycleRepeat,
  onToggleShuffle,
  onToggleLike,
  onSetVolume,
  onClearQueue,
  onRemoveFromQueue,
  onSetQueue,
  onToggleBrainrotMode,
  initialFlipped = false
}) => {
  const [showMobileQueue, setShowMobileQueue] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(volume);
  const [isDraggingWaveform, setIsDraggingWaveform] = useState(false);
  const [activeTab, setActiveTab] = useState<'queue' | 'lyrics'>(initialFlipped ? 'lyrics' : 'queue');
  const [isFlipped, setIsFlipped] = useState(initialFlipped);
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    const url = `${window.location.origin}/?song=${currentSong.id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Format seconds to mm:ss
  const formatTime = (time: number) => {
    if (isNaN(time) || time < 0) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Check if screen is mobile/phone (tailored to Tailwind lg break)
  const [isMobileScreen, setIsMobileScreen] = useState(false);

  useEffect(() => {
    const checkScreen = () => {
      setIsMobileScreen(window.innerWidth < 1024);
    };
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  // Synchronized card flip and tab state updater
  const handleCardFlip = (flipped: boolean) => {
    if (isMobileScreen) {
      setIsFlipped(flipped);
    } else {
      setIsFlipped(false);
    }
    setActiveTab(flipped ? 'lyrics' : 'queue');
  };

  const shouldShowMobileLyrics = isFlipped && isMobileScreen;

  // References for 3D card tilt & direct scale pulse
  const cardRef = useRef<HTMLDivElement | null>(null);
  const artworkPulseRef = useRef<HTMLDivElement | null>(null);

  // Mouse perspective movement values for 3D card tilt
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [12, -12]), { stiffness: 120, damping: 20 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-12, 12]), { stiffness: 120, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left - rect.width / 2;
    const mouseY = e.clientY - rect.top - rect.height / 2;
    x.set(mouseX / rect.width);
    y.set(mouseY / rect.height);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  // Pulse cover art directly via requestAnimationFrame loop (runs on GPU)
  useEffect(() => {
    if (isMobileScreen) return; // Completely disable cover art pulsing on mobile/phone screens for maximum performance!

    let active = true;
    const pulseTick = () => {
      if (!active) return;
      if (artworkPulseRef.current) {
        const audioElement = audioRef.current;
        const audioData = getAudioFrequencyData(audioElement);
        // Subtle bass-driven compression scale
        const bassPulse = audioData.bass;
        const targetScale = 1 + bassPulse * 0.035;
        const shadowSpread = 20 + bassPulse * 30;
        const shadowAlpha = 0.5 + bassPulse * 0.4;
        
        artworkPulseRef.current.style.transform = `scale(${targetScale})`;
        artworkPulseRef.current.style.boxShadow = `0 ${shadowSpread - 5}px ${shadowSpread * 2}px rgba(0, 0, 0, ${shadowAlpha})`;
      }
      requestAnimationFrame(pulseTick);
    };

    pulseTick();
    return () => {
      active = false;
    };
  }, [audioRef, isMobileScreen]);

  const handleMuteToggle = () => {
    if (isMuted) {
      onSetVolume(prevVolume || 0.5);
      setIsMuted(false);
    } else {
      setPrevVolume(volume);
      onSetVolume(0);
      setIsMuted(true);
    }
  };

  const handleVolumeSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    onSetVolume(val);
    if (val > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 w-full h-full z-[55] flex flex-col p-6 md:p-8 lg:p-12 overflow-hidden select-none text-white transition-all duration-1000 ease-out"
      style={{ backgroundColor: 'rgba(7, 7, 9, 0.92)' }}
    >
      {/* 2. Front Content Wrapper */}
      <div className="relative z-10 max-w-xl md:max-w-3xl lg:max-w-6xl xl:max-w-[1360px] w-full mx-auto flex flex-col flex-grow min-h-0">
        
        {/* Full-Screen Title Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/5">
          <button 
            onClick={onClose}
            className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors cursor-pointer active:scale-95 duration-150"
          >
            <ChevronDown size={28} />
          </button>
          
          <div className="flex flex-col items-center flex-1 min-w-0 mx-4">
            <span className="text-[10px] tracking-[0.2em] uppercase text-zinc-400/80 font-extrabold flex items-center gap-1.5">
              <Sparkles size={10} className={cn("text-emerald-400", isPlaying && "animate-spin")} />
              {isBrainrotMode ? "⚡ CURRENT HEAT 🗿" : "NOW PLAYING"}
            </span>
            <span className="text-xs text-zinc-300 font-bold truncate max-w-[200px] md:max-w-[400px] text-center mt-1">
              {currentSong.album?.name || "Single"}
            </span>
          </div>

          <button
            onClick={onToggleBrainrotMode}
            className={cn(
              "px-4 py-1.5 rounded-full text-[10px] font-extrabold tracking-widest border transition duration-300 shadow-md",
              isBrainrotMode 
                ? "border-emerald-500/50 text-emerald-400 bg-emerald-500/10 shadow-[0_0_12px_rgba(16,185,129,0.2)] animate-pulse" 
                : "border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 bg-zinc-900/30 backdrop-blur-sm"
            )}
          >
            {isBrainrotMode ? "🧠 OHIO" : "✨ CLASSIC"}
          </button>
        </div>

        {/* Cinematic Grid Layout */}
        <div className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 min-h-0 items-stretch mt-2">
          
          {/* LEFT SIDE: Artwork, Title, Waveform, Controls (cols 1-7) */}
          <div className="lg:col-span-7 flex flex-col justify-between min-h-0">
            
            {/* Interactive Cover Art or Spotify-style Full-screen Mobile Lyrics */}
            <div className="flex-1 flex flex-col justify-center items-stretch py-4 min-h-0 w-full relative">
              <AnimatePresence mode="wait">
                {!shouldShowMobileLyrics ? (
                  // Artwork View
                  <motion.div
                    key="artwork-view"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="flex-grow flex flex-col justify-center items-center relative"
                  >
                    <div
                      className="perspective-[1000px] cursor-pointer relative"
                      onMouseMove={handleMouseMove}
                      onMouseLeave={handleMouseLeave}
                    >
                      {/* Circular Audio Visualizer halo behind the artwork */}
                      {!isMobileScreen && (
                        <CircularVisualizer
                          audioRef={audioRef}
                          palette={palette}
                          isPlaying={isPlaying}
                        />
                      )}

                      <motion.div
                        ref={cardRef}
                        style={{
                          rotateX: rotateX,
                          rotateY: rotateY,
                          transformStyle: 'preserve-3d',
                        }}
                        animate={{
                          y: !isDraggingWaveform && !isMobileScreen ? [-6, 6, -6] : 0,
                        }}
                        transition={{
                          y: { duration: 6, repeat: Infinity, ease: "easeInOut" }
                        }}
                        className="relative w-56 h-56 xs:w-64 xs:h-64 sm:w-76 sm:h-76 md:w-84 md:h-84 lg:w-[360px] lg:h-[360px] xl:w-[410px] xl:h-[410px] rounded-[2rem] bg-zinc-950 shadow-2xl overflow-hidden cursor-pointer"
                        onClick={() => {
                          if (isMobileScreen) handleCardFlip(true);
                        }}
                      >
                        <div 
                          ref={artworkPulseRef}
                          className="w-full h-full relative"
                        >
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt={currentSong.name}
                              fill
                              sizes="(max-width: 640px) 250px, (max-width: 1024px) 350px, 450px"
                              className="object-cover"
                              priority
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-700 bg-zinc-900/50">
                              <ListMusic size={64} className="opacity-35" />
                            </div>
                          )}

                          {/* Floating Glassmorphic Lyrics Badge (Mobile Only) */}
                          {isMobileScreen && (
                            <div className="absolute bottom-4 right-4 z-20">
                              <div
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCardFlip(true);
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-black/50 hover:bg-black/75 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-wider text-zinc-300 hover:text-white transition duration-300 backdrop-blur-md cursor-pointer active:scale-95 shadow-lg"
                              >
                                <span>🎤 Lyrics</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                ) : (
                  // Large Full-screen Mobile Synced Lyrics (Like Spotify)
                  <motion.div
                    key="lyrics-view"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="flex-grow flex flex-col justify-between min-h-0 w-full px-4"
                  >
                    {/* Header bar on top of the lyrics panel */}
                    <div className="flex items-center justify-between pb-3 border-b border-white/5 flex-shrink-0">
                      <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">🎤 Karaoke Mode</span>
                      <button
                        onClick={() => handleCardFlip(false)}
                        className="text-[9px] font-black uppercase tracking-wider px-3.5 py-1 bg-white/5 hover:bg-white/10 rounded-full text-zinc-300 hover:text-white transition cursor-pointer"
                      >
                        📷 Cover Art
                      </button>
                    </div>

                    {/* Scrollable lyrics panel taking up the entire cover art region */}
                    <div className="flex-1 min-h-0 relative">
                      <LyricsPanel 
                        currentLyrics={currentLyrics}
                        activeLyricIndex={activeLyricIndex}
                        lyricsLoading={lyricsLoading}
                        lyricsError={lyricsError}
                        onSeek={onSeek}
                        palette={palette}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Atmospheric Slide-Up Typography Block */}
            <div className="w-full px-2 mb-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSong.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col min-w-0"
                >
                  <h2 
                    className="text-2xl xs:text-3xl font-black tracking-tight text-white truncate drop-shadow-md"
                    title={currentSong.name}
                  >
                    {currentSong.name}
                  </h2>
                  <div className="text-sm md:text-base text-zinc-400 font-bold truncate mt-2">
                    {currentSong.artists?.primary?.length > 0 ? (
                      currentSong.artists.primary.map((artist: any, i: number) => (
                        <span key={artist.id}>
                          <Link 
                            href={`/artist/${artist.id}`}
                            onClick={onClose}
                            className="hover:underline hover:text-white transition duration-200"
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
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Premium Procedural Waveform Progress / Simple Seeker on Mobile */}
            <div className="w-full px-2 mb-6">
              {isMobileScreen ? (
                <div className="w-full flex flex-col space-y-2 select-none px-1">
                  {/* Slim simple timeline bar */}
                  <div className="relative w-full h-2 flex items-center group/slider">
                    <input
                      type="range"
                      min="0"
                      max={duration || 0}
                      value={progress}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        onSeek(val);
                      }}
                      onMouseDown={() => setIsDraggingWaveform(true)}
                      onMouseUp={() => setIsDraggingWaveform(false)}
                      onTouchStart={() => setIsDraggingWaveform(true)}
                      onTouchEnd={() => setIsDraggingWaveform(false)}
                      className="absolute w-full h-2 opacity-0 cursor-pointer z-10"
                    />
                    {/* Underlay rail */}
                    <div className="w-full h-[3px] bg-white/10 rounded-full" />
                    {/* Active progress rail with glowing gradient */}
                    <div 
                      className="absolute left-0 h-[3px] rounded-full pointer-events-none"
                      style={{ 
                        width: `${duration > 0 ? (progress / duration) * 100 : 0}%`,
                        background: `linear-gradient(to right, ${palette.primary}, ${palette.secondary})`,
                        boxShadow: `0 0 6px ${palette.primary}`
                      }} 
                    />
                    {/* Slider Knob (Thumb) */}
                    <div 
                      className="absolute w-3 h-3 bg-white rounded-full pointer-events-none -translate-x-1/2 shadow-md transition-transform duration-100 scale-100 group-hover/slider:scale-125"
                      style={{ 
                        left: `${duration > 0 ? (progress / duration) * 100 : 0}%`,
                      }} 
                    />
                  </div>
                  {/* Time Display */}
                  <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400/80 px-0.5">
                    <span>{formatTime(progress)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>
              ) : (
                <WaveformProgress
                  songId={currentSong.id}
                  songTitle={currentSong.name}
                  progress={progress}
                  duration={duration}
                  palette={palette}
                  onSeek={onSeek}
                  onDragStateChange={setIsDraggingWaveform}
                />
              )}
            </div>

            {/* Immersive Audio-Reactive Controls Panel */}
            <div className="flex flex-col w-full space-y-4 mb-6">
              {/* Playback Row */}
              <div className="flex items-center justify-between w-full px-4">
                <button
                  onClick={onToggleShuffle}
                  className="focus:outline-none p-2 cursor-pointer active:scale-90 transition-transform"
                  title="Shuffle"
                >
                  <Shuffle 
                    size={22} 
                    className={cn(
                      "transition-all duration-300",
                      shuffle 
                        ? "text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.6)] scale-110" 
                        : "text-zinc-400 hover:text-white"
                    )}
                  />
                </button>

                <button
                  onClick={onPrevious}
                  className="focus:outline-none p-2 text-zinc-300 hover:text-white active:scale-80 transition cursor-pointer"
                  title="Previous"
                >
                  <SkipBack size={32} />
                </button>

                <motion.button 
                  onClick={onTogglePlay}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  className="w-16 h-16 bg-white text-black rounded-full flex items-center justify-center shadow-[0_8px_30px_rgba(255,255,255,0.2)] hover:shadow-[0_8px_35px_rgba(255,255,255,0.35)] cursor-pointer focus:outline-none z-10 transition-shadow duration-300"
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause size={28} fill="black" className="text-black" />
                  ) : (
                    <Play size={28} fill="black" className="text-black ml-1" />
                  )}
                </motion.button>

                <button
                  onClick={onNext}
                  className="focus:outline-none p-2 text-zinc-300 hover:text-white active:scale-80 transition cursor-pointer"
                  title="Next"
                >
                  <SkipForward size={32} />
                </button>

                <button
                  onClick={onCycleRepeat}
                  className="focus:outline-none p-2 relative flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                  title="Repeat"
                >
                  <Repeat 
                    size={22} 
                    className={cn(
                      "transition-all duration-300",
                      repeat !== 'off' 
                        ? "text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.6)] scale-110" 
                        : "text-zinc-400 hover:text-white"
                    )}
                  />
                  {repeat === 'one' && (
                    <span className="absolute text-[9px] font-black text-emerald-400 pointer-events-none translate-y-3.5">1</span>
                  )}
                </button>
              </div>

              {/* Utility Row (Like, Share, Volume, Queue Trigger on Mobile) */}
              <div className="flex items-center justify-between w-full px-4 pt-2">
                <div className="flex items-center gap-3">
                  {/* Heart Button */}
                  {canLike && (
                    <button
                      onClick={() => onToggleLike(currentSong.id)}
                      className="focus:outline-none p-2 text-zinc-400 hover:text-white transition cursor-pointer active:scale-90"
                      title={isLiked(currentSong.id) ? "Unlike" : "Like"}
                    >
                      <Heart
                        size={24}
                        className={cn(
                          "transition-all duration-300",
                          isLiked(currentSong.id) 
                            ? "text-rose-500 fill-rose-500 scale-115 drop-shadow-[0_0_10px_rgba(244,63,94,0.5)]" 
                            : "text-zinc-400 hover:text-white"
                        )}
                      />
                    </button>
                  )}

                  {/* Share Button */}
                  <button
                    onClick={handleShare}
                    className="focus:outline-none p-2 text-zinc-400 hover:text-white transition cursor-pointer active:scale-90"
                    title={copied ? "Link copied! ✨" : "Share song"}
                  >
                    <Share2
                      size={24}
                      className={cn(
                        "transition-all duration-300",
                        copied 
                          ? "text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.55)] scale-110" 
                          : "text-zinc-400 hover:text-white"
                      )}
                    />
                  </button>
                </div>

                {/* Dynamic Glassmorphic Volume Controller */}
                <div className="hidden lg:flex items-center space-x-2.5 bg-white/5 border border-white/5 rounded-full px-4 py-1.5 backdrop-blur-md">
                  <button 
                    onClick={handleMuteToggle}
                    className="text-zinc-400 hover:text-white cursor-pointer active:scale-95 transition-transform"
                  >
                    {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeSliderChange}
                    className="w-20 md:w-28 h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-white hover:accent-emerald-400 transition"
                  />
                </div>

                {/* Mobile Tab Triggers */}
                <div className="lg:hidden flex items-center space-x-2">
                  <button
                    onClick={() => {
                      handleCardFlip(!isFlipped);
                    }}
                    className={cn(
                      "flex items-center gap-1.5 px-3.5 py-1.5 border active:scale-95 rounded-full transition text-[11px] font-bold cursor-pointer",
                      isFlipped 
                        ? "border-emerald-500/50 text-emerald-400 bg-emerald-500/10 shadow-[0_0_8px_rgba(16,185,129,0.2)]" 
                        : "border-white/5 bg-white/5 text-zinc-300 hover:text-white"
                    )}
                  >
                    <span>🎤 Lyrics</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('queue');
                      setShowMobileQueue(true);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white/5 border border-white/5 hover:bg-white/10 active:scale-95 rounded-full transition text-[11px] font-bold text-zinc-300 cursor-pointer"
                  >
                    <ListMusic size={12} className="text-emerald-400" />
                    <span>Queue</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Translucent Glassmorphic Dedicated Desktop Control Center (cols 8-12, Hidden on Mobile/Tablet) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col min-h-0 bg-white/[0.03] border border-white/10 rounded-[2rem] p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden">
            {/* Ambient inner card glow */}
            <div 
              className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl pointer-events-none"
              style={{ background: palette.primary, opacity: 0.15 }}
            />

            {/* Glassmorphic Tab Bar */}
            <div className="flex items-center space-x-1 bg-black/25 p-1 rounded-2xl mb-4 relative z-10 border border-white/5">
              <button
                onClick={() => {
                  handleCardFlip(false);
                }}
                className={cn(
                  "flex-1 text-center py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300",
                  activeTab === 'queue' ? "bg-white/10 text-emerald-400 shadow-md" : "text-zinc-400 hover:text-white"
                )}
              >
                Up Next ({queue.length})
              </button>
              <button
                onClick={() => {
                  handleCardFlip(true);
                }}
                className={cn(
                  "flex-1 text-center py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300",
                  activeTab === 'lyrics' ? "bg-white/10 text-emerald-400 shadow-md" : "text-zinc-400 hover:text-white"
                )}
              >
                🎤 Karaoke Lyrics
              </button>
            </div>

            {/* Pane rendering */}
            <div className="flex-1 overflow-hidden relative z-10 flex flex-col min-h-0">
              <AnimatePresence mode="wait">
                {activeTab === 'queue' ? (
                  <motion.div
                    key="queue-pane"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                    className="flex-1 overflow-y-auto pr-1 space-y-2 custom-scrollbar flex flex-col min-h-0"
                  >
                    {/* Desktop Queue Header */}
                    <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3">
                      <h3 className="font-extrabold text-[10px] tracking-wider uppercase flex items-center gap-2 text-zinc-400">
                        <ListMusic size={12} className="text-emerald-400" />
                        <span>{isBrainrotMode ? "Rizzler's Lineup" : "Queue / Up Next"}</span>
                      </h3>
                      {queue.length > 0 && (
                        <button
                          onClick={onClearQueue}
                          className="text-[9px] tracking-wider uppercase font-black text-zinc-400 hover:text-rose-400 transition cursor-pointer"
                        >
                          Clear Queue
                        </button>
                      )}
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
                      {queue.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full p-8 text-center text-zinc-500">
                          <ListMusic size={40} className="mb-3 opacity-20 text-emerald-500" />
                          <p className="font-bold text-zinc-400 text-sm">Queue is empty</p>
                          <p className="text-xs text-zinc-500 mt-2 max-w-[200px] leading-relaxed">
                            {isBrainrotMode 
                              ? "Add some fire content to the Sigma Vault first." 
                              : "Add tracks from the search panel or your playlists."}
                          </p>
                        </div>
                      ) : (
                        queue.map((song, index) => {
                          const isCurrent = index === currentIndex;
                          const songImg = song.image?.[0] ? (song.image[song.image.length - 1]?.link || song.image[song.image.length - 1]?.url || '') : '';
                          
                          return (
                            <motion.div
                              key={`cinematic-queue-${song.id}-${index}`}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              transition={{ duration: 0.2 }}
                              className={cn(
                                "flex items-center gap-3 p-2 rounded-2xl transition duration-200 group/item relative overflow-hidden border",
                                isCurrent 
                                  ? "bg-white/[0.08] border-white/10 shadow-lg" 
                                  : "bg-transparent border-transparent hover:bg-white/[0.04] hover:border-white/5"
                              )}
                            >
                              {isCurrent && (
                                <div 
                                  className="absolute left-0 top-0 bottom-0 w-1 rounded-full"
                                  style={{ backgroundColor: palette.primary }}
                                />
                              )}

                              <div 
                                onClick={() => onSetQueue(queue, index)}
                                className="relative w-10 h-10 flex-shrink-0 bg-zinc-900 rounded-lg overflow-hidden cursor-pointer"
                              >
                                {songImg ? (
                                  <Image 
                                    src={songImg} 
                                    alt={song.name} 
                                    fill 
                                    className="object-cover"
                                    sizes="40px"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-zinc-500">
                                    <ListMusic size={14} />
                                  </div>
                                )}
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition duration-150">
                                  <Play size={12} fill="white" className="text-white ml-0.5" />
                                </div>
                              </div>

                              <div 
                                onClick={() => onSetQueue(queue, index)}
                                className="flex-1 min-w-0 cursor-pointer"
                              >
                                <p className={cn(
                                  "text-xs font-bold truncate group-hover/item:text-emerald-400 transition-colors",
                                  isCurrent ? "text-emerald-400" : "text-white"
                                )}>
                                  {song.name}
                                </p>
                                <p className="text-[10px] text-zinc-400 truncate mt-0.5 font-semibold">
                                  {song.primaryArtists}
                                </p>
                              </div>

                              <button
                                onClick={() => onRemoveFromQueue(index)}
                                className="p-1.5 opacity-0 group-hover/item:opacity-100 hover:text-rose-500 text-zinc-500 active:scale-95 transition cursor-pointer"
                                title="Remove from queue"
                              >
                                <Trash2 size={14} />
                              </button>
                            </motion.div>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="lyrics-pane"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="h-full flex flex-col min-h-0"
                  >
                    <LyricsPanel 
                      currentLyrics={currentLyrics}
                      activeLyricIndex={activeLyricIndex}
                      lyricsLoading={lyricsLoading}
                      lyricsError={lyricsError}
                      onSeek={onSeek}
                      palette={palette}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Translucent Glassmorphic Mobile Up Next Bottom Sheet */}
      <AnimatePresence>
        {showMobileQueue && (
          <>
            {/* Sheet backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileQueue(false)}
              className="fixed inset-0 bg-black/60 z-[58] backdrop-blur-sm pointer-events-auto"
            />

            {/* Mobile Sheet Container */}
            <motion.div
              initial={{ translateY: '100%' }}
              animate={{ translateY: 0 }}
              exit={{ translateY: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-x-0 bottom-0 top-20 bg-zinc-950/90 backdrop-blur-2xl rounded-t-[2.5rem] border-t border-white/10 shadow-2xl flex flex-col z-[59] overflow-hidden"
            >
              {/* Grab Handle Header */}
              <div className="flex flex-col items-center pt-3 pb-3 border-b border-white/5 flex-shrink-0">
                <div 
                  onClick={() => setShowMobileQueue(false)}
                  className="w-12 h-1 bg-zinc-700 hover:bg-zinc-500 rounded-full cursor-pointer transition mb-4" 
                />
                
                {/* Mobile Tab bar inside Bottom Sheet */}
                <div className="flex items-center space-x-1 bg-black/25 p-1 rounded-2xl border border-white/5 w-[90%] max-w-sm">
                  <button
                    onClick={() => handleCardFlip(false)}
                    className={cn(
                      "flex-1 text-center py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300",
                      activeTab === 'queue' ? "bg-white/10 text-emerald-400 shadow-md" : "text-zinc-400 hover:text-white"
                    )}
                  >
                    Up Next ({queue.length})
                  </button>
                  <button
                    onClick={() => handleCardFlip(true)}
                    className={cn(
                      "flex-1 text-center py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300",
                      activeTab === 'lyrics' ? "bg-white/10 text-emerald-400 shadow-md" : "text-zinc-400 hover:text-white"
                    )}
                  >
                    🎤 Lyrics
                  </button>
                </div>
              </div>

              {/* Tabbed Sheet Content */}
              <div className="flex-1 overflow-hidden p-4 relative flex flex-col min-h-0">
                <AnimatePresence mode="wait">
                  {activeTab === 'queue' ? (
                    <motion.div
                      key="mobile-queue-pane"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="flex-1 overflow-y-auto space-y-2 custom-scrollbar flex flex-col min-h-0"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-white/5 mb-2">
                        <span className="text-[10px] font-black text-zinc-400 tracking-wider uppercase">
                          {isBrainrotMode ? "Rizzler's Lineup" : "Queue / Up Next"}
                        </span>
                        {queue.length > 0 && (
                          <button
                            onClick={onClearQueue}
                            className="text-[10px] font-black text-zinc-400 hover:text-rose-400 transition cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pb-12">
                        {queue.length === 0 ? (
                          <div className="flex flex-col items-center justify-center h-full p-8 text-center text-zinc-500">
                            <ListMusic size={40} className="mb-3 opacity-20 text-emerald-500" />
                            <p className="font-bold text-zinc-400">Queue is empty</p>
                          </div>
                        ) : (
                          queue.map((song, index) => {
                            const isCurrent = index === currentIndex;
                            const songImg = song.image?.[0] ? (song.image[song.image.length - 1]?.link || song.image[song.image.length - 1]?.url || '') : '';
                            
                            return (
                              <div
                                key={`mobile-cinematic-queue-${song.id}-${index}`}
                                className={cn(
                                  "flex items-center gap-3 p-2 rounded-2xl transition duration-200 border",
                                  isCurrent 
                                    ? "bg-white/[0.08] border-white/10" 
                                    : "bg-transparent border-transparent active:bg-white/[0.03]"
                                )}
                              >
                                <div 
                                  onClick={() => {
                                    onSetQueue(queue, index);
                                    setShowMobileQueue(false);
                                  }}
                                  className="relative w-10 h-10 flex-shrink-0 bg-zinc-900 rounded-lg overflow-hidden cursor-pointer"
                                >
                                  {songImg ? (
                                    <Image 
                                      src={songImg} 
                                      alt={song.name} 
                                      fill 
                                      className="object-cover"
                                      sizes="40px"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-zinc-500">
                                      <ListMusic size={14} />
                                    </div>
                                  )}
                                </div>

                                <div 
                                  onClick={() => {
                                    onSetQueue(queue, index);
                                    setShowMobileQueue(false);
                                  }}
                                  className="flex-1 min-w-0 cursor-pointer"
                                >
                                  <p className={cn(
                                    "text-xs font-bold truncate",
                                    isCurrent ? "text-emerald-400" : "text-white"
                                  )}>
                                    {song.name}
                                  </p>
                                  <p className="text-[10px] text-zinc-400 truncate mt-0.5 font-semibold">
                                    {song.primaryArtists}
                                  </p>
                                </div>

                                <button
                                  onClick={() => onRemoveFromQueue(index)}
                                  className="p-1.5 hover:text-rose-500 text-zinc-500 active:scale-95 transition cursor-pointer"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="mobile-lyrics-pane"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="flex-1 min-h-0 flex flex-col h-full"
                    >
                      <LyricsPanel 
                        currentLyrics={currentLyrics}
                        activeLyricIndex={activeLyricIndex}
                        lyricsLoading={lyricsLoading}
                        lyricsError={lyricsError}
                        onSeek={onSeek}
                        palette={palette}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
