import React, { useEffect, useRef } from 'react';
import { LyricLine } from '@/store/usePlayerStore';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ColorPalette } from '@/hooks/useColorPalette';

interface LyricsPanelProps {
  currentLyrics: { lines: LyricLine[]; plain: string | null; isSynced: boolean; } | null;
  activeLyricIndex: number;
  lyricsLoading: boolean;
  lyricsError: string | null;
  onSeek: (time: number) => void;
  palette: ColorPalette;
}

export const LyricsPanel: React.FC<LyricsPanelProps> = ({
  currentLyrics,
  activeLyricIndex,
  lyricsLoading,
  lyricsError,
  onSeek,
  palette
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLButtonElement | null>(null);

  // Smooth scroll center active lyric line
  useEffect(() => {
    if (activeLineRef.current && containerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeLyricIndex]);

  if (lyricsLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <div 
          className="w-10 h-10 border-4 border-zinc-800 rounded-full animate-spin"
          style={{ borderTopColor: palette.primary }}
        />
        <p className="text-xs font-black text-zinc-400 animate-pulse uppercase tracking-widest">Summoning lyrics...</p>
      </div>
    );
  }

  if (lyricsError || !currentLyrics) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center text-zinc-500">
        <AlertCircle size={40} className="mb-3 text-rose-500/80 animate-bounce" />
        <p className="font-extrabold text-zinc-300 text-sm">No synced lyrics available</p>
        <p className="text-[11px] text-zinc-500 mt-2 max-w-[240px] leading-relaxed">
          We couldn't synchronize this track automatically. Sing along in spirit!
        </p>
      </div>
    );
  }

  // Fallback: If lyrics exist but are NOT synced, show scrollable plain text
  if (!currentLyrics.isSynced && currentLyrics.plain) {
    return (
      <div 
        className="h-full overflow-y-auto pr-2 custom-scrollbar font-black text-white text-lg leading-relaxed whitespace-pre-line py-8 select-text"
        style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.9)' }}
      >
        {currentLyrics.plain}
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="h-full overflow-y-auto pr-2 custom-scrollbar py-[40%] flex flex-col space-y-8 select-none relative scroll-smooth mask-fade-edges"
    >
      {currentLyrics.lines.map((line, index) => {
        const isActive = index === activeLyricIndex;
        const isPast = index < activeLyricIndex;

        return (
          <button
            key={`lyric-line-${index}`}
            ref={isActive ? activeLineRef : null}
            onClick={() => onSeek(line.time)}
            className={cn(
              "text-left font-black tracking-tight text-lg xs:text-xl md:text-2xl transition-[transform,color] duration-300 ease-out focus:outline-none w-full active:scale-[0.98] origin-left hover:scale-[1.02] cursor-pointer transform-gpu",
              isActive 
                ? "scale-[1.03]" 
                : "scale-100 hover:text-zinc-200"
            )}
            style={{
              color: isActive 
                ? palette.primary 
                : isPast 
                  ? 'rgba(255, 255, 255, 0.45)'
                  : 'rgba(255, 255, 255, 0.18)',
              textShadow: isActive 
                ? `0 0 20px ${palette.primary}44, 0 0 2px ${palette.primary}`
                : '0 1px 2px rgba(0, 0, 0, 0.85)',
              willChange: 'transform, color',
              WebkitBackfaceVisibility: 'hidden',
              backfaceVisibility: 'hidden'
            }}
          >
            {line.text || '🎵'}
          </button>
        );
      })}
    </div>
  );
};
