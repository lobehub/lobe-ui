import type { AgendaTone } from './type';

const TONES = new Set<string>(['default', 'positive', 'negative', 'warning', 'info', 'accent']);

const COLOR_TONE: Record<string, AgendaTone> = {
  blue: 'info',
  danger: 'negative',
  discovery: 'accent',
  error: 'negative',
  geekblue: 'info',
  gold: 'warning',
  green: 'positive',
  magenta: 'accent',
  orange: 'warning',
  processing: 'info',
  purple: 'accent',
  red: 'negative',
  success: 'positive',
  volcano: 'negative',
  yellow: 'warning',
};

export const toAgendaTone = (value: unknown): AgendaTone => {
  if (typeof value !== 'string') return 'accent';
  if (TONES.has(value)) return value as AgendaTone;
  return COLOR_TONE[value] ?? 'accent';
};
