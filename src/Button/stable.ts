import { stableClasses } from '@/utils/bem';

export const buttonClasses = stableClasses({
  block: 'button',
  dataAttributes: [
    'variant',
    'danger',
    'size',
    'shape',
    'loading',
    'block',
    // Echoed only while a call site still passes the deprecated prop.
    'type',
    'ghost',
  ],
  elements: ['icon', 'spinner'],
});

export const splitButtonClasses = stableClasses({
  block: 'split-button',
  dataAttributes: ['variant', 'danger', 'size', 'loading', 'type'],
  elements: ['main', 'menu'],
});
