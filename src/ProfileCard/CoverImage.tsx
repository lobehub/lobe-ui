'use client';

import { type CSSProperties, useState } from 'react';

import { styleProps } from '@/styles/stylex/props';

import { styles } from './style';

interface CoverImageProps {
  alt: string;
  className?: string;
  src?: string;
  style?: CSSProperties;
}

// Adapted from CopilotKit (MIT), playground `Img`: renders nothing without a source or after a
// load error, so the initials behind it show instead of a broken image.
const CoverImage = ({ alt, className, src, style }: CoverImageProps) => {
  // Keyed to the URL that failed, so a new src still loads.
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || failedSrc === src) return null;
  return (
    <img
      alt={alt}
      loading="lazy"
      src={src}
      onError={() => setFailedSrc(src)}
      {...styleProps(styles.img, className, style)}
    />
  );
};

export default CoverImage;
