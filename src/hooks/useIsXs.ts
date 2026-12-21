import { useSyncExternalStore } from 'react';

const XS_QUERY = '(max-width: 575px)';

const canMatchMedia = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function';

const subscribe = (onChange: () => void) => {
  if (!canMatchMedia()) return () => {};
  const query = window.matchMedia(XS_QUERY);
  query.addEventListener?.('change', onChange);
  return () => query.removeEventListener?.('change', onChange);
};
const getSnapshot = () => canMatchMedia() && window.matchMedia(XS_QUERY).matches;
const getServerSnapshot = () => false;

export const useIsXs = (enabled = true) => {
  const isXs = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return enabled && isXs;
};
