import { stableClasses } from '@/utils/bem';

export const rateClasses = stableClasses({
  block: 'rate',
  dataAttributes: ['allow-half'],
  elements: ['stars', 'star', 'empty', 'fill', 'label', 'row', 'value', 'count'],
});
