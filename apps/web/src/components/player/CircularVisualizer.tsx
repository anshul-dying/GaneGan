'use client';

import React, { useEffect, useRef } from 'react';
import { ColorPalette } from '../../hooks/useColorPalette';
import { getAudioAnalyser } from '../../hooks/useAudioAnalysis';

interface CircularVisualizerProps {
  audioRef: React.RefObject<HTMLAudioElement | null>;
  palette: ColorPalette;
  isPlaying: boolean;
}

export const CircularVisualizer: React.FC<CircularVisualizerProps> = ({
  audioRef,
  palette,
  isPlaying,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Check if screen is mobile/phone
  const [isMobileScreen, setIsMobileScreen] = React.useState(false);

  useEffect(() => {
    const checkScreen = () => {
      setIsMobileScreen(window.innerWidth < 1024);
    };
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  useEffect(() => {
    if (isMobileScreen) return; // Exit early on mobile screen

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = canvas.width;
    let height = canvas.height;

    // Handle resizing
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

    // Buffers for frequency analysis
    let analyser: AnalyserNode | null = null;
    let dataArray = new Uint8Array(0);

    // Rotational phase for organic drift
    let rotationPhase = 0;
    
    // Smooth array for low frequency damping
    const smoothLevels = new Array(64).fill(0);

    const draw = () => {
      // Find the analyser dynamically
      if (!analyser && audioRef.current) {
        analyser = getAudioAnalyser(audioRef.current);
        if (analyser) {
          dataArray = new Uint8Array(analyser.frequencyBinCount);
        }
      }

      // Fetch frequencies
      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(dataArray);
      } else {
        // Slowly decay buffer if paused
        if (dataArray.length > 0) {
          for (let i = 0; i < dataArray.length; i++) {
            dataArray[i] *= 0.9;
          }
        }
      }

      const clientWidth = width / window.devicePixelRatio;
      const clientHeight = height / window.devicePixelRatio;

      // Clear canvas with subtle trail effect for smoother visual decay
      ctx.clearRect(0, 0, clientWidth, clientHeight);

      const centerX = clientWidth / 2;
      const centerY = clientHeight / 2;
      
      // Determine base radius based on screen size (responsive)
      const baseRadius = Math.min(clientWidth, clientHeight) * 0.38;

      // Rotate the entire canvas slowly over time for dynamic organic movement
      rotationPhase += isPlaying ? 0.003 : 0.001;

      // Calculate bass power for styling
      let bassSum = 0;
      const bassCount = 6;
      if (dataArray.length > 0) {
        for (let i = 0; i < bassCount; i++) {
          bassSum += dataArray[i] || 0;
        }
      }
      const bassPower = bassCount > 0 ? (bassSum / bassCount) / 255 : 0;
      
      // -------------------------------------------------------------
      // LAYER 1: Ambient Outer Radial Glowing Rays (Mids/Highs)
      // -------------------------------------------------------------
      if (dataArray.length > 0) {
        const rayCount = 90;
        const maxRayExt = baseRadius * 0.35;
        
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(rotationPhase);

        for (let i = 0; i < rayCount; i++) {
          const angle = (i / rayCount) * Math.PI * 2;
          
          // Map ray to corresponding frequency bin
          const binIndex = Math.floor((i / rayCount) * (dataArray.length * 0.6));
          const rawVal = dataArray[binIndex] || 0;
          
          // Apply historical damping
          smoothLevels[i % 64] = smoothLevels[i % 64] * 0.8 + rawVal * 0.2;
          const amplitude = (smoothLevels[i % 64] / 255) * maxRayExt;
          
          const innerR = baseRadius - 10;
          const outerR = baseRadius + amplitude;

          const startX = Math.cos(angle) * innerR;
          const startY = Math.sin(angle) * innerR;
          const endX = Math.cos(angle) * outerR;
          const endY = Math.sin(angle) * outerR;

          // Glowing ray styling (fade out at the tips)
          const gradient = ctx.createLinearGradient(startX, startY, endX, endY);
          gradient.addColorStop(0, `hsla(${palette.primaryRaw[0]}, ${palette.primaryRaw[1]}%, ${palette.primaryRaw[2]}%, ${0.25 + bassPower * 0.3})`);
          gradient.addColorStop(0.5, `hsla(${palette.primaryRaw[0]}, ${palette.primaryRaw[1]}%, ${palette.primaryRaw[2]}%, 0.12)`);
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(endX, endY);
          
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 2.5 + bassPower * 2;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.restore();
      }

      // -------------------------------------------------------------
      // LAYER 2: Inner Organic Liquid Morphing Halo (Bass)
      // -------------------------------------------------------------
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(-rotationPhase * 0.6); // Spin opposite direction

      const pointsCount = 8;
      const points: { x: number; y: number }[] = [];
      const innerRadius = baseRadius - 20;

      for (let i = 0; i < pointsCount; i++) {
        const angle = (i / pointsCount) * Math.PI * 2;
        
        // Map points to bass and mid-low frequency bins
        const binIndex = i % 4; 
        const freqVal = dataArray[binIndex] || 0;
        const amplitude = (freqVal / 255) * (baseRadius * 0.18);
        const radius = innerRadius + amplitude + Math.sin(rotationPhase * 2 + i) * 6;

        points.push({
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius
        });
      }

      // Draw liquid blob shape using Bezier curves
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);

      for (let i = 0; i < pointsCount; i++) {
        const nextIdx = (i + 1) % pointsCount;
        const xc = (points[i].x + points[nextIdx].x) / 2;
        const yc = (points[i].y + points[nextIdx].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
      }
      ctx.closePath();

      // Liquid blob styling (luxurious translucent glow)
      const blobGlow = ctx.createRadialGradient(0, 0, innerRadius * 0.5, 0, 0, baseRadius * 1.2);
      blobGlow.addColorStop(0, 'rgba(0, 0, 0, 0)');
      blobGlow.addColorStop(0.6, `hsla(${palette.primaryRaw[0]}, ${palette.primaryRaw[1]}%, ${palette.primaryRaw[2]}%, ${0.08 + bassPower * 0.1})`);
      blobGlow.addColorStop(0.9, `hsla(${palette.primaryRaw[0]}, ${palette.primaryRaw[1]}%, ${palette.primaryRaw[2]}%, ${0.18 + bassPower * 0.15})`);
      blobGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = blobGlow;
      ctx.fill();

      // Delicate vector outline
      ctx.strokeStyle = `hsla(${palette.primaryRaw[0]}, ${palette.primaryRaw[1]}%, ${palette.primaryRaw[2]}%, ${0.35 + bassPower * 0.35})`;
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 12 + bassPower * 15;
      ctx.shadowColor = palette.primary;
      ctx.stroke();

      ctx.restore();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [audioRef, palette, isPlaying, isMobileScreen]);

  if (isMobileScreen) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[116%] h-[116%] pointer-events-none z-[-1]"
      style={{ filter: 'blur(1px)' }}
    />
  );
};
