import { stableClasses } from '@/utils/bem';

export const chipSelectClasses = stableClasses({
  block: 'chip-select',
  dataAttributes: ['checked'],
  elements: ['label', 'count', 'chips', 'chip', 'check'],
});
