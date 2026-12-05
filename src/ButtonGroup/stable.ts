import { stableClasses } from '@/utils/bem';

export const buttonGroupClasses = stableClasses({
  block: 'button-group',
  dataAttributes: ['checked'],
  elements: ['label', 'group', 'item'],
});
