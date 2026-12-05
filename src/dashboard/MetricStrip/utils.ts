import type { ReactNode } from 'react';

import type { MetricDirection } from './type';

const textOf = (node: ReactNode) =>
  typeof node === 'number' ? String(node) : typeof node === 'string' ? node.trim() : undefined;

export const resolveDirection = (
  delta: ReactNode,
  direction: MetricDirection | undefined,
  infer: boolean | undefined,
): MetricDirection => {
  if (direction) return direction;
  if (!infer) return 'flat';
  const text = textOf(delta);
  if (text === undefined) return delta ? 'up' : 'flat';
  if (/^[-\u2212]/.test(text)) return 'down';
  return text ? 'up' : 'flat';
};
