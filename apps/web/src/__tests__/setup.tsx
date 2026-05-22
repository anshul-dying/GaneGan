import '@testing-library/jest-dom';
import React from 'react';
import { vi } from 'vitest';

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock next/image
vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill, sizes, alt, ...props }: any) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={alt || ""} data-fill={fill ? "true" : undefined} data-sizes={sizes} {...props} />;
  },
}));

// Lucide icons use React context internally; map every icon to a plain SVG in tests.
vi.mock('lucide-react', () => {
  const Icon = (props: React.SVGProps<SVGSVGElement>) =>
    React.createElement('svg', props);

  return {
    __esModule: true,
    Play: Icon,
    Disc3: Icon,
    ListMusic: Icon,
    Mic2: Icon,
    Home: Icon,
    Search: Icon,
    Library: Icon,
    PlusSquare: Icon,
    Heart: Icon,
    LogOut: Icon,
    User: Icon,
    Pause: Icon,
    SkipBack: Icon,
    SkipForward: Icon,
    Repeat: Icon,
    Shuffle: Icon,
    Volume2: Icon,
    Maximize2: Icon,
    Trash2: Icon,
    PlusCircle: Icon,
    Plus: Icon,
  };
});
