'use client';

import clsx from 'clsx';
import { memo } from 'react';

import Image, { PreviewGroup } from '@/Image';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { imageGalleryClasses } from './stable';
import { styles } from './style';
import type { ImageGalleryProps } from './type';

const FILL = { height: '100%', width: '100%' } as const;

const ImageGallery = memo<ImageGalleryProps>((rawProps) => {
  const [props, skin] = useSkin('imageGallery', rawProps);
  const {
    captionPlacement = 'below',
    className,
    classNames,
    columns: columnsProp = 3,
    images: imagesProp,
    preview = true,
    ref,
    style,
    styles: customStyles,
    ...rest
  } = props;
  const isOverlay = captionPlacement === 'overlay';
  const images = (imagesProp ?? []).filter((image) => image && image.url);
  const columns = Math.min(4, Math.max(2, Math.round(columnsProp)));
  // The first image takes a 2×2 tile when that leaves the last row full.
  const hasFeature = images.length > 3 && (images.length + 3) % columns === 0;

  return (
    <PreviewGroup enable={preview !== false} preview={preview}>
      <div
        ref={ref}
        {...rest}
        {...styleProps(
          [styles.root, skin.root],
          clsx(imageGalleryClasses(), className, classNames?.root),
          {
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            ...style,
            ...customStyles?.root,
          },
        )}
        {...toDataAttributes({ captionPlacement })}
      >
        {images.map((image, i) => {
          const isFeature = hasFeature && i === 0;
          const caption = image.caption ? (
            <figcaption
              {...styleProps(
                [isOverlay ? styles.overlayCaption : styles.caption, skin.caption],
                clsx(imageGalleryClasses('caption'), classNames?.caption),
                customStyles?.caption,
              )}
            >
              {image.caption}
            </figcaption>
          ) : null;
          return (
            <figure
              key={`${image.url}-${i}`}
              {...styleProps([styles.figure, isFeature && styles.feature])}
            >
              <div
                {...styleProps(
                  [styles.item, isFeature ? styles.featureItem : styles.square, skin.item],
                  clsx(imageGalleryClasses('item'), classNames?.item),
                  customStyles?.item,
                )}
              >
                <Image
                  alt={image.alt ?? image.caption ?? ''}
                  height="100%"
                  maxHeight="none"
                  objectFit="cover"
                  preview={preview === false ? false : undefined}
                  src={image.url}
                  style={FILL}
                  styles={{ wrapper: FILL }}
                  variant="borderless"
                  width="100%"
                  classNames={{
                    image: clsx(imageGalleryClasses('image'), styleProps(skin.image).className),
                  }}
                />
                {isOverlay && caption}
              </div>
              {!isOverlay && caption}
            </figure>
          );
        })}
      </div>
    </PreviewGroup>
  );
});

ImageGallery.displayName = 'ImageGallery';

export default ImageGallery;
