'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { getAudioFrequencyData } from '../../hooks/useAudioAnalysis';
import { ColorPalette } from '../../hooks/useColorPalette';

interface AmbientBackgroundProps {
  palette: ColorPalette;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  isMaximized?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  baseSize: number;
  alpha: number;
  baseAlpha: number;
  hueOffset: number;
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({ 
  palette, 
  audioRef,
  isMaximized = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  // Check if screen is mobile/phone
  const [isMobileScreen, setIsMobileScreen] = useState(false);

  useEffect(() => {
    const checkScreen = () => {
      setIsMobileScreen(window.innerWidth < 1024);
    };
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  // Mouse position tracking with damping (lerp)
  const mouseRef = useRef({ x: typeof window !== 'undefined' ? window.innerWidth / 2 : 500, y: typeof window !== 'undefined' ? window.innerHeight / 2 : 500 });
  const targetMouseRef = useRef({ x: typeof window !== 'undefined' ? window.innerWidth / 2 : 500, y: typeof window !== 'undefined' ? window.innerHeight / 2 : 500 });
  
  // Direct DOM refs to avoid re-renders for highly frequent CSS updates
  const glowBackdropRef = useRef<HTMLDivElement | null>(null);

  // Monitor mouse movements
  useEffect(() => {
    if (isMobileScreen) return; // Exit early on mobile to disable mouse move listeners

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isMobileScreen]);

  // Set up high-performance Canvas particle system & reactive animations
  useEffect(() => {
    if (isMobileScreen) return; // Exit early on mobile to disable particle math and canvas tickers!

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Sharp screen scaling (Retina displays)
    const resizeCanvas = () => {
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize particles
    const particleCount = 50;
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const baseSize = Math.random() * 2 + 1; // Delicate sizing
      const baseAlpha = Math.random() * 0.3 + 0.1; // Semi-transparent
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -(Math.random() * 0.5 + 0.2), // Rising up
        size: baseSize,
        baseSize,
        alpha: baseAlpha,
        baseAlpha,
        hueOffset: (Math.random() - 0.5) * 30 // Color variance
      });
    }

    // Animation tick
    const tick = () => {
      // 1. Draw atmospheric deep color washes
      ctx.clearRect(0, 0, width, height);

      const audioElement = audioRef.current;
      const audioData = getAudioFrequencyData(audioElement);
      const bass = audioData.bass;
      const mids = audioData.mids;
      const highs = audioData.highs;
      const intensity = audioData.intensity;

      // 2. Smoothly interpolate mouse position (heavy fluid feel)
      const lerpFactor = 0.05;
      mouseRef.current.x += (targetMouseRef.current.x - mouseRef.current.x) * lerpFactor;
      mouseRef.current.y += (targetMouseRef.current.y - mouseRef.current.y) * lerpFactor;

      // 3. Draw cursor lighting aura
      const [pHRaw, pSRaw, pLRaw] = palette.primaryRaw;
      const cursorGlowRadius = 250 + intensity * 150; // Dynamic size based on energy
      const cursorGradient = ctx.createRadialGradient(
        mouseRef.current.x,
        mouseRef.current.y,
        0,
        mouseRef.current.x,
        mouseRef.current.y,
        cursorGlowRadius
      );
      
      // Dynamic opacity
      const cursorAlpha = (0.07 + intensity * 0.08).toFixed(3);
      cursorGradient.addColorStop(0, `hsla(${pHRaw}, ${pSRaw}%, ${pLRaw}%, ${cursorAlpha})`);
      cursorGradient.addColorStop(0.5, `hsla(${pHRaw}, ${pSRaw}%, ${pLRaw}%, ${(Number(cursorAlpha) * 0.4).toFixed(3)})`);
      cursorGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = cursorGradient;
      ctx.fillRect(0, 0, width, height);

      // 4. Update and draw dust particles
      particles.forEach((p) => {
        // Particles speed up with highs & intensity
        const speedMultiplier = 1 + highs * 3 + intensity * 1.5;
        p.x += p.vx * speedMultiplier;
        p.y += p.vy * speedMultiplier;

        // Slight drift matching mids
        p.x += Math.sin(p.y / 30 + p.hueOffset) * 0.1 * (1 + mids);

        // Audio reactive brightness and size pulsing
        p.alpha = p.baseAlpha * (1 + intensity * 1.5);
        p.size = p.baseSize * (1 + bass * 0.8);

        // Infinite loop wrapping
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        // Render particle
        const pHue = (pHRaw + p.hueOffset + 360) % 360;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${pHue}, ${pSRaw}%, ${pLRaw}%, ${p.alpha})`;
        
        // Add a micro glow to larger particles
        if (p.size > 2.5) {
          ctx.shadowBlur = 4;
          ctx.shadowColor = `hsla(${pHue}, ${pSRaw}%, ${pLRaw}%, ${p.alpha})`;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fill();
      });
      ctx.shadowBlur = 0; // Reset shadow

      // 5. Update DOM elements directly for performance (skip React re-render cycle)
      if (glowBackdropRef.current) {
        const glowScale = 1 + bass * 0.15;
        const glowOpacity = 0.35 + intensity * 0.45;
        glowBackdropRef.current.style.transform = `translate(-50%, -50%) scale(${glowScale})`;
        glowBackdropRef.current.style.opacity = `${glowOpacity}`;
      }

      animationId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [palette, audioRef, isMobileScreen]);

  if (isMobileScreen) {
    return (
      <div
        ref={containerRef}
        className={`fixed inset-0 w-full h-full overflow-hidden select-none pointer-events-none transition-colors duration-1000 ease-out ${
          isMaximized ? 'z-[54]' : 'z-[-1]'
        }`}
        style={{
          background: `linear-gradient(to bottom, rgba(${palette.primaryRaw[0]}, ${palette.primaryRaw[1]}%, ${palette.primaryRaw[2]}%, 0.15) 0%, ${palette.secondary} 100%)`,
        }}
      />
    );
  }

  // Interpolated slow background morphing gradients
  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 w-full h-full overflow-hidden select-none pointer-events-none transition-colors duration-1000 ease-out ${
        isMaximized ? 'z-[54]' : 'z-[-1]'
      }`}
      style={{
        backgroundColor: palette.secondary, // Force dark backdrop matching active secondary HSL
      }}
    >
      {/* Dynamic ambient gradient canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block z-10"
      />

      {/* Morphing ambient color mesh backgrounds (CSS) */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden opacity-40">
        <motion.div
          animate={{
            scale: [1, 1.1, 0.95, 1],
            x: ['-5%', '5%', '-2%', '-5%'],
            y: ['-5%', '-1%', '3%', '-5%'],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute -top-[10%] -left-[10%] w-[70%] h-[70%] rounded-full blur-[150px]"
          style={{
            background: `radial-gradient(circle, ${palette.primary} 0%, rgba(0,0,0,0) 70%)`,
          }}
        />
        <motion.div
          animate={{
            scale: [0.9, 1.05, 0.9, 0.9],
            x: ['5%', '-2%', '4%', '5%'],
            y: ['8%', '-5%', '-2%', '8%'],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute -bottom-[10%] -right-[10%] w-[70%] h-[70%] rounded-full blur-[150px]"
          style={{
            background: `radial-gradient(circle, ${palette.primary} 0%, rgba(0,0,0,0) 70%)`,
            filter: 'hue-rotate(45deg)',
          }}
        />
      </div>

      {/* Behind-artwork reactive color aura */}
      <div
        ref={glowBackdropRef}
        className="absolute top-1/2 left-1/2 w-[35vw] h-[35vw] max-w-[500px] max-h-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] pointer-events-none z-[5] transition-transform duration-75 ease-out"
        style={{
          background: `radial-gradient(circle, ${palette.primary} 0%, rgba(0,0,0,0) 75%)`,
        }}
      />
    </div>
  );
};
