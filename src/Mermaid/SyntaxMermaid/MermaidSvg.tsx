'use client';

import * as Lightbox from '@ramka/react/lightbox';
import * as stylex from '@stylexjs/stylex';
import { memo, type Ref, useCallback, useEffect, useId, useRef } from 'react';

import { DEFAULT_AUTO_ZOOM_THRESHOLD, DEFAULT_MAX_SCALE } from '@/Image/viewer/geometry';
import { ImageViewerRoot } from '@/Image/viewer/ImageViewer';
import type { ResolvedPreviewOptions, ViewerEntry } from '@/Image/viewer/types';

import { toStandaloneSvgString } from './standaloneSvg';
import { styles } from './style';

interface MermaidSvgProps {
  className?: string;
  dataAttributes?: Record<`data-${string}`, string>;
  ref?: Ref<HTMLDivElement>;
  style?: React.CSSProperties;
  svg: string;
}

const PREVIEW_OPTIONS: ResolvedPreviewOptions = {
  autoZoomThreshold: DEFAULT_AUTO_ZOOM_THRESHOLD,
  defaultZoom: 'auto',
  maxScale: DEFAULT_MAX_SCALE,
  // The SVG's natural size is already in CSS pixels on any screen.
  pixelRatio: 1,
};

const MermaidSvg = memo<MermaidSvgProps>(({ className, dataAttributes, ref, style, svg }) => {
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<{ svg: string; url: string } | null>(null);

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current.url);
    },
    [],
  );

  // The preview copy is only built on demand: it has to bake in the resolved
  // CSS variables, which the inline copy does not need.
  const getEntries = useCallback((): ViewerEntry[] => {
    const element = containerRef.current?.querySelector('svg');
    if (!element) return [];

    if (previewRef.current?.svg !== svg) {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current.url);
      const standalone = toStandaloneSvgString(element);
      const url = URL.createObjectURL(new Blob([standalone], { type: 'image/svg+xml' }));
      previewRef.current = { svg, url };
    }

    const { height, width } = element.getBoundingClientRect();
    return [
      {
        alt: '',
        id,
        natural: { height, width },
        options: PREVIEW_OPTIONS,
        src: previewRef.current.url,
      },
    ];
  }, [id, svg]);

  return (
    <div {...dataAttributes} className={className} ref={ref} style={style}>
      <ImageViewerRoot getEntries={getEntries}>
        <Lightbox.Trigger
          itemId={id}
          render={
            <div
              {...stylex.props(styles.zoomIn)}
              dangerouslySetInnerHTML={{ __html: svg }}
              ref={containerRef}
            />
          }
        />
      </ImageViewerRoot>
    </div>
  );
});

MermaidSvg.displayName = 'MermaidSvg';

export default MermaidSvg;
