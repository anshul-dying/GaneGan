'use client';

import { useEffect, useState } from 'react';

export interface ColorPalette {
  primary: string;      // Vibrant glowing color (e.g. HSL accent)
  secondary: string;    // Deep dark background color (e.g. HSL dark shade)
  primaryRaw: [number, number, number]; // [H, S, L]
  secondaryRaw: [number, number, number]; // [H, S, L]
}

const FALLBACK_PALETTE: ColorPalette = {
  primary: 'hsl(160, 84%, 39%)',     // Classic elegant Emerald
  secondary: 'hsl(240, 10%, 4%)',    // Rich dark Charcoal/Zinc
  primaryRaw: [160, 84, 39],
  secondaryRaw: [240, 10, 4]
};

// Helper: Convert RGB to HSL
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

export function useColorPalette(imageUrl: string | null) {
  const [prevImageUrl, setPrevImageUrl] = useState(imageUrl);
  const [palette, setPalette] = useState<ColorPalette>(FALLBACK_PALETTE);

  if (imageUrl !== prevImageUrl) {
    setPrevImageUrl(imageUrl);
    setPalette(FALLBACK_PALETTE);
  }

  useEffect(() => {
    if (!imageUrl) {
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous'; // Crucial for security clearance when reading pixel bytes
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setPalette(FALLBACK_PALETTE);
          return;
        }

        ctx.drawImage(img, 0, 0, 16, 16);
        const imgData = ctx.getImageData(0, 0, 16, 16).data;

        // Collect distinct colors
        const hslList: [number, number, number][] = [];
        let rSum = 0, gSum = 0, bSum = 0;

        for (let i = 0; i < imgData.length; i += 4) {
          const r = imgData[i];
          const g = imgData[i + 1];
          const b = imgData[i + 2];
          const a = imgData[i + 3];

          if (a && a < 200) continue; // Ignore transparent pixels if any

          rSum += r;
          gSum += g;
          bSum += b;

          const hsl = rgbToHsl(r, g, b);
          hslList.push(hsl);
        }

        if (hslList.length === 0) {
          setPalette(FALLBACK_PALETTE);
          return;
        }

        // 1. Vibrant Color: Find pixel with the highest saturation/vibrancy, within a reasonable brightness range (30%-75% HSL)
        let bestVibrant = hslList[0];
        let maxScore = -1;

        for (const hsl of hslList) {
          const [, s, l] = hsl;
          // Ignore greyish colors or super dark/light colors for our primary glow
          if (s < 15 || l < 25 || l > 80) continue;
          
          // Score is a mix of saturation and mid-range lightness
          const score = s * (1 - Math.abs(l - 50) / 50);
          if (score > maxScore) {
            maxScore = score;
            bestVibrant = hsl;
          }
        }

        // 2. Muted/Deep Ambient Color: Calculate average HSL for the artwork, then damp it for the background
        const avgR = Math.round(rSum / (imgData.length / 4));
        const avgG = Math.round(gSum / (imgData.length / 4));
        const avgB = Math.round(bSum / (imgData.length / 4));
        const avgHsl = rgbToHsl(avgR, avgG, avgB);

        // Adjust vibrant HSL to guarantee elite visual styling (force rich saturation, good glow brightness)
        const [vH, vS, vL] = bestVibrant;
        const shapedGlowH = vH;
        const shapedGlowS = Math.max(70, Math.min(95, vS)); // Keep saturation rich & vibrant (70%-95%)
        const shapedGlowL = Math.max(45, Math.min(65, vL)); // Keep glow bright but controlled

        // Adjust ambient HSL for cinematic backdrops (force deep low-light atmosphere, low saturation)
        const [aH, aS] = avgHsl;
        const shapedBgH = aH;
        const shapedBgS = Math.max(10, Math.min(25, aS));   // Keep background highly muted (10%-25%)
        const shapedBgL = 5;                               // Forced deep dark atmosphere (5% lightness) for cinematic blackness

        const primaryHsl = `hsl(${shapedGlowH}, ${shapedGlowS}%, ${shapedGlowL}%)`;
        const secondaryHsl = `hsl(${shapedBgH}, ${shapedBgS}%, ${shapedBgL}%)`;

        setPalette({
          primary: primaryHsl,
          secondary: secondaryHsl,
          primaryRaw: [shapedGlowH, shapedGlowS, shapedGlowL],
          secondaryRaw: [shapedBgH, shapedBgS, shapedBgL]
        });
      } catch (err) {
        console.warn("Failed to extract color palette from artwork", err);
        setPalette(FALLBACK_PALETTE);
      }
    };

    img.onerror = () => {
      setPalette(FALLBACK_PALETTE);
    };

    img.src = imageUrl;
  }, [imageUrl]);

  return palette;
}
