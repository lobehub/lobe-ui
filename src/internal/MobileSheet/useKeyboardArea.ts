import { useEffect, useState } from 'react';

export interface KeyboardArea {
  height: number;
  inset: number;
}

const MIN_KEYBOARD_HEIGHT = 120;

// iOS lays `position: fixed` out against the page, not the area above the keyboard, and shrinks
// `innerHeight` part of the way, so the layout height comes from the root element.
export const useKeyboardArea = (enabled: boolean): KeyboardArea | undefined => {
  const [area, setArea] = useState<KeyboardArea>();
  useEffect(() => {
    const viewport = enabled ? window.visualViewport : null;
    if (!viewport) return;
    const update = () => {
      const hidden = document.documentElement.clientHeight - viewport.height;
      if (viewport.scale > 1 || hidden < MIN_KEYBOARD_HEIGHT) {
        setArea(undefined);
        return;
      }
      setArea({
        height: Math.round(viewport.height),
        inset: Math.max(0, Math.round(hidden - viewport.offsetTop)),
      });
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      setArea(undefined);
    };
  }, [enabled]);
  return area;
};
