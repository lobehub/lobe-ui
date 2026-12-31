import {
  type Bounds,
  cleanup,
  type ComponentHostProps,
  computed,
  effect,
  type JSX,
  keymap,
  reduceMotion,
  signal,
  split,
  View,
  type ViewRef,
  type ViewStyle,
  windowSize,
} from 'nsh';
import {
  Button as BaseButton,
  Radio,
  RadioGroup,
  Tab,
  type TabProps,
  Tabs as BaseTabs,
  Toggle,
  Toolbar,
} from 'nsh/base';

import { type Option, option } from './checks';
import { Icon } from './Icon';
import { InlineText } from './InlineText';
import { Select } from './Input';
import { label } from './labels';
import { Flexbox, Text } from './layout';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Ellipsis } from './lucide';
import { controllable, type ControlSize, focusRing, getToken, metrics, transition } from './theme';

export interface SegmentedProps extends ComponentHostProps {
  block?: boolean;
  defaultValue?: string;
  disabled?: boolean;
  label?: string;
  onChange?: (value: string) => void;
  options: Option[];
  size?: ControlSize;
  value?: string;
  variant?: 'filled' | 'outlined';
  vertical?: boolean;
}

function itemMetrics(size: ControlSize = 'middle') {
  return {
    small: { height: 26, paddingHorizontal: 10 },
    middle: { height: 32, paddingHorizontal: 12 },
    large: { height: 36, paddingHorizontal: 16 },
  }[size];
}

// React's tabs and segments use manual activation. Keep one Tab stop in the
// group, let arrows move focus and leave Enter and Space to the native item.
function manualNavigation(keys: () => string[], vertical: () => boolean) {
  const stops = computed(keys);
  const refs = new Map<string, ViewRef>();
  const cursor = signal<string>();
  const focused = signal<string>();

  function focus(key: string) {
    cursor.set(key);
    // GPUI won't focus a sibling until its new tab stop has been committed.
    queueMicrotask(() => {
      if (cursor() === key) refs.get(key)?.focus();
    });
  }
  effect(() => {
    const key = focused();
    if (key === undefined) return;
    const items = stops();
    const index = items.indexOf(key);
    if (index < 0) return;
    const move = (step: number) => focus(items[(index + step + items.length) % items.length]);
    return keymap.bind(
      {
        [vertical() ? 'up' : 'left']: () => move(-1),
        [vertical() ? 'down' : 'right']: () => move(1),
        home: () => focus(items[0]),
        end: () => focus(items.at(-1)!),
      },
      { forFocus: true, overFocused: true, repeat: true },
    );
  });
  return {
    focus,
    item(key: string) {
      cleanup(() => {
        refs.delete(key);
        if (focused() === key) focused.set(undefined);
        if (cursor() === key) cursor.set(undefined);
      });
      return {
        ref: (node: ViewRef) => {
          refs.set(key, node);
        },
        onFocusIn: () => focused.set(key),
        onFocusOut: () => focused.set(undefined),
        get focusable() {
          const current = cursor();
          // Before the first interaction use the host's natural entry point.
          return current !== undefined && stops().includes(current) ? current === key : undefined;
        },
      };
    },
  };
}
// A single painted layer follows the actual item frames, including unequal
// labels, vertical lists and changes to the available width.
function selectionIndicator(selected: () => string | undefined, border = 0) {
  const frames = new Map<string, Bounds>();
  const frame = signal<Bounds | undefined>(undefined);
  let layer: ViewRef | undefined;
  let visible = false;
  function move(next?: Bounds) {
    if (visible && next && !reduceMotion()) {
      layer?.animateLayout({ type: 'bezier', duration: 240, bezier: [0.215, 0.61, 0.355, 1] });
    }
    visible = !!next;
    frame.set(next);
  }
  effect(() => {
    const key = selected();
    move(key === undefined ? undefined : frames.get(key));
  });
  return {
    measure(key: string, bounds: Bounds) {
      frames.set(key, bounds);
      if (key === selected()) move(bounds);
    },
    ref(node: ViewRef) {
      layer = node;
    },
    style(variant?: TabsProps['variant'], vertical = false): ViewStyle {
      const { origin, size } = frame() ?? { origin: { x: 0, y: 0 }, size: { width: 0, height: 0 } };
      const point = variant === 'point';
      const line = variant === 'square';
      return {
        position: 'absolute',
        pointerEvents: 'none',
        left:
          origin.x -
          border +
          (point ? (size.width - 5) / 2 : line && vertical ? size.width - 2 : 0),
        top:
          origin.y - border + (point ? size.height - 11 : line && !vertical ? size.height - 2 : 0),
        width: point ? 5 : line && vertical ? 2 : size.width,
        height: point ? 5 : line && !vertical ? 2 : size.height,
        opacity: frame() ? 1 : 0,
        borderRadius: getToken().radius,
        backgroundColor: getToken().elevated,
      };
    },
  };
}

export function Segmented(props: SegmentedProps) {
  const [p, rest] = split(props, [
    'block',
    'defaultValue',
    'label',
    'onChange',
    'options',
    'size',
    'style',
    'value',
    'variant',
    'vertical',
  ]);
  const [value, change] = controllable(
    () => p.value,
    p.defaultValue,
    (v) => {
      if (v !== undefined) p.onChange?.(v);
    },
  );
  const indicator = selectionIndicator(value, 1);
  const hovered = signal<string | undefined>(undefined);
  const navigation = manualNavigation(
    () =>
      rest.disabled
        ? []
        : p.options
            .map(option)
            .filter((item) => !item.disabled)
            .map((item) => item.value),
    () => !!p.vertical,
  );
  return (
    <Flexbox gap={6} width={p.block ? '100%' : 'fit-content'}>
      {p.label && (
        <Text fontSize={13} weight={500}>
          {p.label}
        </Text>
      )}
      {/* Rove from the first item on Tab. Arrows move focus without changing the value. */}
      <Toolbar
        accessibilityLabel={p.label}
        {...rest}
        axis={p.vertical ? 'vertical' : 'horizontal'}
        style={[
          {
            padding: 3,
            gap: 4,
            flexDirection: p.vertical ? 'column' : 'row',
            borderRadius: getToken().radiusLG,
            backgroundColor: p.variant === 'outlined' ? 'transparent' : getToken().background,
            borderWidth: 1,
            borderColor:
              p.variant === 'outlined' ? getToken().borderSecondary : getToken().fillQuaternary,
          },
          p.style,
        ]}
      >
        <View
          ref={indicator.ref}
          style={[
            indicator.style(),
            p.variant === 'outlined' && { backgroundColor: getToken().fillSecondary },
          ]}
        />
        <Each key={(item) => item.value} of={p.options.map(option)}>
          {(item) => {
            const stop = navigation.item(item().value);
            return (
              <Toggle
                {...stop}
                disabled={item().disabled || rest.disabled}
                focusVisibleStyle={focusRing()}
                pressed={item().value === value()}
                activeStyle={
                  item().disabled || rest.disabled || reduceMotion()
                    ? undefined
                    : { transform: [{ scale: 0.98 }] }
                }
                style={{
                  ...transition('transform', 120),
                  cursor: item().disabled || rest.disabled ? 'not-allowed' : 'pointer',
                  flex: p.block && !p.vertical ? 1 : undefined,
                  ...itemMetrics(p.size),
                  borderRadius: getToken().radius,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onLayout={({ bounds }) => indicator.measure(item().value, bounds)}
                onMouseEnter={() => hovered.set(item().value)}
                onMouseLeave={() => hovered.set(undefined)}
                onChange={(e) => {
                  navigation.focus(item().value);
                  if (e.pressed) change(item().value);
                }}
              >
                <InlineText
                  fontSize={metrics(p.size).fontSize}
                  style={transition('color', 120)}
                  weight={500}
                  color={
                    item().disabled || rest.disabled
                      ? getToken().disabled
                      : item().value === value() || hovered() === item().value
                        ? getToken().text
                        : getToken().secondary
                  }
                >
                  {item().label ?? item().value}
                </InlineText>
              </Toggle>
            );
          }}
        </Each>
      </Toolbar>
    </Flexbox>
  );
}

export type ButtonGroupProps = Omit<SegmentedProps, 'block' | 'vertical' | 'variant' | 'size'>;
export function ButtonGroup(props: ButtonGroupProps) {
  const [p, rest] = split(props, [
    'options',
    'value',
    'defaultValue',
    'label',
    'onChange',
    'style',
  ]);
  const [value, change] = controllable(
    () => p.value,
    p.defaultValue,
    (next) => {
      if (next !== undefined) p.onChange?.(next);
    },
  );
  const refs = new Map<string, ViewRef>();
  const hovered = signal<string | undefined>(undefined);
  return (
    <Flexbox gap={8} width="fit-content">
      {p.label && (
        <Text fontSize={14} weight={500}>
          {p.label}
        </Text>
      )}
      <RadioGroup
        accessibilityLabel={p.label}
        {...rest}
        axis="horizontal"
        style={[
          {
            padding: 2,
            flexDirection: 'row',
            borderRadius: getToken().radiusLG,
            backgroundColor: getToken().fillTertiary,
          },
          p.style,
        ]}
      >
        <Each key={(item) => item.value} of={p.options.map(option)}>
          {(item) => (
            <Radio
              checked={item().value === value()}
              disabled={item().disabled || rest.disabled}
              focusVisibleStyle={focusRing()}
              ref={(node) => refs.set(item().value, node)}
              checkedStyle={{
                backgroundColor: getToken().elevated,
                boxShadow: getToken().shadowTertiary,
              }}
              hoverStyle={
                !item().disabled && !rest.disabled && item().value !== value()
                  ? { backgroundColor: getToken().fillSecondary }
                  : undefined
              }
              style={{
                ...transition('background-color, box-shadow', 150),
                cursor: item().disabled || rest.disabled ? 'not-allowed' : 'pointer',
                height: 28,
                minWidth: 32,
                paddingHorizontal: 12,
                borderRadius: getToken().radius,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onMouseEnter={() => hovered.set(item().value)}
              onMouseLeave={() => hovered.set(undefined)}
              onChange={() => {
                refs.get(item().value)?.focus();
                change(item().value);
              }}
            >
              <Text
                color={
                  item().disabled || rest.disabled
                    ? getToken().disabled
                    : item().value === value() || hovered() === item().value
                      ? getToken().text
                      : getToken().secondary
                }
              >
                {item().label ?? item().value}
              </Text>
            </Radio>
          )}
        </Each>
      </RadioGroup>
    </Flexbox>
  );
}

export interface TabsItem {
  children?: JSX.Element;
  disabled?: boolean;
  key: string;
  label: string;
}
export interface TabsProps extends ComponentHostProps {
  activeKey?: string;
  defaultActiveKey?: string;
  items: TabsItem[];
  onChange?: (key: string) => void;
  orientation?: 'horizontal' | 'vertical';
  size?: ControlSize;
  variant?: 'rounded' | 'square' | 'point';
}

// A disabled tab is still an arrow-key destination in React. NSH prevents
// disabled controls from taking focus, so put the keyboard stop around the
// disabled Tab. The tab itself stays disabled for presses and assistive tech.
function TabStop(props: TabProps) {
  const [stop, tab] = split(props, [
    'ref',
    'focusable',
    'focusVisibleStyle',
    'onFocusIn',
    'onFocusOut',
    'onLayout',
  ]);
  return () =>
    props.disabled ? (
      <View {...stop}>
        <Tab {...tab} />
      </View>
    ) : (
      <Tab {...props} />
    );
}

export function Tabs(props: TabsProps) {
  const [p, rest] = split(props, [
    'activeKey',
    'variant',
    'defaultActiveKey',
    'items',
    'onChange',
    'orientation',
    'size',
    'style',
  ]);
  const [key, change] = controllable(
    () => p.activeKey,
    p.defaultActiveKey ?? p.items.find((i) => !i.disabled)?.key ?? '',
    (v) => p.onChange?.(v),
  );
  const indicator = selectionIndicator(key);
  const hovered = signal<string | undefined>(undefined);
  const vertical = () => p.orientation === 'vertical';
  const rounded = () => !p.variant || p.variant === 'rounded';
  const navigation = manualNavigation(() => p.items.map((item) => item.key), vertical);
  return (
    <Flexbox gap={12} horizontal={vertical()} style={p.style}>
      <BaseTabs
        {...rest}
        orientation={p.orientation ?? 'horizontal'}
        style={{
          flexDirection: vertical() ? 'column' : 'row',
          alignSelf: 'flex-start',
          gap: rounded() ? 4 : p.variant === 'point' ? 2 : 16,
          padding: rounded() ? 3 : 0,
          borderRadius: rounded() ? 12 : 0,
          backgroundColor: rounded() ? getToken().background : 'transparent',
          boxShadow:
            p.variant === 'square'
              ? (vertical() ? 'inset -1px 0 0 ' : 'inset 0 -1px 0 ') + getToken().borderSecondary
              : undefined,
        }}
      >
        <View
          ref={indicator.ref}
          style={[
            indicator.style(p.variant, vertical()),
            rounded()
              ? { boxShadow: getToken().shadowTertiary }
              : { backgroundColor: getToken().primary },
          ]}
        />
        <Each key={(item) => item.key} of={p.items}>
          {(item) => {
            const stop = navigation.item(item().key);
            return (
              <TabStop
                {...stop}
                disabled={item().disabled}
                selected={item().key === key()}
                activeStyle={
                  item().disabled || reduceMotion() ? undefined : { transform: [{ scale: 0.98 }] }
                }
                focusVisibleStyle={{
                  ...focusRing(),
                  borderRadius: p.variant === 'square' ? 0 : getToken().radius,
                }}
                style={{
                  ...transition('transform', 120),
                  cursor: item().disabled ? 'not-allowed' : 'pointer',
                  ...itemMetrics(p.size),
                  ...(!rounded() && {
                    height: 'auto',
                    paddingTop: 8,
                    paddingBottom: p.variant === 'point' ? 14 : 8,
                  }),
                  borderRadius: p.variant === 'square' ? 0 : getToken().radius,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  justifyContent: 'center',
                }}
                onLayout={({ bounds }) => indicator.measure(item().key, bounds)}
                onMouseEnter={() => hovered.set(item().key)}
                onMouseLeave={() => hovered.set(undefined)}
                onPress={() => {
                  navigation.focus(item().key);
                  if (item().key !== key()) change(item().key);
                }}
              >
                <Text
                  fontSize={metrics(p.size).fontSize}
                  style={transition('color', 120)}
                  weight={500}
                  color={
                    item().disabled
                      ? getToken().disabled
                      : hovered() === item().key
                        ? getToken().text
                        : item().key === key()
                          ? getToken().primary
                          : getToken().secondary
                  }
                >
                  {item().label}
                </Text>
              </TabStop>
            );
          }}
        </Each>
      </BaseTabs>
      {p.items.find((item) => item.key === key())?.children}
    </Flexbox>
  );
}

export interface PaginationProps extends ComponentHostProps {
  current?: number;
  defaultCurrent?: number;
  defaultPageSize?: number;
  disabled?: boolean;
  hideOnSinglePage?: boolean;
  onChange?: (page: number, pageSize: number) => void;
  onPageSizeChange?: (page: number, pageSize: number) => void;
  pageSize?: number;
  pageSizeOptions?: number[];
  showLessItems?: boolean;
  showSizeChanger?: boolean;
  size?: 'middle' | 'small';
  total: number;
  totalBoundaryShowSizeChanger?: number;
}

type PageItem = number | 'jumpBack' | 'jumpForward' | 'previousPage' | 'nextPage';
function pageItems(current: number, count: number, buffer: number) {
  const items: PageItem[] = ['previousPage', 1];
  const start = Math.max(2, current - buffer);
  const end = Math.min(count - 1, current + buffer);
  if (start > 2) items.push('jumpBack');
  for (let n = start; n <= end; n++) items.push(n);
  if (end < count - 1) items.push('jumpForward');
  if (count > 1) items.push(count);
  items.push('nextPage');
  return items;
}
export function Pagination(props: PaginationProps) {
  const [p, rest] = split(props, [
    'current',
    'defaultCurrent',
    'defaultPageSize',
    'disabled',
    'hideOnSinglePage',
    'onChange',
    'onPageSizeChange',
    'pageSize',
    'pageSizeOptions',
    'showLessItems',
    'showSizeChanger',
    'size',
    'total',
    'totalBoundaryShowSizeChanger',
    'style',
  ]);
  const localSize = signal(p.defaultPageSize ?? 10);
  const localPage = signal(p.defaultCurrent ?? 1);
  const size = () => Math.max(1, p.pageSize ?? localSize());
  const count = (limit = size()) => Math.max(1, Math.ceil(p.total / limit));
  const current = () => Math.max(1, Math.min(count(), p.current ?? localPage()));
  const buffer = () => (p.showLessItems ? 1 : 2);
  const height = () => (p.size === 'small' ? 24 : 28);
  const hover = signal<PageItem | null>(null);
  const target = (item: PageItem) => {
    if (typeof item === 'number') return item;
    const jump = 2 * buffer() + 1;
    return current() + { previousPage: -1, nextPage: 1, jumpBack: -jump, jumpForward: jump }[item];
  };
  const commit = (page: number, limit = size()) => {
    const next = Math.max(1, Math.min(count(limit), page));
    const resized = limit !== size();
    if (!resized && next === current()) return;
    if (p.pageSize === undefined) localSize.set(limit);
    if (p.current === undefined) localPage.set(next);
    p.onChange?.(next, limit);
    if (resized) p.onPageSizeChange?.(next, limit);
  };
  const disabled = (item: PageItem) =>
    p.disabled ||
    (item === 'previousPage' && current() === 1) ||
    (item === 'nextPage' && current() === count());
  const color = (item: PageItem) =>
    disabled(item)
      ? getToken().disabled
      : item === current()
        ? getToken().text
        : getToken().secondary;
  const icon = (item: PageItem) =>
    item === 'previousPage'
      ? ChevronLeft
      : item === 'nextPage'
        ? ChevronRight
        : hover() !== item
          ? Ellipsis
          : item === 'jumpBack'
            ? ChevronsLeft
            : ChevronsRight;
  return () =>
    p.hideOnSinglePage && count() === 1 ? null : (
      <Flexbox
        horizontal
        accessibilityLabel={label('pagination')}
        align="center"
        justify="center"
        role="navigation"
        wrap="wrap"
        {...rest}
        gap={windowSize().width < 350 ? 1 : 4}
        style={p.style}
      >
        <Each key={(item) => String(item)} of={pageItems(current(), count(), buffer())}>
          {(item) => (
            <BaseButton
              disabled={disabled(item())}
              focusVisibleStyle={focusRing()}
              selected={item() === current()}
              accessibilityLabel={
                typeof item() === 'number'
                  ? String(item())
                  : label(item() as Exclude<PageItem, number>)
              }
              hoverStyle={
                disabled(item()) ? undefined : { backgroundColor: getToken().fillTertiary }
              }
              style={{
                ...transition('background-color', 150),
                minWidth: height(),
                flexShrink: 1,
                height: height(),
                paddingHorizontal: 4,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 8,
                backgroundColor: item() === current() ? getToken().fillSecondary : 'transparent',
              }}
              onMouseEnter={() => hover.set(item())}
              onMouseLeave={() => hover.set(null)}
              onPress={() => commit(target(item()))}
            >
              {typeof item() === 'number' ? (
                <Text
                  align="center"
                  color={color(item())}
                  fontSize={p.size === 'small' ? 12 : 13}
                  style={{ fontVariant: 'tabular-nums' }}
                  weight={item() === current() ? 600 : 500}
                >
                  {item()}
                </Text>
              ) : icon(item()) === Ellipsis ? (
                <Text
                  color={getToken().disabled}
                  fontSize={8}
                  lineHeight={8}
                  style={{ letterSpacing: 2, paddingLeft: 2 }}
                >
                  •••
                </Text>
              ) : (
                <Icon color={color(item())} icon={icon(item())} size={16} />
              )}
            </BaseButton>
          )}
        </Each>
        {(p.showSizeChanger ?? p.total > (p.totalBoundaryShowSizeChanger ?? 50)) && (
          <Select
            autoWidth
            accessibilityLabel={label('pageSize')}
            disabled={p.disabled}
            popupStyle={{ minWidth: 124 }}
            size={p.size}
            style={{ marginLeft: 8 }}
            value={String(size())}
            valueStyle={{ fontVariant: 'tabular-nums', lineHeight: 20 }}
            options={(p.pageSizeOptions ?? [10, 20, 50, 100]).map((n) => ({
              value: String(n),
              label: n + label('perPage'),
            }))}
            onChange={(v) => {
              if (v && Number(v) > 0) commit(current(), Number(v));
            }}
          />
        )}
      </Flexbox>
    );
}
