import { stableClasses } from '@/utils/bem';

export const radioClasses = stableClasses({
  block: 'radio',
  dataAttributes: ['option-variant'],
  elements: ['radio', 'indicator', 'text'],
});

export const radioGroupClasses = stableClasses({
  block: 'radio-group',
  dataAttributes: ['horizontal'],
  elements: ['item', 'label', 'options', 'description'],
});
