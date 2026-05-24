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
    Check: Icon,
    HelpCircle: Icon,
    X: Icon,
    Compass: Icon,
    Users: Icon,
    Sliders: Icon,
    Music: Icon,
    ArrowRight: Icon,
    ArrowLeft: Icon,
  };
});

// Mock framer-motion to return standard React elements in tests to prevent duplicate React context errors
vi.mock('framer-motion', () => {
  const dummyComponent = (tagName: string) => {
    const Component = React.forwardRef(({ children, ...props }: any, ref: any) => {
      // Remove framer-motion specific props that are not valid HTML attributes
      const motionKeys = ['variants', 'initial', 'animate', 'exit', 'whileHover', 'transition'];
      const htmlProps = { ...props };
      for (const key of motionKeys) {
        delete htmlProps[key];
      }
      return React.createElement(tagName, { ref, ...htmlProps }, children);
    });
    Component.displayName = `motion.${tagName}`;
    return Component;
  };

  return {
    __esModule: true,
    motion: {
      div: dummyComponent('div'),
      span: dummyComponent('span'),
    },
    AnimatePresence: ({ children }: any) => React.createElement(React.Fragment, null, children),
  };
});
