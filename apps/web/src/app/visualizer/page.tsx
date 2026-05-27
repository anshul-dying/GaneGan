'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { 
  Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, 
  Volume2, VolumeX, Maximize2, Minimize2, ChevronLeft, 
  Activity, Sliders, Palette, Music, ListMusic, MicOff
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePlayerStore, Song } from '@/store/usePlayerStore';
import { useTerms } from '@/hooks/useTerms';
import { useColorPalette } from '@/hooks/useColorPalette';
import { getAudioAnalyser } from '@/hooks/useAudioAnalysis';
import { cn, isValidImageUrl } from '@/lib/utils';

// Preset Types
type VisualizerPreset = 'circular' | 'bars' | 'wave';
type ColorMode = 'sync' | 'emerald' | 'purple' | 'red' | 'blue';

export default function VisualizerPage() {
  const { 
    currentSong, isPlaying, togglePlay, volume, next, previous, 
    setVolume, repeat, cycleRepeat, shuffle, toggleShuffle,
    audioElement, showQueue, toggleQueue, vocalCut, toggleVocalCut
  } = usePlayerStore();
  const { t, isBrainrotMode } = useTerms();
  
  // UI states
  const [activePreset, setActivePreset] = useState<VisualizerPreset>('circular');
  const [colorMode, setColorMode] = useState<ColorMode>('sync');
  const [sensitivity, setSensitivity] = useState<number>(1.0); // 0.5x, 1.0x, 1.8x
  const [isTrueFullscreen, setIsTrueFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDraggingProgress, setIsDraggingProgress] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Parse image and audio info safely
  const getImageUrl = (song: Song | null) => {
    if (!song || !song.image) return '';
    const lastImg = song.image[song.image.length - 1];
    const url = lastImg.link || lastImg.url || '';
    if (!isValidImageUrl(url) || url.includes('jiosaavn.com/_i/')) return '';
    return url;
  };

  const imageUrl = getImageUrl(currentSong);
  const palette = useColorPalette(imageUrl);

  // Determine active colors based on selected ColorMode
  const getVisualizerColors = (): { primary: string; secondary: string } => {
    switch (colorMode) {
      case 'emerald':
        return { primary: 'hsl(160, 84%, 49%)', secondary: 'hsl(160, 84%, 15%)' };
      case 'purple':
        return { primary: 'hsl(270, 90%, 60%)', secondary: 'hsl(270, 90%, 18%)' };
      case 'red':
        return { primary: 'hsl(350, 90%, 52%)', secondary: 'hsl(350, 90%, 15%)' };
      case 'blue':
        return { primary: 'hsl(210, 90%, 50%)', secondary: 'hsl(210, 90%, 15%)' };
      case 'sync':
      default:
        return { 
          primary: palette.primary, 
          secondary: `hsl(${palette.secondaryRaw[0]}, ${palette.secondaryRaw[1]}%, 12%)` 
        };
    }
  };

  const colors = getVisualizerColors();

  // Track progress and metadata updates from shared global audio node
  useEffect(() => {
    if (!audioElement) return;

    const handleTimeUpdate = () => {
      if (!isDraggingProgress) {
        setProgress(audioElement.currentTime);
      }
    };
    
    const handleLoadedMetadata = () => {
      setDuration(audioElement.duration || 0);
    };

    // Delayed to next tick to avoid cascading renders warning
    const timer = setTimeout(() => {
      setProgress(audioElement.currentTime);
      setDuration(audioElement.duration || 0);
    }, 0);

    audioElement.addEventListener('timeupdate', handleTimeUpdate);
    audioElement.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      clearTimeout(timer);
      audioElement.removeEventListener('timeupdate', handleTimeUpdate);
      audioElement.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [audioElement, isDraggingProgress]);

  // Handle manual tracking/seeking
  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setProgress(val);
    const el = usePlayerStore.getState().audioElement;
    if (el) {
      el.currentTime = val;
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Setup High-DPI Canvas Resizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  // Primary Canvas Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;
    let wavePhase = 0;

    // Persistent coordinates for Circular Particle orbits
    interface Particle {
      angle: number;
      distance: number;
      speed: number;
      size: number;
      alpha: number;
    }
    const circularParticles: Particle[] = [];
    for (let i = 0; i < 60; i++) {
      circularParticles.push({
        angle: Math.random() * Math.PI * 2,
        distance: 100 + Math.random() * 180,
        speed: (Math.random() * 0.008 + 0.002),
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.5 + 0.3
      });
    }

    // Persistent floating particles for Particle Wave
    interface WaveParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
    }
    const waveParticles: WaveParticle[] = [];
    for (let i = 0; i < 40; i++) {
      waveParticles.push({
        x: Math.random() * 1000,
        y: Math.random() * 500,
        vx: Math.random() * 0.4 + 0.1,
        vy: Math.random() * 0.2 - 0.1,
        size: Math.random() * 2.5 + 0.5,
        alpha: Math.random() * 0.4 + 0.2
      });
    }

    // Frequency peak holders for Peak indicators in Bars mode
    const barPeaks = Array(64).fill(0);
    const barPeakSpeeds = Array(64).fill(0);

    // Dynamic rendering function
    const render = () => {
      time += 0.01;
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      // Reset transforms
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Clean background with a slight motion blur trail (persistence)
      ctx.fillStyle = 'rgba(7, 7, 10, 0.16)';
      ctx.fillRect(0, 0, width, height);

      // Fetch active audio analyzer
      const analyser = getAudioAnalyser(audioElement);
      const isActuallyPlaying = isPlaying && !!audioElement;
      
      const bufferLength = analyser ? analyser.frequencyBinCount : 128;
      const dataArray = new Uint8Array(bufferLength);

      if (isActuallyPlaying && analyser) {
        analyser.getByteFrequencyData(dataArray);
        if (vocalCut) {
          // Smoothly blend the bass (bin 1) and highs (bin 25) across the vocal mid-range (bins 2 to 24)
          // This keeps the visualizer full and highly active without reacting to vocal peaks
          const bassVal = dataArray[1] || 0;
          const highsVal = dataArray[25] || 0;
          for (let i = 2; i <= 24; i++) {
            const ratio = (i - 2) / (24 - 2);
            const blendedVal = (bassVal * (1 - ratio)) + (highsVal * ratio);
            dataArray[i] = Math.round(blendedVal * 0.85 + (dataArray[i] || 0) * 0.08);
          }
        }
      } else {
        // Mock breathing frequencies for the elegant idle drift state
        for (let i = 0; i < bufferLength; i++) {
          const sine1 = Math.sin(i * 0.08 + time * 1.5) * 20;
          const sine2 = Math.cos(i * 0.15 - time * 0.8) * 10;
          const noise = Math.sin(i * 0.4 + time * 3.5) * 4;
          const base = 25 + Math.sin(time * 0.5) * 10;
          dataArray[i] = Math.max(0, base + sine1 + sine2 + noise);
        }
      }

      // Collect specific frequency segments for styling
      let bass = 0;
      let mids = 0;
      let highs = 0;

      const bassCount = Math.floor(bufferLength * 0.15);
      const midsCount = Math.floor(bufferLength * 0.4);
      const highsCount = Math.floor(bufferLength * 0.45);

      for (let i = 0; i < bassCount; i++) bass += dataArray[i] || 0;
      for (let i = bassCount; i < bassCount + midsCount; i++) mids += dataArray[i] || 0;
      for (let i = bassCount + midsCount; i < bufferLength; i++) highs += dataArray[i] || 0;

      const rawBass = bassCount > 0 ? (bass / bassCount) / 255 : 0;
      const rawMids = midsCount > 0 ? (mids / midsCount) / 255 : 0;
      const rawHighs = highsCount > 0 ? (highs / highsCount) / 255 : 0;
      const rawIntensity = (rawBass * 0.5) + (rawMids * 0.3) + (rawHighs * 0.2);

      // Multipliers based on sensitivity
      const adjBass = Math.min(1.0, rawBass * sensitivity);
      const adjMids = Math.min(1.0, rawMids * sensitivity);
      const adjHighs = Math.min(1.0, rawHighs * sensitivity);
      const adjIntensity = Math.min(1.0, rawIntensity * sensitivity);

      // Render preset components
      if (activePreset === 'circular') {
        // --- Circular Halo Visualizer ---
        const cx = width / 2;
        const cy = height / 2 - 30; // Shift upward slightly to account for the overlay bars
        const baseRadius = Math.min(width, height) * 0.14 + adjBass * 42;

        // Radial shadow glow
        ctx.shadowBlur = 24 + adjBass * 32;
        ctx.shadowColor = colors.primary;

        // Draw frequency waves
        const pointsCount = 120;
        ctx.beginPath();
        for (let i = 0; i <= pointsCount; i++) {
          const angle = (i / pointsCount) * Math.PI * 2;
          // Loop data index back and forth to keep circle symmetric
          const dataIndex = Math.floor(Math.abs(Math.sin(angle)) * (bufferLength * 0.6));
          const fValue = (dataArray[dataIndex] || 0) * (sensitivity * 0.36);
          const r = baseRadius + fValue;
          const px = cx + Math.cos(angle) * r;
          const py = cy + Math.sin(angle) * r;

          if (i === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.closePath();
        ctx.strokeStyle = colors.primary;
        ctx.lineWidth = 3.5 + adjHighs * 2;
        ctx.stroke();

        // Inner Morphing liquid core blob (reacting to vocals/mids)
        ctx.shadowBlur = 10 + adjMids * 15;
        const coreGradient = ctx.createLinearGradient(cx - baseRadius, cy - baseRadius, cx + baseRadius, cy + baseRadius);
        coreGradient.addColorStop(0, colors.primary);
        coreGradient.addColorStop(1, colors.secondary);

        ctx.beginPath();
        const corePoints = 12;
        for (let i = 0; i <= corePoints; i++) {
          const angle = (i / corePoints) * Math.PI * 2;
          const wave = Math.sin(angle * 3 + time * 4) * (5 + adjMids * 15);
          const r = (baseRadius * 0.70) + wave;
          const px = cx + Math.cos(angle) * r;
          const py = cy + Math.sin(angle) * r;

          if (i === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.closePath();
        ctx.fillStyle = coreGradient;
        ctx.globalAlpha = 0.35 + adjBass * 0.15;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // Rotating star/spark particles
        ctx.shadowBlur = 0; // Disable shadows for minor particles to optimize FPS
        circularParticles.forEach((p) => {
          // Accelerate rotation during high bass kicks
          p.angle += p.speed * (1.0 + adjBass * 2.5);
          const radiusMultiplier = 1.0 + adjBass * 0.25;
          const px = cx + Math.cos(p.angle) * p.distance * radiusMultiplier;
          const py = cy + Math.sin(p.angle) * p.distance * radiusMultiplier;

          ctx.beginPath();
          ctx.arc(px, py, p.size * (1.0 + adjHighs), 0, Math.PI * 2);
          ctx.fillStyle = colors.primary;
          ctx.globalAlpha = p.alpha * (0.6 + adjIntensity * 0.4);
          ctx.fill();
        });
        ctx.globalAlpha = 1.0;

      } else if (activePreset === 'bars') {
        // --- Sleek Spectrum Bars ---
        const barWidth = Math.max(2, (width - 120) / 64);
        const gap = 3;
        const totalW = 64 * barWidth;
        const startX = (width - totalW) / 2;
        const bottomY = height - 120;
        const maxBarH = height * 0.5;

        for (let i = 0; i < 64; i++) {
          // Map frequency data index with exponential scaling for better low/high visuals
          const dataIndex = Math.floor(Math.pow(i / 63, 1.2) * (bufferLength * 0.75));
          const rawVal = dataArray[dataIndex] || 0;
          const barH = Math.max(4, rawVal * (maxBarH / 255) * sensitivity);

          // Update peak indicator values with floating gravity
          if (barH > barPeaks[i]) {
            barPeaks[i] = barH;
            barPeakSpeeds[i] = 0;
          } else {
            barPeakSpeeds[i] += 0.25; // Constant gravity pull
            barPeaks[i] = Math.max(0, barPeaks[i] - barPeakSpeeds[i]);
          }

          const bx = startX + i * barWidth;
          const by = bottomY - barH;

          // Create beautiful vertical neon gradient
          const barGrad = ctx.createLinearGradient(bx, bottomY, bx, by);
          barGrad.addColorStop(0, colors.secondary);
          barGrad.addColorStop(0.5, colors.primary);
          barGrad.addColorStop(1, '#ffffff');

          // Draw the spectrum bar
          ctx.shadowBlur = 8 + adjBass * 10;
          ctx.shadowColor = colors.primary;
          ctx.fillStyle = barGrad;
          
          // Draw clean rounded pill bars
          ctx.beginPath();
          ctx.roundRect(bx, by, barWidth - gap, barH, [4, 4, 0, 0]);
          ctx.fill();

          // Draw peak dot with full color
          ctx.shadowBlur = 4;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(bx + (barWidth - gap) / 2, bottomY - barPeaks[i] - 6, Math.max(1.5, (barWidth - gap) / 3.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;

      } else {
        // --- Cosmic Aurora Particle Wave ---
        wavePhase += 0.008 + adjIntensity * 0.035; // Accelerate waves to intensity
        const baseMidY = height / 2 - 30;
        const waveCount = 3;
        
        ctx.shadowBlur = 15 + adjHighs * 15;
        ctx.shadowColor = colors.primary;

        for (let w = 0; w < waveCount; w++) {
          const wAlpha = 0.8 - w * 0.25;
          const wAmp = (height * 0.12 + adjBass * 65) * (1.0 - w * 0.25);
          const wFreq = 0.003 + w * 0.0018;
          const wSpeed = wavePhase * (1.0 - w * 0.15);

          ctx.beginPath();
          ctx.lineWidth = 3 - w * 0.8;

          // Create horizontal linear gradient across the wave curve
          const lineGrad = ctx.createLinearGradient(50, 0, width - 50, 0);
          lineGrad.addColorStop(0, colors.secondary);
          lineGrad.addColorStop(0.5, colors.primary);
          lineGrad.addColorStop(1, colors.secondary);

          ctx.strokeStyle = lineGrad;
          ctx.globalAlpha = wAlpha;

          for (let x = 0; x <= width; x += 12) {
            // Map horizontal index to frequency components
            const dataIndex = Math.floor((x / width) * (bufferLength * 0.65));
            const rawVal = dataArray[dataIndex] || 0;
            const audioDisplacement = rawVal * 0.38 * sensitivity * Math.sin(x * 0.06 + wSpeed);

            const y = baseMidY + 
                      Math.sin(x * wFreq + wSpeed) * wAmp + 
                      Math.cos(x * 0.008 - wSpeed * 0.4) * (wAmp * 0.4) +
                      audioDisplacement;

            if (x === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
        }

        // Auroral cosmic floaters
        ctx.shadowBlur = 0;
        waveParticles.forEach((p) => {
          // Wrap screen coordinates
          p.x = (p.x + p.vx * (1.0 + adjBass * 2.0)) % width;
          // Slowly oscillate vertically
          const oscY = Math.sin(time + p.x * 0.005) * 20 * adjIntensity;
          p.y = (p.y + p.vy + oscY) % height;
          if (p.y < 0) p.y += height;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1.0 + adjHighs * 1.5), 0, Math.PI * 2);
          ctx.fillStyle = colors.primary;
          ctx.globalAlpha = p.alpha * (0.6 + adjIntensity * 0.4);
          ctx.fill();
        });
        ctx.globalAlpha = 1.0;
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [audioElement, isPlaying, activePreset, colorMode, sensitivity, colors.primary, colors.secondary, vocalCut]);

  // Direct player actions
  const handleTogglePlay = useCallback(async () => {
    const el = usePlayerStore.getState().audioElement;
    if (!el) {
      togglePlay();
      return;
    }

    if (isPlaying) {
      // Linear volume fade out
      const startVol = el.volume;
      const steps = 10;
      const durationTime = 200;
      const intervalTime = durationTime / steps;
      for (let i = 0; i <= steps; i++) {
        const currentEl = usePlayerStore.getState().audioElement;
        if (!currentEl) break;
        currentEl.volume = startVol * (1 - i / steps);
        await new Promise(r => setTimeout(r, intervalTime));
      }
      togglePlay();
    } else {
      el.volume = 0;
      togglePlay();
    }
  }, [isPlaying, togglePlay]);

  const handleNext = useCallback(async () => {
    const el = usePlayerStore.getState().audioElement;
    if (el && isPlaying) {
      const startVol = el.volume;
      const steps = 10;
      const durationTime = 200;
      const intervalTime = durationTime / steps;
      for (let i = 0; i <= steps; i++) {
        const currentEl = usePlayerStore.getState().audioElement;
        if (!currentEl) break;
        currentEl.volume = startVol * (1 - i / steps);
        await new Promise(r => setTimeout(r, intervalTime));
      }
    }
    next();
  }, [isPlaying, next]);

  const handlePrevious = useCallback(async () => {
    const el = usePlayerStore.getState().audioElement;
    if (el && isPlaying) {
      const startVol = el.volume;
      const steps = 10;
      const durationTime = 200;
      const intervalTime = durationTime / steps;
      for (let i = 0; i <= steps; i++) {
        const currentEl = usePlayerStore.getState().audioElement;
        if (!currentEl) break;
        currentEl.volume = startVol * (1 - i / steps);
        await new Promise(r => setTimeout(r, intervalTime));
      }
    }
    previous();
  }, [isPlaying, previous]);

  // Volume control slider handler
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
  };

  const getVolumeIcon = () => {
    if (volume === 0) return <VolumeX size={18} className="text-zinc-400" />;
    return <Volume2 size={18} className="text-zinc-400" />;
  };

  return (
    <div className={cn(
      "w-full h-full bg-zinc-950/20 text-white relative select-none flex flex-col justify-between overflow-hidden",
      isTrueFullscreen ? "fixed inset-0 z-50 bg-black p-6" : "absolute inset-0 p-4 md:p-6"
    )}>
      {/* Background HTML5 Canvas */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none" 
      />

      {/* Dynamic Overlay Gradient Layer to blend visualizer with layout controls */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/60 pointer-events-none z-10" />

      {/* TOP Glass Controller Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 z-20 relative">
        {/* Back navigation & Page title */}
        <div className="flex items-center gap-3">
          <Link 
            href="/"
            onClick={() => {
              if (isTrueFullscreen) setIsTrueFullscreen(false);
            }}
            className="p-2 bg-zinc-900/40 border border-white/5 backdrop-blur-md rounded-xl hover:bg-zinc-800/60 hover:scale-105 active:scale-95 transition flex items-center justify-center cursor-pointer shadow-lg"
          >
            <ChevronLeft size={20} />
          </Link>
          <div>
            <h1 className="font-extrabold text-lg md:text-xl flex items-center gap-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
              <Activity className="text-emerald-400 animate-pulse" size={22} />
              {t('navVisualizer')}
            </h1>
            <p className="text-[10px] md:text-xs text-zinc-400 font-medium tracking-wide">
              {isBrainrotMode 
                ? "MAXIMUM AURA SYNC ENGINE 🗿🔥" 
                : "REAL-TIME HIGH-FIDELITY SPECTRUM ANALYZER"}
            </p>
          </div>
        </div>

        {/* Dynamic Controls Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Preset Selector */}
          <div className="flex items-center bg-zinc-950/45 border border-white/5 backdrop-blur-xl p-1 rounded-xl shadow-xl">
            <button 
              onClick={() => setActivePreset('circular')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-300",
                activePreset === 'circular' 
                  ? "bg-white text-zinc-950 shadow-md font-bold hover:scale-102" 
                  : "text-zinc-400 hover:text-white"
              )}
            >
              {isBrainrotMode ? "Sigma Pulsar 🌀" : "Circular Halo"}
            </button>
            <button 
              onClick={() => setActivePreset('bars')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-300",
                activePreset === 'bars' 
                  ? "bg-white text-zinc-950 shadow-md font-bold hover:scale-102" 
                  : "text-zinc-400 hover:text-white"
              )}
            >
              {isBrainrotMode ? "Aura Frequencies 📊" : "Frequency Bars"}
            </button>
            <button 
              onClick={() => setActivePreset('wave')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-300",
                activePreset === 'wave' 
                  ? "bg-white text-zinc-950 shadow-md font-bold hover:scale-102" 
                  : "text-zinc-400 hover:text-white"
              )}
            >
              {isBrainrotMode ? "Ohio Aurora 🌌" : "Particle Wave"}
            </button>
          </div>

          {/* Color Mode Selector */}
          <div className="flex items-center bg-zinc-950/45 border border-white/5 backdrop-blur-xl p-1 rounded-xl shadow-xl">
            <button 
              onClick={() => setColorMode('sync')}
              title={isBrainrotMode ? "Vibe Lock 🎨" : "Sync Art Palette"}
              className={cn(
                "p-1.5 rounded-lg cursor-pointer transition",
                colorMode === 'sync' ? "bg-zinc-800 text-emerald-400" : "text-zinc-400 hover:text-white"
              )}
            >
              <Palette size={16} />
            </button>
            <button 
              onClick={() => setColorMode('emerald')}
              title={isBrainrotMode ? "Brat Green 💚" : "Emerald Green"}
              className={cn(
                "w-5 h-5 rounded-full bg-emerald-500 border border-white/10 m-1 cursor-pointer transition hover:scale-110",
                colorMode === 'emerald' ? "ring-2 ring-white scale-110" : ""
              )}
            />
            <button 
              onClick={() => setColorMode('purple')}
              title={isBrainrotMode ? "Grimace Purple 💜" : "Cosmic Purple"}
              className={cn(
                "w-5 h-5 rounded-full bg-violet-600 border border-white/10 m-1 cursor-pointer transition hover:scale-110",
                colorMode === 'purple' ? "ring-2 ring-white scale-110" : ""
              )}
            />
            <button 
              onClick={() => setColorMode('red')}
              title={isBrainrotMode ? "Ohio Fire ❤️" : "Sunset Red"}
              className={cn(
                "w-5 h-5 rounded-full bg-rose-600 border border-white/10 m-1 cursor-pointer transition hover:scale-110",
                colorMode === 'red' ? "ring-2 ring-white scale-110" : ""
              )}
            />
            <button 
              onClick={() => setColorMode('blue')}
              title={isBrainrotMode ? "Blue Aura 💙" : "Electric Blue"}
              className={cn(
                "w-5 h-5 rounded-full bg-blue-600 border border-white/10 m-1 cursor-pointer transition hover:scale-110",
                colorMode === 'blue' ? "ring-2 ring-white scale-110" : ""
              )}
            />
          </div>

          {/* Sensitivity Modifier */}
          <div className="flex items-center bg-zinc-950/45 border border-white/5 backdrop-blur-xl p-1 rounded-xl shadow-xl">
            <Sliders size={14} className="text-zinc-500 ml-2 mr-1" />
            <button 
              onClick={() => setSensitivity(0.5)}
              className={cn(
                "px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer transition",
                sensitivity === 0.5 ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-white"
              )}
              title="Smooth & relaxed visualizations"
            >
              {isBrainrotMode ? "Mewing 🤫" : "Chill"}
            </button>
            <button 
              onClick={() => setSensitivity(1.0)}
              className={cn(
                "px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer transition",
                sensitivity === 1.0 ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-white"
              )}
              title="Standard spectrum calibration"
            >
              {isBrainrotMode ? "Rizzler ⚡" : "Standard"}
            </button>
            <button 
              onClick={() => setSensitivity(1.7)}
              className={cn(
                "px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer transition",
                sensitivity === 1.7 ? "bg-zinc-800 text-rose-400" : "text-zinc-500 hover:text-rose-400"
              )}
              title="Ultra responsive explosive spikes"
            >
              {isBrainrotMode ? "Crashout 🔥" : "Extreme"}
            </button>
          </div>

          {/* Vocal Cut / Beat Focus Toggle */}
          <button 
            onClick={toggleVocalCut}
            className={cn(
              "p-2 border backdrop-blur-xl rounded-xl hover:scale-105 active:scale-95 cursor-pointer shadow-lg transition flex items-center justify-center gap-1.5 text-xs font-bold",
              vocalCut 
                ? "bg-emerald-500/25 border-emerald-500/35 text-emerald-400 font-extrabold shadow-[0_0_15px_rgba(52,211,153,0.2)]" 
                : "bg-zinc-950/45 border-white/5 text-zinc-400 hover:text-white"
            )}
            title={isBrainrotMode ? "Filter Ohio brainrot speech 🎙️❌" : "Filter vocals to focus visualizer on the instrumentals"}
          >
            <MicOff size={15} className={cn(vocalCut && "animate-pulse")} />
            <span className="hidden sm:inline">
              {vocalCut 
                ? (isBrainrotMode ? "Ohio Beat Sync 🗿" : "Vocal Cut Active") 
                : (isBrainrotMode ? "Yap Filter 🤫" : "Vocal Cut")}
            </span>
          </button>

          {/* Immersive Viewport Toggle */}
          <button 
            onClick={() => setIsTrueFullscreen(prev => !prev)}
            className="p-2 bg-zinc-950/45 border border-white/5 backdrop-blur-xl rounded-xl hover:bg-zinc-850/60 hover:scale-105 active:scale-95 cursor-pointer shadow-lg transition flex items-center justify-center"
            title="Toggle True Cinematic Fullscreen"
          >
            {isTrueFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>

      {/* Empty State Banner (if no current song is loaded) */}
      {!currentSong && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-10 pointer-events-none select-none">
          <div className="p-5 rounded-2xl bg-zinc-950/50 border border-white/5 backdrop-blur-2xl max-w-sm pointer-events-auto shadow-2xl">
            <Music size={40} className="text-emerald-400 mx-auto mb-3 animate-bounce" />
            <h2 className="text-md font-bold mb-1">
              {isBrainrotMode ? "Aura Core Idle 💀" : "Audio Element Silent"}
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed mb-4">
              {isBrainrotMode 
                ? "Secure a banger from the Sigma Lair database to kickstart real-time aura sweeps!" 
                : "No active music source detected. Start playing a track, then watch the spectrum ignite!"}
            </p>
            <Link
              href="/"
              onClick={() => {
                if (isTrueFullscreen) setIsTrueFullscreen(false);
              }}
              className="inline-block px-4 py-2 bg-white text-zinc-950 font-bold rounded-xl text-xs hover:scale-103 cursor-pointer shadow-md transition"
            >
              {isBrainrotMode ? "Spawn Bangers 🗿" : "Find Music"}
            </Link>
          </div>
        </div>
      )}

      {/* BOTTOM IMMERSIVE CONTROLLER BOARD */}
      {currentSong && (
        <div className="flex flex-col gap-3.5 z-20 relative w-full max-w-4xl mx-auto bg-zinc-950/40 border border-white/5 backdrop-blur-2xl p-4 md:p-5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.65)] hover:border-white/10 transition-all duration-300">
          
          {/* Top Panel: Track Details + Progress Timeline */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Song Cover Art & Description */}
            <div className="flex items-center gap-3 w-full md:w-auto min-w-0">
              <div className="w-12 h-12 md:w-14 md:h-14 relative bg-zinc-800 rounded-xl overflow-hidden shadow-lg border border-white/5 flex-shrink-0">
                {imageUrl ? (
                  <Image 
                    src={imageUrl} 
                    alt={currentSong.name} 
                    fill 
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-500">
                    <Music size={20} />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-xs md:text-sm font-bold truncate text-white" title={currentSong.name}>
                  {currentSong.name}
                </h3>
                <p className="text-[10px] md:text-xs text-zinc-400 truncate mt-0.5">
                  {currentSong.artists?.primary?.length > 0 ? (
                    currentSong.artists.primary.map((artist, idx) => (
                      <span key={artist.id}>
                        <span className="hover:underline text-zinc-300 transition-colors">
                          {artist.name}
                        </span>
                        {idx < currentSong.artists.primary.length - 1 ? ', ' : ''}
                      </span>
                    ))
                  ) : (
                    <span>{currentSong.primaryArtists}</span>
                  )}
                </p>
              </div>
            </div>

            {/* Timeline Progress Slider */}
            <div className="flex items-center gap-2.5 w-full md:flex-1">
              <span className="text-[10px] font-mono text-zinc-400 min-w-[32px] text-right">
                {formatTime(progress)}
              </span>
              
              <div className="relative flex-1 h-1 bg-zinc-700/60 rounded-full cursor-pointer flex items-center group">
                <input 
                  type="range" 
                  min="0"
                  max={duration || 100}
                  value={progress}
                  onChange={handleProgressChange}
                  onMouseDown={() => setIsDraggingProgress(true)}
                  onMouseUp={() => setIsDraggingProgress(false)}
                  className="absolute w-full h-2 bg-transparent opacity-0 z-10 cursor-pointer appearance-none"
                />
                {/* Visual Glass gradient fill */}
                <div 
                  className="absolute left-0 top-0 h-full rounded-full transition-all duration-75 pointer-events-none"
                  style={{
                    width: `${duration > 0 ? (progress / duration) * 100 : 0}%`,
                    backgroundImage: `linear-gradient(to right, ${colors.primary}, #ffffff)`,
                    boxShadow: `0 0 10px ${colors.primary}`
                  }}
                />
                <div className="w-full h-full bg-zinc-700/30 rounded-full" />
              </div>

              <span className="text-[10px] font-mono text-zinc-400 min-w-[32px]">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Bottom Panel: Player Buttons & Volume Controls */}
          <div className="flex items-center justify-between gap-4 mt-1">
            
            {/* Ambient Secondary Indicator / Shuffle */}
            <div className="flex items-center gap-4">
              <button 
                onClick={toggleShuffle}
                title={isBrainrotMode ? "Ohio Mode (Shuffle)" : "Shuffle"}
                className="p-1 focus:outline-none cursor-pointer"
              >
                <Shuffle 
                  size={18} 
                  className={cn(
                    "transition hover:scale-110",
                    shuffle ? "text-emerald-400 font-bold" : "text-zinc-400 hover:text-white"
                  )}
                />
              </button>
            </div>

            {/* Center Controls */}
            <div className="flex items-center gap-5">
              <button 
                onClick={handlePrevious}
                className="p-1.5 text-zinc-400 hover:text-white cursor-pointer transition active:scale-95 focus:outline-none"
                title="Previous track"
              >
                <SkipBack size={20} />
              </button>

              <button 
                onClick={handleTogglePlay}
                className="w-10 h-10 md:w-11 md:h-11 bg-white hover:scale-105 active:scale-95 text-zinc-950 rounded-full flex items-center justify-center shadow-lg transition cursor-pointer focus:outline-none"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause size={18} fill="currentColor" />
                ) : (
                  <Play size={18} fill="currentColor" className="ml-1" />
                )}
              </button>

              <button 
                onClick={handleNext}
                className="p-1.5 text-zinc-400 hover:text-white cursor-pointer transition active:scale-95 focus:outline-none"
                title="Next track"
              >
                <SkipForward size={20} />
              </button>
            </div>

            {/* Repeat, Queue & Volume controls */}
            <div className="flex items-center gap-4">
              <button 
                onClick={toggleQueue}
                title={isBrainrotMode ? "Rizzler's Lineup (Queue)" : "Queue"}
                className="p-1 focus:outline-none cursor-pointer"
              >
                <ListMusic 
                  size={18} 
                  className={cn(
                    "transition hover:scale-110",
                    showQueue ? "text-emerald-400 font-bold" : "text-zinc-400 hover:text-white"
                  )} 
                />
              </button>

              <button 
                onClick={cycleRepeat}
                title={isBrainrotMode ? "Mew Mode 🤫 (Repeat)" : "Repeat"}
                className="p-1 relative focus:outline-none cursor-pointer"
              >
                <Repeat 
                  size={18} 
                  className={cn(
                    "transition hover:scale-110",
                    repeat !== 'off' ? "text-emerald-400 font-bold" : "text-zinc-400 hover:text-white"
                  )}
                />
                {repeat === 'one' && (
                  <span className="absolute -top-1.5 -right-1 text-[8px] font-extrabold text-emerald-400">1</span>
                )}
              </button>

              {/* Volume slide */}
              <div className="hidden sm:flex items-center gap-2 w-28 group" title="Volume Slider">
                <button 
                  onClick={() => setVolume(volume === 0 ? 0.7 : 0)}
                  className="p-0.5 text-zinc-400 hover:text-white transition focus:outline-none cursor-pointer"
                >
                  {getVolumeIcon()}
                </button>
                <div className="relative flex-1 h-1 bg-zinc-700/60 rounded-full flex items-center cursor-pointer">
                  <input 
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="absolute w-full h-2 bg-transparent opacity-0 z-10 cursor-pointer appearance-none"
                  />
                  <div 
                    className="absolute left-0 top-0 h-full rounded-full bg-white pointer-events-none"
                    style={{ width: `${volume * 100}%` }}
                  />
                  <div className="w-full h-full bg-zinc-700/30 rounded-full" />
                </div>
              </div>
            </div>
            
          </div>
          
        </div>
      )}
    </div>
  );
}
