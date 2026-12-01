'use client';

import { Toggle as BaseUIToggle } from '@base-ui/react/toggle';
import { ToggleGroup as BaseUIToggleGroup } from '@base-ui/react/toggle-group';
import clsx from 'clsx';
import {
  type CSSProperties,
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';

import { useControlledState } from '@/hooks/useControlledState';
import { A2uiField, a2uiFieldStyles } from '@/internal/a2ui/standardField';
import { a2uiStyles } from '@/internal/a2ui/styles';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { styles as a2uiSegmentedStyles } from './a2uiStyle';
import {
  SegmentedIndicator,
  SegmentedItem,
  SegmentedItemIcon,
  SegmentedItemLabel,
  SegmentedRoot,
} from './atoms';
import { segmentedClasses } from './stable';
import type { SegmentedOption, SegmentedProps } from './type';

const normalizeOption = <Value extends string>(
  option: SegmentedOption<Value> | Value,
): SegmentedOption<Value> =>
  typeof option === 'string' ? { label: option, value: option } : option;

const isPrimitiveContent = (node: unknown) =>
  node == null || typeof node === 'string' || typeof node === 'number' || typeof node === 'boolean';

const segmentedMeasureQueue = new Map<HTMLDivElement, () => (() => void) | null>();
let segmentedMeasureScheduled = false;
let sharedSegmentedResizeObserver: ResizeObserver | null = null;
let sharedSegmentedResizeObserverCtor: typeof ResizeObserver | null = null;
const segmentedResizeCallbacks = new WeakMap<Element, () => void>();

const flushSegmentedMeasures = () => {
  segmentedMeasureScheduled = false;
  const entries = Array.from(segmentedMeasureQueue.entries());
  segmentedMeasureQueue.clear();
  const writes: (() => void)[] = [];
  for (const [list, read] of entries) {
    if (!list.isConnected) continue;
    const write = read();
    if (write) writes.push(write);
  }
  for (const write of writes) write();
};

const scheduleSegmentedMeasure = (list: HTMLDivElement, read: () => (() => void) | null) => {
  segmentedMeasureQueue.set(list, read);
  if (!segmentedMeasureScheduled) {
    segmentedMeasureScheduled = true;
    queueMicrotask(flushSegmentedMeasures);
  }
};

const observeSegmentedResize = (list: HTMLDivElement, callback: () => void) => {
  if (typeof ResizeObserver === 'undefined') return () => {};
  if (!sharedSegmentedResizeObserver || sharedSegmentedResizeObserverCtor !== ResizeObserver) {
    sharedSegmentedResizeObserver?.disconnect();
    sharedSegmentedResizeObserverCtor = ResizeObserver;
    sharedSegmentedResizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) segmentedResizeCallbacks.get(entry.target)?.();
    });
  }
  const observer = sharedSegmentedResizeObserver;
  segmentedResizeCallbacks.set(list, callback);
  observer.observe(list);
  return () => {
    segmentedResizeCallbacks.delete(list);
    observer.unobserve(list);
  };
};

const SegmentedInner = <Value extends string = string>({
  block = false,
  className,
  classNames,
  defaultValue,
  disabled = false,
  glass = false,
  id,
  label,
  name,
  onChange,
  options,
  ref,
  shadow = false,
  size = 'middle',
  style,
  styles: customStyles,
  value,
  variant = 'filled',
  vertical = false,
}: SegmentedProps<Value>) => {
  const [innerValue, setInnerValue] = useControlledState<Value | undefined>(defaultValue, {
    defaultValue,
    onChange: (next) => {
      if (next != null) onChange?.(next);
    },
    value,
  });

  const listRef = useRef<HTMLDivElement | null>(null);
  const lastIndicatorKeyRef = useRef<string | null>(null);
  const hasIndicator = variant !== 'a2ui';

  const mergedRef = useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node;
      if (!node) lastIndicatorKeyRef.current = null;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
    },
    [ref],
  );

  const normalizedOptions = useMemo(
    () => (options ?? []).map((o) => normalizeOption<Value>(o)),
    [options],
  );

  const optionsKey = useMemo(() => {
    if (normalizedOptions.every((o) => isPrimitiveContent(o.label) && o.icon == null)) {
      return normalizedOptions
        .map(
          (o) =>
            `${String(o.value)}:${o.label == null ? '' : String(o.label)}:${o.className ?? ''}:${o.disabled ? 1 : 0}`,
        )
        .join('|');
    }
    return normalizedOptions;
  }, [normalizedOptions]);

  const readIndicator = useCallback((): (() => void) | null => {
    const list = listRef.current;
    if (!list) return null;
    const active = list.querySelector<HTMLElement>('[data-segmented-item][data-pressed]');
    if (!active) {
      const key = '0|0|0|0|0';
      if (lastIndicatorKeyRef.current === key) return null;
      return () => {
        lastIndicatorKeyRef.current = key;
        list.style.setProperty('--active-item-left', '0px');
        list.style.setProperty('--active-item-top', '0px');
        list.style.setProperty('--active-item-right', '0px');
        list.style.setProperty('--active-item-width', '0px');
        list.style.setProperty('--active-item-height', '0px');
      };
    }
    const left = active.offsetLeft;
    const top = active.offsetTop;
    const width = active.offsetWidth;
    const height = active.offsetHeight;
    const right = list.clientWidth - left - width;
    const key = `${left}|${top}|${right}|${width}|${height}`;
    if (lastIndicatorKeyRef.current === key) return null;
    return () => {
      lastIndicatorKeyRef.current = key;
      list.style.setProperty('--active-item-left', `${left}px`);
      list.style.setProperty('--active-item-top', `${top}px`);
      list.style.setProperty('--active-item-right', `${right}px`);
      list.style.setProperty('--active-item-width', `${width}px`);
      list.style.setProperty('--active-item-height', `${height}px`);
    };
  }, []);

  const updateIndicator = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    scheduleSegmentedMeasure(list, readIndicator);
  }, [readIndicator]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !hasIndicator) {
      lastIndicatorKeyRef.current = null;
      return;
    }
    scheduleSegmentedMeasure(list, readIndicator);
    return () => {
      segmentedMeasureQueue.delete(list);
    };
  }, [hasIndicator, innerValue, optionsKey, vertical, size, block, readIndicator]);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !hasIndicator) return;
    return observeSegmentedResize(list, updateIndicator);
  }, [hasIndicator, updateIndicator]);

  const groupValue = useMemo<Value[]>(() => (innerValue != null ? [innerValue] : []), [innerValue]);

  // `list` is the same element as `root` (the toggle group holds the items directly).
  const rootStyle: CSSProperties = { ...style, ...customStyles?.list, ...customStyles?.root };
  const labelId = useId();

  if (variant === 'a2ui') {
    // Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT): `SegmentedControl`.
    const control = (
      <BaseUIToggleGroup<Value>
        aria-labelledby={label == null ? undefined : labelId}
        data-variant={variant}
        disabled={disabled}
        id={id}
        ref={mergedRef}
        {...toDataAttributes({ block })}
        {...styleProps(
          [
            a2uiStyles.base,
            a2uiFieldStyles.base,
            a2uiSegmentedStyles.root,
            block && a2uiSegmentedStyles.rootBlock,
            disabled && a2uiSegmentedStyles.rootDisabled,
          ],
          clsx(segmentedClasses(), classNames?.root, classNames?.list, className),
          rootStyle,
        )}
        value={groupValue}
        onValueChange={(next) => {
          const picked = next[0];
          if (picked != null) setInnerValue(picked);
        }}
      >
        {normalizedOptions.map((opt) => (
          <BaseUIToggle<Value>
            aria-label={typeof opt.label === 'string' ? opt.label : undefined}
            data-segmented-item=""
            disabled={disabled || opt.disabled}
            key={opt.value}
            title={opt.title}
            value={opt.value}
            {...styleProps(
              [a2uiSegmentedStyles.item, block && a2uiSegmentedStyles.itemBlock],
              clsx(segmentedClasses('item'), classNames?.item, opt.className),
              customStyles?.item,
            )}
          >
            {opt.icon != null && (
              <SegmentedItemIcon className={classNames?.itemIcon} style={customStyles?.itemIcon}>
                {opt.icon}
              </SegmentedItemIcon>
            )}
            {opt.label != null && (
              <SegmentedItemLabel className={classNames?.itemLabel} style={customStyles?.itemLabel}>
                {opt.label}
              </SegmentedItemLabel>
            )}
          </BaseUIToggle>
        ))}
      </BaseUIToggleGroup>
    );
    if (label == null) return control;
    return (
      <A2uiField label={label} labelId={labelId}>
        {control}
      </A2uiField>
    );
  }

  return (
    <SegmentedRoot<Value>
      {...toDataAttributes({ size })}
      block={block}
      className={clsx(classNames?.root, classNames?.list, className)}
      disabled={disabled}
      glass={glass}
      id={id}
      orientation={vertical ? 'vertical' : 'horizontal'}
      ref={mergedRef}
      shadow={shadow}
      style={rootStyle}
      value={groupValue}
      variant={variant}
      onValueChange={(next) => {
        const picked = next[0];
        if (picked != null) setInnerValue(picked);
      }}
    >
      <SegmentedIndicator className={classNames?.indicator} style={customStyles?.indicator} />
      {normalizedOptions.map((opt) => (
        <SegmentedItem<Value>
          aria-label={typeof opt.label === 'string' ? opt.label : undefined}
          block={block}
          className={clsx(classNames?.item, opt.className)}
          data-segmented-item=""
          disabled={disabled || opt.disabled}
          key={opt.value}
          name={name}
          size={size}
          style={customStyles?.item}
          title={opt.title}
          value={opt.value}
        >
          {opt.icon != null && (
            <SegmentedItemIcon className={classNames?.itemIcon} style={customStyles?.itemIcon}>
              {opt.icon}
            </SegmentedItemIcon>
          )}
          {opt.label != null && (
            <SegmentedItemLabel className={classNames?.itemLabel} style={customStyles?.itemLabel}>
              {opt.label}
            </SegmentedItemLabel>
          )}
        </SegmentedItem>
      ))}
    </SegmentedRoot>
  );
};

const Segmented = memo(SegmentedInner) as typeof SegmentedInner & { displayName?: string };

Segmented.displayName = 'Segmented';

export default Segmented;
