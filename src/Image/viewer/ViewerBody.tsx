'use client';

import { useLightboxContext } from '@ramka/react';
import type { LightboxZoomRef } from '@ramka/react/lightbox';
import * as Lightbox from '@ramka/react/lightbox';
import { motionValue } from 'motion/react';
import {
  memo,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import imageMessages from '@/i18n/resources/en/image';
import { useTranslation } from '@/i18n/useTranslation';

import {
  doubleClickZoom,
  naturalScale,
  normalizeRotation,
  type Rotation,
  type Size,
} from './geometry';
import type { GetViewerEntries } from './types';
import { type BeforeOpen, useInitialZoom } from './useInitialZoom';
import { useViewerInput, ZOOM_EPSILON } from './useViewerInput';
import { useWheelDismiss } from './useWheelDismiss';
import { ViewerChrome } from './ViewerChrome';
import { ViewerItem } from './ViewerItem';

const ZOOM_STEP = 1.5;

interface Transform {
  flipX: boolean;
  flipY: boolean;
  rotation: Rotation;
}

const CLEAN: Transform = { flipX: false, flipY: false, rotation: 0 };

const isClean = (transform: Transform) =>
  transform.rotation === 0 && !transform.flipX && !transform.flipY;

export interface ViewerBodyProps {
  beforeOpenRef: RefObject<BeforeOpen | null>;
  getEntries: GetViewerEntries;
  layerRef: Ref<HTMLDivElement>;
}

export const ViewerBody = memo<ViewerBodyProps>(({ beforeOpenRef, getEntries, layerRef }) => {
  const { t } = useTranslation(imageMessages);
  const [entries] = useState(getEntries);
  const { activeIndex, navigate, setOpen, subscribeOpenComplete } = useLightboxContext();
  const activeRef = useRef(activeIndex);
  activeRef.current = activeIndex;

  const [naturals, setNaturals] = useState<Size[]>(() => entries.map((entry) => entry.natural));
  const naturalsRef = useRef(naturals);
  naturalsRef.current = naturals;
  const [transform, setTransform] = useState<Transform>(CLEAN);
  const transformRef = useRef(transform);
  transformRef.current = transform;
  const [zoom, setZoom] = useState(1);
  const [scale] = useState(() => motionValue(1));
  const [fitBox, setFitBox] = useState<Size>({ height: 1, width: 1 });

  const zoomRegistryRef = useRef(new Map<number, LightboxZoomRef>());
  const mediaRegistryRef = useRef(new Map<number, HTMLElement>());
  const [mediaVersion, setMediaVersion] = useState(0);

  const entry = entries[activeIndex] ?? entries[0];
  const natural = naturals[activeIndex] ?? { height: 0, width: 0 };

  const handleZoomRef = useCallback((index: number, ref: LightboxZoomRef | null) => {
    if (ref) zoomRegistryRef.current.set(index, ref);
    else zoomRegistryRef.current.delete(index);
  }, []);

  const handleMedia = useCallback((index: number, node: HTMLElement | null) => {
    if (node) mediaRegistryRef.current.set(index, node);
    else mediaRegistryRef.current.delete(index);
    setMediaVersion((version) => version + 1);
  }, []);

  const handleNatural = useCallback((index: number, size: Size) => {
    setNaturals((prev) => {
      const current = prev[index];
      if (current && current.width === size.width && current.height === size.height) return prev;
      const next = [...prev];
      next[index] = size;
      return next;
    });
  }, []);

  const handleZoom = useCallback(
    (index: number, value: number) => {
      if (index !== activeRef.current) return;
      scale.set(value);
      setZoom(value);
    },
    [scale],
  );

  const { applyInitialZoom, initialScalesRef, openedRef } = useInitialZoom({
    activeRef,
    beforeOpenRef,
    entries,
    mediaRegistryRef,
    naturalsRef,
    subscribeOpenComplete,
    zoomRegistryRef,
  });

  useEffect(() => {
    setTransform(CLEAN);
    const value = zoomRegistryRef.current.get(activeIndex)?.zoom ?? 1;
    scale.set(value);
    setZoom(value);
    if (openedRef.current) applyInitialZoom(activeIndex);
  }, [activeIndex, applyInitialZoom, openedRef, scale]);

  useLayoutEffect(() => {
    const node = mediaRegistryRef.current.get(activeIndex);
    if (!node) return;
    const measure = () => setFitBox({ height: node.offsetHeight, width: node.offsetWidth });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [activeIndex, mediaVersion, transform.rotation]);

  const activeZoom = () => zoomRegistryRef.current.get(activeRef.current);
  const openingScale = () => initialScalesRef.current.get(activeRef.current) ?? 1;

  const isDirty = () =>
    !isClean(transformRef.current) ||
    Math.abs((activeZoom()?.zoom ?? 1) - openingScale()) > ZOOM_EPSILON;

  const resetView = useCallback(() => {
    setTransform(CLEAN);
    const ref = activeZoom();
    if (!ref) return;
    const initial = initialScalesRef.current.get(activeRef.current) ?? 1;
    if (initial > 1 + ZOOM_EPSILON) ref.zoomTo(initial);
    else ref.reset();
  }, [initialScalesRef]);

  // Zoom's own step doubles as its double-click target, so stepping is done here.
  const stepZoom = useCallback((factor: number) => {
    const ref = activeZoom();
    if (ref) ref.zoomTo(Math.max(1, ref.zoom * factor));
  }, []);
  const zoomIn = useCallback(() => stepZoom(ZOOM_STEP), [stepZoom]);
  const zoomOut = useCallback(() => stepZoom(1 / ZOOM_STEP), [stepZoom]);

  const toggleActualSize = useCallback(() => {
    const ref = activeZoom();
    if (!ref) return;
    const size = naturalsRef.current[activeRef.current];
    if (!size) return;
    const target = naturalScale(size, { ...fitBox, x: 0, y: 0 }, transform.rotation);
    ref.zoomTo(Math.abs(ref.zoom - target) < ZOOM_EPSILON ? 1 : target);
  }, [fitBox, transform.rotation]);

  const turn = useCallback((delta: number) => {
    activeZoom()?.reset();
    setTransform((prev) => ({ ...prev, rotation: normalizeRotation(prev.rotation + delta) }));
  }, []);
  const rotateLeft = useCallback(() => turn(-90), [turn]);
  const rotateRight = useCallback(() => turn(90), [turn]);
  const flipHorizontal = useCallback(
    () => setTransform((prev) => ({ ...prev, flipX: !prev.flipX })),
    [],
  );
  const flipVertical = useCallback(
    () => setTransform((prev) => ({ ...prev, flipY: !prev.flipY })),
    [],
  );

  const { handleKeyDownCapture, handlePointerDown, handleStageClick } = useViewerInput({
    activeIndexRef: activeRef,
    getActiveZoom: activeZoom,
    isDirty,
    navigate,
    resetView,
    setOpen,
    total: entries.length,
    zoomIn,
    zoomOut,
  });

  const handleWheelCapture = useWheelDismiss({
    close: () => setOpen(false),
    isAtFloor: () => (activeZoom()?.zoom ?? 1) <= 1 + ZOOM_EPSILON,
    isOrientationClean: () => isClean(transformRef.current),
  });

  const fitRect = { ...fitBox, x: 0, y: 0 };
  const activeDoubleClickZoom = doubleClickZoom(natural, fitRect, transform.rotation);

  if (!entry) return null;

  return (
    <Lightbox.Content
      aria-label={entry.alt || t('image.preview')}
      className="lobe-image-viewer-content"
      ref={layerRef}
      onKeyDownCapture={handleKeyDownCapture}
      onWheelCapture={handleWheelCapture}
    >
      <Lightbox.Stage
        className="lobe-image-viewer-stage"
        onClick={handleStageClick}
        onPointerDownCapture={handlePointerDown}
      >
        <Lightbox.Slides className="lobe-image-viewer-slides">
          {entries.map((item, index) => {
            const active = index === activeIndex;
            return (
              <ViewerItem
                doubleClickZoom={active ? activeDoubleClickZoom : 2}
                entry={item}
                flipX={active && transform.flipX}
                flipY={active && transform.flipY}
                index={index}
                key={item.id}
                label={`${index + 1} / ${entries.length}`}
                natural={naturals[index]}
                rotation={active ? transform.rotation : 0}
                onMedia={handleMedia}
                onNatural={handleNatural}
                onZoom={handleZoom}
                onZoomRef={handleZoomRef}
              />
            );
          })}
        </Lightbox.Slides>
      </Lightbox.Stage>
      <ViewerChrome
        canZoomIn={zoom < entry.options.maxScale - ZOOM_EPSILON}
        canZoomOut={zoom > 1 + ZOOM_EPSILON}
        fetchImage={entry.options.fetchImage}
        fitRect={fitRect}
        flipHorizontal={flipHorizontal}
        flipVertical={flipVertical}
        natural={natural}
        rotateLeft={rotateLeft}
        rotateRight={rotateRight}
        rotation={transform.rotation}
        scale={scale}
        source={entry.previewSrc ?? entry.src}
        toggleActualSize={toggleActualSize}
        toolbarAddon={entry.options.toolbarAddon}
        total={entries.length}
        zoomIn={zoomIn}
        zoomOut={zoomOut}
        onDownload={entry.options.onDownload}
      />
    </Lightbox.Content>
  );
});

ViewerBody.displayName = 'ViewerBody';
