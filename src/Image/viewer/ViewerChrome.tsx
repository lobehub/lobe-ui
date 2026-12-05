'use client';

import * as Lightbox from '@ramka/react/lightbox';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { MotionValue } from 'motion/react';
import { memo, type MouseEvent, type ReactNode, useCallback } from 'react';

import { ActionIconImpl as ActionIcon } from '@/ActionIcon/ActionIcon';
import imageMessages from '@/i18n/resources/en/image';
import { useTranslation } from '@/i18n/useTranslation';
import { styleProps } from '@/styles/stylex/props';

import { styles } from '../style';
import type { Rect, Rotation, Size } from './geometry';
import Toolbar from './Toolbar';
import { useChromeIdle } from './useChromeIdle';

export interface ViewerChromeProps {
  canZoomIn: boolean;
  canZoomOut: boolean;
  fetchImage?: (source: string) => Promise<Blob>;
  fitRect: Rect;
  flipHorizontal: () => void;
  flipVertical: () => void;
  natural: Size;
  onDownload?: (source: string) => void | Promise<void>;
  rotateLeft: () => void;
  rotateRight: () => void;
  rotation: Rotation;
  scale: MotionValue<number>;
  source: string;
  toggleActualSize: () => void;
  toolbarAddon?: ReactNode;
  total: number;
  zoomIn: () => void;
  zoomOut: () => void;
}

const stop = (event: MouseEvent<HTMLDivElement>) => event.stopPropagation();

export const ViewerChrome = memo<ViewerChromeProps>(({ total, ...toolbarProps }) => {
  const { t } = useTranslation(imageMessages);
  const idle = useChromeIdle();
  const handleChromeClick = useCallback(stop, []);

  return (
    <div className="lobe-image-viewer-chrome" onClick={handleChromeClick}>
      <div
        {...styleProps(styles.viewerChromeIdle)}
        data-idle-hidden={idle.hidden ? '' : undefined}
        ref={idle.ref}
      >
        <Lightbox.Close
          aria-label={t('image.close')}
          render={
            <ActionIcon
              className="lobe-image-viewer-close"
              icon={X}
              title={t('image.close')}
              xstyle={styles.viewerClose}
            />
          }
        />
        {total > 1 && (
          <>
            <Lightbox.Previous
              aria-label={t('image.prev')}
              render={
                <ActionIcon
                  className="lobe-image-viewer-nav-prev"
                  icon={ChevronLeft}
                  size={'large'}
                  title={t('image.prev')}
                  xstyle={[styles.viewerNavButton, styles.viewerNavPrev]}
                />
              }
            />
            <Lightbox.Next
              aria-label={t('image.next')}
              render={
                <ActionIcon
                  className="lobe-image-viewer-nav-next"
                  icon={ChevronRight}
                  size={'large'}
                  title={t('image.next')}
                  xstyle={[styles.viewerNavButton, styles.viewerNavNext]}
                />
              }
            />
            <Lightbox.Counter {...styleProps(styles.viewerCounter, 'lobe-image-viewer-counter')} />
          </>
        )}
        <Toolbar {...toolbarProps} onMoreOpenChange={idle.setHeld} />
      </div>
    </div>
  );
});

ViewerChrome.displayName = 'ViewerChrome';
