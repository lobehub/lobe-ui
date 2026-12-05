import { render, type RenderResult } from '@testing-library/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

import ConfigProvider from '@/ConfigProvider';

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    disconnect() {}
    observe() {}
    unobserve() {}
  } as unknown as typeof ResizeObserver;
}

if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      addEventListener() {},
      addListener() {},
      dispatchEvent: () => false,
      matches: false,
      media: query,
      onchange: null,
      removeEventListener() {},
      removeListener() {},
    }) as MediaQueryList;
}

if (!Element.prototype.getAnimations) Element.prototype.getAnimations = () => [];

export const renderWithMotion = (node: ReactNode): RenderResult =>
  render(<ConfigProvider motion={motion}>{node}</ConfigProvider>);
