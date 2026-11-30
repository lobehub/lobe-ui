import { stableClasses } from '@/utils/bem';

export const buttonClasses = stableClasses({
  block: 'button',
  dataAttributes: [
    'variant',
    'color',
    'size',
    'shape',
    'loading',
    'block',
    // Echoed only while a call site still passes the deprecated prop.
    'type',
    'danger',
    'ghost',
  ],
  elements: ['icon', 'spinner'],
});

export const splitButtonClasses = stableClasses({
  block: 'split-button',
  dataAttributes: ['variant', 'color', 'size', 'loading', 'type', 'danger'],
  elements: ['main', 'menu'],
});
