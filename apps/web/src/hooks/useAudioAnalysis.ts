'use client';

import { useEffect, useRef } from 'react';
import { usePlayerStore } from '@/store/usePlayerStore';

let globalAudioCtx: AudioContext | null = null;
const connectedSources = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>();
const connectedAnalysers = new WeakMap<HTMLAudioElement, AnalyserNode>();
const connectedLowpass = new WeakMap<HTMLAudioElement, BiquadFilterNode>();
const connectedHighpass = new WeakMap<HTMLAudioElement, BiquadFilterNode>();

export interface AudioFrequencyData {
  bass: number;     // 0 to 1
  mids: number;     // 0 to 1
  highs: number;    // 0 to 1
  intensity: number; // 0 to 1
}

// Global real-time frequency data cache to avoid React re-renders
const latestFrequencyData = new WeakMap<HTMLAudioElement, AudioFrequencyData>();

export function getAudioAnalyser(audioElement: HTMLAudioElement | null): AnalyserNode | null {
  if (!audioElement) return null;
  return connectedAnalysers.get(audioElement) || null;
}

export function getAudioFrequencyData(audioElement: HTMLAudioElement | null): AudioFrequencyData {
  if (!audioElement) {
    return { bass: 0, mids: 0, highs: 0, intensity: 0 };
  }
  return latestFrequencyData.get(audioElement) || { bass: 0, mids: 0, highs: 0, intensity: 0 };
}

export function useAudioAnalysis(audioElementRef: React.RefObject<HTMLAudioElement | null>, isPlaying: boolean) {
  const vocalCut = usePlayerStore((state) => state.vocalCut);
  const dataRef = useRef<AudioFrequencyData>({ bass: 0, mids: 0, highs: 0, intensity: 0 });

  useEffect(() => {
    const audioElement = audioElementRef.current;
    if (!audioElement) return;

    // Lazily initialize AudioContext on client
    if (typeof window !== 'undefined') {
      if (!globalAudioCtx) {
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtxClass) {
          globalAudioCtx = new AudioCtxClass();
        }
      }
    }

    const ctx = globalAudioCtx;
    if (!ctx) return;

    let source = connectedSources.get(audioElement);
    let analyser = connectedAnalysers.get(audioElement);
    let lowpass = connectedLowpass.get(audioElement);
    let highpass = connectedHighpass.get(audioElement);

    if (!source || !analyser) {
      try {
        analyser = ctx.createAnalyser();
        analyser.fftSize = 256; // 128 frequency bins, perfect balance of resolution and speed
        analyser.smoothingTimeConstant = 0.75;

        source = ctx.createMediaElementSource(audioElement);

        connectedSources.set(audioElement, source);
        connectedAnalysers.set(audioElement, analyser);
      } catch (err) {
        console.warn("Failed to initialize Web Audio analyzer node", err);
        return;
      }
    }

    if (!lowpass || !highpass) {
      try {
        lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 220; // Cut off frequencies above 220Hz (keep the kick/bass beat)

        highpass = ctx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.value = 4000; // Cut off frequencies below 4000Hz (keep cymbals, cymbals, air)

        connectedLowpass.set(audioElement, lowpass);
        connectedHighpass.set(audioElement, highpass);
      } catch (err) {
        console.warn("Failed to initialize Vocal Cut filters", err);
      }
    }

    // Reconnect/disconnect nodes based on vocalCut state to start with a clean slate
    try {
      source.disconnect();
    } catch {}
    try {
      analyser.disconnect();
    } catch {}
    try {
      if (lowpass) lowpass.disconnect();
    } catch {}
    try {
      if (highpass) highpass.disconnect();
    } catch {}

    // Always connect source directly to destination so user hears untouched audio
    source.connect(ctx.destination);

    if (vocalCut && lowpass && highpass) {
      // Connect source to both low-pass and high-pass filters
      source.connect(lowpass);
      source.connect(highpass);
      // Connect both filters to the analyser so it gets bass + treble, skipping mids (vocals)
      lowpass.connect(analyser);
      highpass.connect(analyser);
    } else {
      // Direct path to analyzer
      source.connect(analyser);
    }

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    let animationId: number;

    const update = () => {
      if (!analyser || !ctx) return;

      // Resume context if suspended (browser security autoplay policies)
      if (ctx.state === 'suspended' && isPlaying) {
        void ctx.resume();
      }

      analyser.getByteFrequencyData(dataArray);

      // Nyquist range (typically 22050Hz) divided into 128 bins (~172Hz per bin)
      // Bass: bins 0 to 4 (~0 to ~860Hz) - sub-bass and bass
      // Mids: bins 5 to 24 (~860Hz to ~4.1kHz) - vocals, instruments
      // Highs: bins 25 to 64 (~4.1kHz to ~11kHz) - cymbals, air, harmonics

      let bassSum = 0;
      let midsSum = 0;
      let highsSum = 0;

      const bassBins = 5;
      const midsBinsStart = 5;
      const midsBinsEnd = 24;
      const highsBinsStart = 25;
      const highsBinsEnd = 64;

      for (let i = 0; i < bassBins; i++) {
        bassSum += dataArray[i];
      }
      for (let i = midsBinsStart; i < midsBinsEnd; i++) {
        midsSum += dataArray[i];
      }
      for (let i = highsBinsStart; i < highsBinsEnd; i++) {
        highsSum += dataArray[i];
      }

      const rawBass = bassBins > 0 ? (bassSum / bassBins) / 255 : 0;
      const rawMids = (midsBinsEnd - midsBinsStart) > 0 ? (midsSum / (midsBinsEnd - midsBinsStart)) / 255 : 0;
      const rawHighs = (highsBinsEnd - highsBinsStart) > 0 ? (highsSum / (highsBinsEnd - highsBinsStart)) / 255 : 0;

      // Weighted intensity calculation
      const rawIntensity = (rawBass * 0.4) + (rawMids * 0.4) + (rawHighs * 0.2);

      // Spring-like damping smoothing coefficients
      const current = dataRef.current;
      const k = isPlaying ? 0.12 : 0.08;

      const nextBass = current.bass + (rawBass - current.bass) * k;
      const nextMids = current.mids + (rawMids - current.mids) * k;
      const nextHighs = current.highs + (rawHighs - current.highs) * k;
      const nextIntensity = current.intensity + (rawIntensity - current.intensity) * k;

      const nextData = {
        bass: Math.max(0, Math.min(1, nextBass)),
        mids: Math.max(0, Math.min(1, nextMids)),
        highs: Math.max(0, Math.min(1, nextHighs)),
        intensity: Math.max(0, Math.min(1, nextIntensity))
      };

      dataRef.current = nextData;
      latestFrequencyData.set(audioElement, nextData);

      animationId = requestAnimationFrame(update);
    };

    if (isPlaying) {
      animationId = requestAnimationFrame(update);
    } else {
      // Gradual decay animation to zero when paused
      let decayFrame: number;
      const decay = () => {
        const current = dataRef.current;
        if (current.bass < 0.001 && current.mids < 0.001 && current.highs < 0.001) {
          const zero = { bass: 0, mids: 0, highs: 0, intensity: 0 };
          dataRef.current = zero;
          latestFrequencyData.set(audioElement, zero);
          return;
        }
        const nextData = {
          bass: current.bass * 0.88,
          mids: current.mids * 0.88,
          highs: current.highs * 0.88,
          intensity: current.intensity * 0.88
        };
        dataRef.current = nextData;
        latestFrequencyData.set(audioElement, nextData);
        decayFrame = requestAnimationFrame(decay);
      };
      decayFrame = requestAnimationFrame(decay);
      return () => {
        cancelAnimationFrame(decayFrame);
      };
    }

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [audioElementRef, isPlaying, vocalCut]);
}
