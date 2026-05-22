'use client';

import React, { useEffect, useRef } from 'react';
import { ColorPalette } from '../../hooks/useColorPalette';
import { getAudioAnalyser } from '../../hooks/useAudioAnalysis';

interface MiniVisualizerProps {
  audioRef: React.RefObject<HTMLAudioElement | null>;
  palette: ColorPalette;
  isPlaying: boolean;
}

export const MiniVisualizer: React.FC<MiniVisualizerProps> = ({
  audioRef,
  palette,
  isPlaying,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = canvas.width;
    let height = canvas.height;

    // Fixed size for overlay
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      width = canvas.width;
      height = canvas.height;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resize();
    window.addEventListener('resize', resize);

    let analyser: AnalyserNode | null = null;
    let dataArray = new Uint8Array(0);
    
    // Internal smoothing fader levels for 5 equalizer bars
    const smoothedValues = [0, 0, 0, 0, 0];

    const draw = () => {
      if (!analyser && audioRef.current) {
        analyser = getAudioAnalyser(audioRef.current);
        if (analyser) {
          dataArray = new Uint8Array(analyser.frequencyBinCount);
        }
      }

      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(dataArray);
      } else {
        if (dataArray.length > 0) {
          for (let i = 0; i < dataArray.length; i++) {
            dataArray[i] *= 0.85;
          }
        }
      }

      const clientWidth = width / window.devicePixelRatio;
      const clientHeight = height / window.devicePixelRatio;

      ctx.clearRect(0, 0, clientWidth, clientHeight);

      // We draw 5 beautiful vertical equalizer bars at the bottom of the thumbnail
      const barCount = 5;
      const barWidth = 4;
      const gap = 3;
      const totalWidth = barCount * barWidth + (barCount - 1) * gap;
      const startX = (clientWidth - totalWidth) / 2;
      const maxBarHeight = clientHeight * 0.65;

      // Group frequencies for the 5 bars:
      // Bar 0: Sub-bass (bin 1-2)
      // Bar 1: Mid-bass (bin 3-5)
      // Bar 2: Low-mids (bin 6-10)
      // Bar 3: High-mids (bin 11-18)
      // Bar 4: Highs (bin 19-30)
      const binRanges = [
        [1, 2],
        [3, 5],
        [6, 10],
        [11, 18],
        [19, 30]
      ];

      for (let i = 0; i < barCount; i++) {
        let sum = 0;
        const [start, end] = binRanges[i];
        if (dataArray.length > 0) {
          for (let j = start; j <= end; j++) {
            sum += dataArray[j] || 0;
          }
          const average = sum / (end - start + 1);
          const rawVal = (average / 255) * maxBarHeight;
          smoothedValues[i] = smoothedValues[i] * 0.75 + rawVal * 0.25;
        } else {
          smoothedValues[i] *= 0.85;
        }

        // Make sure there is always a tiny breathing visual activity when playing
        const baseHeight = isPlaying ? 3 : 1;
        const finalBarHeight = Math.max(baseHeight, smoothedValues[i]);

        const x = startX + i * (barWidth + gap);
        const y = clientHeight - finalBarHeight - 4; // 4px padding from bottom

        // Sleek round rect bar path
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, barWidth, finalBarHeight, 1.5);
        } else {
          ctx.rect(x, y, barWidth, finalBarHeight);
        }

        // Draw with luxurious gradient and high glowing shadows
        const gradient = ctx.createLinearGradient(x, y, x, y + finalBarHeight);
        gradient.addColorStop(0, palette.primary || '#10b981');
        gradient.addColorStop(1, palette.secondary || '#06b6d4');

        ctx.fillStyle = gradient;
        ctx.shadowBlur = 4;
        ctx.shadowColor = palette.primary || 'rgba(16, 185, 129, 0.6)';
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [audioRef, palette, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none bg-black/40 backdrop-blur-[1px] transition-opacity duration-500 z-10"
    />
  );
};
