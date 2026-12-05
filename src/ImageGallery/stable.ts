import { stableClasses } from '@/utils/bem';

export const imageGalleryClasses = stableClasses({
  block: 'image-gallery',
  dataAttributes: ['caption-placement'],
  elements: ['item', 'image', 'caption'],
});
