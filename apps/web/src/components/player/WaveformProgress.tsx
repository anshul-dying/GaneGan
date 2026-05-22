'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ColorPalette } from '../../hooks/useColorPalette';

interface WaveformProgressProps {
  songId: string;
  songTitle: string;
  progress: number; // in seconds
  duration: number; // in seconds
  palette: ColorPalette;
  onSeek: (time: number) => void;
  onDragStateChange?: (isDragging: boolean) => void;
}

export const WaveformProgress: React.FC<WaveformProgressProps> = ({
  songId,
  songTitle,
  progress,
  duration,
  palette,
  onSeek,
  onDragStateChange
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoverPercent, setHoverPercent] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPercent, setDragPercent] = useState<number | null>(null);

  const barCount = 65; // High fidelity procedural count

  // Deterministic waveform shape based on song ID or title
  const heights = React.useMemo(() => {
    const seed = songId || songTitle || 'ganegan-fallback-seed';
    let h = 0;
    for (let i = 0; i < seed.length; i++) {
      h = seed.charCodeAt(i) + ((h << 5) - h);
    }

    const calculatedHeights: number[] = [];
    for (let i = 0; i < barCount; i++) {
      // Build a balanced procedural waveform with lower amplitude at the beginning/end
      const factor = Math.sin((i / (barCount - 1)) * Math.PI); // bell curve factor (0 to 1)
      const pseudoRandom = Math.abs(Math.sin(h + i * 23.7)) * 55 + 10;
      calculatedHeights.push(pseudoRandom * (0.4 + factor * 0.6));
    }
    return calculatedHeights;
  }, [songId, songTitle]);

  const activePercent = duration > 0 ? progress / duration : 0;
  const currentPercent = isDragging && dragPercent !== null ? dragPercent : activePercent;

  // Format seconds to mm:ss
  const formatTime = (time: number) => {
    if (isNaN(time) || time < 0) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Seek logic based on mouse clientX
  const getPercentFromX = (clientX: number): number => {
    if (!containerRef.current) return 0;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    return Math.max(0, Math.min(1, x / rect.width));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Left click only
    setIsDragging(true);
    onDragStateChange?.(true);
    const pct = getPercentFromX(e.clientX);
    setDragPercent(pct);
    onSeek(pct * duration);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const pct = getPercentFromX(e.clientX);
      setDragPercent(pct);
      onSeek(pct * duration);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      onDragStateChange?.(false);
      setDragPercent(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, duration, onSeek, onDragStateChange]);

  const handleMouseMoveContainer = (e: React.MouseEvent) => {
    const pct = getPercentFromX(e.clientX);
    setHoverPercent(pct);
  };

  const handleMouseLeaveContainer = () => {
    setHoverPercent(null);
  };

  const hoverTime = hoverPercent !== null ? hoverPercent * duration : 0;

  return (
    <div className="w-full flex flex-col space-y-3 select-none">
      {/* Waveform Seeker Container */}
      <div
        ref={containerRef}
        className="relative w-full h-16 flex items-center justify-between cursor-pointer group/waveform"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMoveContainer}
        onMouseLeave={handleMouseLeaveContainer}
      >
        {/* Floating seek hover timeline cursor */}
        {hoverPercent !== null && (
          <div
            className="absolute top-0 bottom-0 w-[1.5px] pointer-events-none z-10 transition-all duration-75"
            style={{
              left: `${hoverPercent * 100}%`,
              backgroundColor: palette.primary,
              boxShadow: `0 0 8px ${palette.primary}`,
            }}
          />
        )}

        {/* Hover Time Tooltip */}
        {hoverPercent !== null && (
          <div
            className="absolute -top-7 transform -translate-x-1/2 px-2.5 py-1 text-[10px] font-black text-black bg-white rounded-md shadow-lg pointer-events-none z-20 flex items-center justify-center transition-all duration-100"
            style={{
              left: `${hoverPercent * 100}%`,
            }}
          >
            {formatTime(hoverTime)}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45" />
          </div>
        )}

        {/* The Waveform Visualization */}
        <div className="w-full h-full flex items-center justify-between gap-[3.5px] items-stretch py-2">
          {heights.map((height, i) => {
            const barPercent = i / (barCount - 1);
            const isActive = barPercent <= currentPercent;
            const isHovered = hoverPercent !== null && barPercent <= hoverPercent;

            return (
              <div
                key={i}
                className="flex-1 flex items-center justify-center h-full"
              >
                <div
                  className="w-full rounded-full transition-all duration-300 ease-out"
                  style={{
                    height: `${height}%`,
                    backgroundImage: isActive
                      ? `linear-gradient(to top, ${palette.primary} 30%, #ffffff 100%)`
                      : 'none',
                    backgroundColor: isActive
                      ? 'transparent'
                      : isHovered
                      ? 'rgba(255,255,255,0.45)'
                      : 'rgba(255,255,255,0.12)',
                    boxShadow: isActive
                      ? `0 0 6px rgba(${palette.primaryRaw[0]}, ${palette.primaryRaw[1]}%, ${palette.primaryRaw[2]}%, 0.15)`
                      : 'none',
                    transform: isHovered && !isActive ? 'scaleY(1.15)' : 'none',
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Time Info Underlay */}
      <div className="flex items-center justify-between text-[11px] font-bold tracking-wider text-zinc-400/80 px-1">
        <span className="tabular-nums transition-colors hover:text-white duration-200">
          {formatTime(progress)}
        </span>
        <span className="tabular-nums transition-colors hover:text-white duration-200">
          {formatTime(duration)}
        </span>
      </div>
    </div>
  );
};
