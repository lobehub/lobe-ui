'use client';

import * as Lightbox from '@ramka/react/lightbox';
import clsx from 'clsx';
import {
  memo,
  type ReactElement,
  type Ref,
  type RefObject,
  type SyntheticEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Flexbox } from '@/Flex';
import Skeleton from '@/Skeleton';
import { styleProps } from '@/styles/stylex/props';
import { stylish } from '@/styles/stylex/stylish';
import { useThemeMode } from '@/styles/theme/scope';
import { toDataAttributes } from '@/utils/bem';
import { useMergeRefs } from '@/utils/mergeRefs';

import { imageMarker } from './marker.stylex';
import { usePreviewGroupContext } from './PreviewGroup';
import { imageClasses } from './stable';
import { FALLBACK_DARK, FALLBACK_LIGHT, styles } from './style';
import type { ImagePreviewOptions, ImageProps } from './type';
import { DEFAULT_AUTO_ZOOM_THRESHOLD, DEFAULT_MAX_SCALE } from './viewer/geometry';
import { ImageViewerRoot } from './viewer/ImageViewer';
import { entryFromImage, type ViewerEntry } from './viewer/types';

const resolvePreview = (
  groupPreview: boolean | ImagePreviewOptions | undefined,
  imagePreview: boolean | ImagePreviewOptions | undefined,
): ImagePreviewOptions | false => {
  if (imagePreview === false) return false;
  if (imagePreview === undefined && groupPreview === false) return false;

  const groupOptions = typeof groupPreview === 'object' ? groupPreview : undefined;
  const imageOptions = typeof imagePreview === 'object' ? imagePreview : undefined;

  return { ...groupOptions, ...imageOptions };
};

const variantStyles = {
  borderless: stylish.variantBorderlessWithoutHover,
  filled: styles.filled,
  outlined: stylish.variantOutlinedWithoutHover,
};

const ImageElement = ({
  extraRef,
  imgRef,
  render,
}: {
  extraRef?: (node: HTMLImageElement | null) => void;
  imgRef: RefObject<HTMLImageElement | null>;
  render: (ref: Ref<HTMLImageElement>) => ReactElement;
}) => {
  const ref = useMergeRefs<HTMLImageElement>(extraRef ? [imgRef, extraRef] : [imgRef]);
  return render(ref);
};

const Image = memo<ImageProps>(
  ({
    ref,
    style,
    preview,
    isLoading,
    maxHeight = '100%',
    maxWidth = '100%',
    minHeight,
    minWidth,
    actions,
    className,
    alwaysShowActions,
    variant = 'filled',
    objectFit,
    classNames,
    styles: customStyles,
    onClick,
    onError,
    width,
    height,
    size,
    src,
    alt,
    loading = 'lazy',
    ...rest
  }) => {
    const { isDarkMode } = useThemeMode();
    const [hasError, setHasError] = useState(false);
    const [lastSrc, setLastSrc] = useState(src);
    const imgRef = useRef<HTMLImageElement>(null);
    const id = useId();
    const group = usePreviewGroupContext();

    if (lastSrc !== src) {
      setLastSrc(src);
      if (hasError) setHasError(false);
    }

    const resolvedWidth = width ?? size;
    const resolvedHeight = height ?? size;

    const resolvedPreview = resolvePreview(group?.preview, preview);
    const previewEnabled = resolvedPreview !== false;
    const resolvedOptions = useMemo(
      () =>
        previewEnabled
          ? {
              autoZoomThreshold: DEFAULT_AUTO_ZOOM_THRESHOLD,
              defaultZoom: 'auto' as const,
              maxScale: DEFAULT_MAX_SCALE,
              ...resolvedPreview,
            }
          : undefined,
      [previewEnabled, resolvedPreview],
    );
    const previewSrc = resolvedOptions?.src;

    useEffect(() => {
      if (!group) return;
      return group.register({
        getElement: () => imgRef.current,
        id,
        options: resolvedOptions,
        previewSrc,
        src: src ?? '',
      });
    }, [group, id, src, previewSrc, resolvedOptions]);

    const handleError = useCallback(
      (event: SyntheticEvent<HTMLImageElement>) => {
        setHasError(true);
        onError?.(event);
      },
      [onError],
    );

    const markOpener = useCallback(() => group?.markOpener(id), [group, id]);

    const getEntries = useCallback((): ViewerEntry[] => {
      const element = imgRef.current;
      if (!element || !resolvedOptions) return [];
      return [entryFromImage(id, element, resolvedOptions, previewSrc)];
    }, [id, previewSrc, resolvedOptions]);

    const renderImage = (extraRef?: (node: HTMLImageElement | null) => void) => (
      <ImageElement
        extraRef={extraRef}
        imgRef={imgRef}
        render={(ref) => (
          <img
            alt={alt}
            height={resolvedHeight}
            loading={loading}
            ref={ref}
            src={hasError ? (isDarkMode ? FALLBACK_DARK : FALLBACK_LIGHT) : src}
            width={resolvedWidth}
            className={
              styleProps(
                [styles.image, previewEnabled && styles.previewable],
                clsx(imageClasses('image'), classNames?.image),
              ).className
            }
            style={{
              height: resolvedHeight,
              maxHeight,
              maxWidth,
              minHeight,
              minWidth,
              objectFit,
              width: resolvedWidth,
              ...customStyles?.image,
            }}
            onClick={onClick}
            onError={handleError}
            {...rest}
          />
        )}
      />
    );

    if (isLoading)
      return (
        <div onClick={onClick}>
          <Skeleton
            height={resolvedHeight}
            style={{ maxHeight, maxWidth, minHeight, minWidth }}
            width={resolvedWidth}
          />
        </div>
      );

    const content = (
      <Flexbox
        ref={ref}
        {...toDataAttributes({ variant })}
        {...styleProps(
          [styles.root, variantStyles[variant], imageMarker],
          clsx(imageClasses(), className),
          style,
        )}
      >
        {actions && (
          <div
            {...styleProps(
              [styles.actions, !alwaysShowActions && styles.actionsHidden],
              clsx(imageClasses('actions'), !alwaysShowActions && 'actions-hidden'),
            )}
          >
            {actions}
          </div>
        )}
        {previewEnabled ? (
          <Lightbox.Trigger
            itemId={id}
            render={<div />}
            onClickCapture={markOpener}
            onKeyDownCapture={markOpener}
            {...styleProps(
              styles.wrapper,
              clsx(imageClasses('wrapper'), classNames?.wrapper),
              customStyles?.wrapper,
            )}
          >
            {({ imageRef }) => renderImage(imageRef)}
          </Lightbox.Trigger>
        ) : (
          <div
            {...styleProps(
              styles.wrapper,
              clsx(imageClasses('wrapper'), classNames?.wrapper),
              customStyles?.wrapper,
            )}
          >
            {renderImage()}
          </div>
        )}
      </Flexbox>
    );

    if (!previewEnabled || group) return content;

    return (
      <ImageViewerRoot getEntries={getEntries} onOpenChange={resolvedOptions?.onOpenChange}>
        {content}
      </ImageViewerRoot>
    );
  },
);

Image.displayName = 'Image';

export default Image;
