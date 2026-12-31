import {
  cleanup,
  type ComponentHostProps,
  createAnimatedValue,
  effect,
  inputModality,
  type JSX,
  reduceMotion,
  Scroll,
  signal,
  split,
  type TimingConfig,
  untracked,
  View,
  type ViewProps,
  type ViewRef,
} from 'nsh';
import {
  Accordion as BaseAccordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Collapsible as BaseCollapsible,
  Dialog,
  Popover as BasePopover,
  type PopoverProps as BasePopoverProps,
  Tooltip as BaseTooltip,
  type TooltipProps as BaseTooltipProps,
} from 'nsh/base';

import { Button } from './Button';
import { Icon, IconSlot } from './Icon';
import { IconControl } from './IconControl';
import { label } from './labels';
import { Block, Center, Flexbox, Text } from './layout';
import {
  ChevronDown,
  ChevronRight,
  CircleCheckBig,
  CircleX,
  Info,
  Maximize2,
  Minimize2,
  TriangleAlert,
  X,
} from './lucide';
import {
  controllable,
  dialogViewport,
  focusRing,
  getToken,
  halfTurn,
  macDesktop,
  popupHidden,
  popupShadow,
  type Status,
  tooltipControl,
  tooltipExit,
  tooltipHidden,
  tooltipStyle,
  transition,
} from './theme';

export interface AlertProps extends ViewProps {
  action?: JSX.Element;
  closable?: boolean;
  closeLabel?: string;
  colorfulText?: boolean;
  description?: string;
  icon?: JSX.Element;
  message?: string;
  onClose?: () => void;
  showIcon?: boolean;
  title?: string;
  type?: Status | 'secondary';
  variant?: 'plain' | 'soft' | 'outlined' | 'borderless';
}
const alertIcons = {
  info: Info,
  secondary: TriangleAlert,
  warning: TriangleAlert,
  success: CircleCheckBig,
  error: CircleX,
};
export function Alert(props: AlertProps) {
  const [p, rest] = split(props, [
    'action',
    'closable',
    'closeLabel',
    'colorfulText',
    'description',
    'icon',
    'showIcon',
    'message',
    'onClose',
    'title',
    'type',
    'variant',
    'style',
    'children',
  ]);
  const tone = () => (p.type === 'secondary' ? undefined : getToken()[p.type ?? 'info']);
  const plain = () => p.variant === 'plain' || p.variant === 'borderless';
  const closed = signal(false);
  return () =>
    closed() ? null : (
      <Flexbox
        horizontal
        align={p.description ? 'flex-start' : 'center'}
        gap={10}
        role="alert"
        {...rest}
        style={[
          {
            borderRadius: getToken().radius,
            paddingVertical: plain() ? 2 : p.description ? 12 : 10,
            paddingHorizontal: plain() ? 0 : p.description ? 14 : 12,
            backgroundColor:
              plain() || p.variant === 'outlined'
                ? 'transparent'
                : (tone()?.alert ?? getToken().fillTertiary),
            boxShadow: plain()
              ? undefined
              : `inset 0 0 0 1px ${tone()?.alertBorder ?? getToken().fill}`,
          },
          p.style,
        ]}
      >
        {p.showIcon !== false && (
          <Center height={20}>
            <IconSlot
              color={tone()?.base ?? getToken().secondary}
              icon={p.icon ?? alertIcons[p.type ?? 'info']}
              size={p.description ? 18 : 16}
            />
          </Center>
        )}
        <Flexbox flex={1}>
          {(p.title || p.message) && (
            <Text color={p.colorfulText ? tone()?.base : undefined} lineHeight={20} weight={500}>
              {p.title ?? p.message}
            </Text>
          )}
          {p.description && (
            <Text color={getToken().secondary} fontSize={13} lineHeight={20}>
              {p.description}
            </Text>
          )}
          {p.children}
        </Flexbox>
        {p.action}
        {p.closable && (
          <IconControl
            icon={X}
            kind="alert"
            label={p.closeLabel ?? label('closeAlert')}
            size={14}
            onClick={() => {
              closed.set(true);
              p.onClose?.();
            }}
          />
        )}
      </Flexbox>
    );
}

export function Empty(
  props: ViewProps & {
    title?: string;
    description?: string;
    emoji?: string;
    action?: JSX.Element;
    variant?: 'default' | 'dashed';
  },
) {
  const [p, rest] = split(props, [
    'title',
    'description',
    'emoji',
    'action',
    'variant',
    'style',
    'children',
  ]);
  return (
    <Center
      gap={4}
      paddingBlock={24}
      paddingInline={16}
      {...rest}
      style={[
        p.variant === 'dashed' && {
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: getToken().border,
          borderRadius: getToken().radiusLG,
        },
        p.style,
      ]}
    >
      {p.emoji && <Text fontSize={32}>{p.emoji}</Text>}
      {p.title && (
        <Text align="center" style={{ marginTop: 6 }} weight={500}>
          {p.title}
        </Text>
      )}
      {p.description && (
        <Text
          align="center"
          fontSize={13}
          style={macDesktop && { marginBottom: -0.5 }}
          type="secondary"
        >
          {p.description}
        </Text>
      )}
      {p.children}
      {p.action}
    </Center>
  );
}

export function Collapsible(props: ComponentHostProps & { open: boolean; children?: JSX.Element }) {
  const [p, rest] = split(props, ['children']);
  return <BaseCollapsible {...rest} reveal content={p.children} />;
}

export interface AccordionProps extends ComponentHostProps {
  defaultValue?: string[];
  gap?: number;
  hideIndicator?: boolean;
  indicatorPlacement?: 'start' | 'end';
  items: { key: string; title: string; disabled?: boolean; children?: JSX.Element }[];
  keepMounted?: boolean;
  multiple?: boolean;
  onValueChange?: (value: string[]) => void;
  value?: string[];
  variant?: 'filled' | 'outlined' | 'borderless';
}
export function Accordion(props: AccordionProps) {
  const [p, rest] = split(props, [
    'items',
    'hideIndicator',
    'indicatorPlacement',
    'defaultValue',
    'value',
    'onValueChange',
    'gap',
    'keepMounted',
    'variant',
    'style',
  ]);
  const [value, change] = controllable(
    () => p.value,
    p.defaultValue ?? [],
    (v) => p.onValueChange?.(v),
  );
  const flush = () => !p.variant || p.variant === 'borderless';
  const leading = () => !p.hideIndicator && p.indicatorPlacement !== 'end';
  const panelPadding = () => (flush() ? 12 : 14);
  return (
    <BaseAccordion
      multiple
      {...rest}
      style={[{ gap: p.gap ?? 0 }, p.style]}
      value={value()}
      onChange={(e) => change(e.value)}
    >
      <Each key={(item) => item.key} of={p.items}>
        {(item) => (
          <AccordionItem disabled={item().disabled} value={item().key}>
            <Block variant={p.variant ?? 'borderless'}>
              <AccordionHeader>
                <AccordionTrigger
                  accessibilityLabel={item().title}
                  disabledStyle={{ opacity: 0.5 }}
                  focusVisibleStyle={focusRing()}
                  hoverStyle={{ backgroundColor: getToken().fillTertiary }}
                  style={{
                    ...transition('background-color', 150),
                    borderRadius: getToken().radius,
                    gap: 8,
                    paddingVertical: flush() ? 8 : 12,
                    marginHorizontal: flush() ? -8 : 0,
                    paddingHorizontal: flush() ? 8 : 16,
                    flexDirection: leading() ? 'row' : 'row-reverse',
                    alignItems: 'center',
                  }}
                >
                  {!p.hideIndicator && (
                    <View
                      style={{
                        ...transition('transform', 200),
                        transform: [
                          {
                            rotate: value().includes(item().key)
                              ? leading()
                                ? '90deg'
                                : halfTurn
                              : '0deg',
                          },
                        ],
                      }}
                    >
                      <Icon
                        color={getToken().muted}
                        icon={leading() ? ChevronRight : ChevronDown}
                        size={16}
                      />
                    </View>
                  )}
                  <Text style={{ flex: 1 }}>{item().title}</Text>
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel
                keepMounted={p.keepMounted}
                reveal={!reduceMotion()}
                revealSpring={{ stiffness: 820, damping: 52 }}
              >
                <Flexbox
                  style={{
                    paddingLeft: (flush() ? 0 : 16) + (leading() ? 24 : 0),
                    paddingRight: flush() ? 0 : 16,
                    paddingBottom: panelPadding(),
                    // Reserve the first 14px / 1.6 line box even when the
                    // child's own line height rounds down to 22px.
                    minHeight: item().children ? panelPadding() + 14 * 1.6 : undefined,
                  }}
                >
                  {item().children}
                </Flexbox>
              </AccordionPanel>
            </Block>
          </AccordionItem>
        )}
      </Each>
    </BaseAccordion>
  );
}

export interface ModalProps {
  allowFullscreen?: boolean;
  cancelText?: string;
  children?: JSX.Element;
  closable?: boolean;
  confirmLoading?: boolean;
  footer?: JSX.Element;
  height?: number;
  okText?: string;
  onCancel?: () => void;
  onOk?: () => void;
  open: boolean;
  /** Trigger to focus on dismissal, including a pointer-opened dialog on macOS. */
  returnFocus?: ViewRef | null;
  title?: string;
  width?: number;
}
export function Modal(props: ModalProps) {
  const expanded = signal(false);
  // Keep the focus trap and backdrop mounted through dismissal. Using NSH
  // animated values also keeps entry running as the host promotes the iframe.
  const mounted = signal(false);
  const fade = createAnimatedValue(0);
  const scale = createAnimatedValue(0.97);
  const shade = createAnimatedValue(0);
  effect(() => {
    const open = props.open;
    const visible = untracked(mounted);
    if (!open && !visible) return;
    const immediate = reduceMotion();
    const panel: TimingConfig = open
      ? { duration: 220, easing: [0.32, 0.72, 0, 1] }
      : { duration: 120, easing: [0.4, 0, 1, 1] };
    const mask: TimingConfig = { duration: 180, easing: [0.32, 0.72, 0, 1] };
    const hide = () => {
      expanded.set(false);
      mounted.set(false);
      // Let the host release its focus trap before returning to the trigger.
      // On macOS a mouse press need not give that button focus on opening.
      queueMicrotask(() => {
        if (!mounted() && !props.open) props.returnFocus?.focus();
      });
    };
    if (open) {
      if (!visible) scale.set(0.97);
      mounted.set(true);
    }
    if (immediate) {
      fade.set(open ? 1 : 0);
      scale.set(open ? 1 : 0.98);
      shade.set(open ? 1 : 0);
      if (!open) hide();
      return;
    }
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      void fade.timing(open ? 1 : 0, panel);
      void scale.timing(open ? 1 : 0.98, panel);
      void shade.timing(open ? 1 : 0, mask).then(({ finished }) => {
        if (finished && !open && !cancelled) hide();
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  });
  const close = () => {
    if (props.open) props.onCancel?.();
  };
  const viewport = dialogViewport();
  const full = () => props.allowFullscreen && expanded();
  const fixed = () => full() || props.height !== undefined;
  const hasHeader = () => props.title || props.closable !== false || props.allowFullscreen;
  return (
    <Dialog
      accessibilityLabel={props.title}
      animation="none"
      backdropStyle={{ backgroundColor: getToken().container + '99', opacity: shade }}
      closeOnBackdropPress={false}
      closeOnEscape={false}
      closeOnSwipe={false}
      open={mounted()}
      style={{
        opacity: fade,
        transform: [{ scale }],
        width: full()
          ? viewport().width
          : Math.min(props.width ?? 520, Math.max(0, viewport().width - 32)),
        height: full() ? viewport().height : props.height,
        maxHeight: full() ? viewport().height : Math.max(0, viewport().height - 64),
        backgroundColor: getToken().elevated,
        borderRadius: full() ? 0 : getToken().radiusLG,
        boxShadow: full() ? undefined : getToken().shadow + ', ' + getToken().ring,
        overflow: 'hidden',
        alignSelf: 'center',
        margin: 'auto',
      }}
      onCancel={close}
    >
      {hasHeader() && (
        <Flexbox
          horizontal
          align="center"
          gap={4}
          paddingBlock={8}
          paddingInline={16}
          style={{ minHeight: 48, paddingRight: 12 }}
        >
          <Flexbox flex={1}>
            <Text weight={600}>{props.title}</Text>
          </Flexbox>
          {props.allowFullscreen && (
            <IconControl
              blockSize={28}
              icon={full() ? Minimize2 : Maximize2}
              kind="dialog"
              label={full() ? label('shrink') : label('expand')}
              size={15}
              onClick={() => expanded.set(!expanded())}
            />
          )}
          {props.closable !== false && (
            <IconControl icon={X} kind="dialog" label={label('close')} size={16} onClick={close} />
          )}
        </Flexbox>
      )}
      <Scroll
        style={{ flex: fixed() ? 1 : undefined, flexShrink: 1 }}
        contentStyle={{
          paddingHorizontal: 16,
          paddingTop: hasHeader() ? 0 : 16,
          paddingBottom: props.footer === null ? 16 : 24,
        }}
      >
        {props.children}
      </Scroll>
      {props.footer !== null && (
        <Flexbox
          paddingBlock={12}
          paddingInline={16}
          style={{
            borderTopWidth: 1,
            borderColor: getToken().fillBorder,
            backgroundColor: getToken().fillQuaternary,
          }}
        >
          {props.footer === undefined ? (
            <Flexbox horizontal gap={8} justify="flex-end">
              <Button onClick={close}>{props.cancelText ?? label('cancel')}</Button>
              <Button loading={props.confirmLoading} variant="primary" onClick={props.onOk}>
                {props.okText ?? label('confirm')}
              </Button>
            </Flexbox>
          ) : (
            props.footer
          )}
        </Flexbox>
      )}
    </Dialog>
  );
}

export interface PopoverProps extends Omit<BasePopoverProps, 'trigger' | 'onOpenChange'> {
  closeDelay?: number;
  content: JSX.Element;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  trigger?: 'hover' | 'click';
}
export function Popover(props: PopoverProps) {
  const [p, rest] = split(props, [
    'children',
    'content',
    'onOpenChange',
    'popupStyle',
    'open',
    'defaultOpen',
    'trigger',
    'openDelay',
    'closeDelay',
  ]);
  const [open, change] = controllable(
    () => p.open ?? undefined,
    p.defaultOpen ?? false,
    (v) => p.onOpenChange?.(v),
  );
  const hover = () => p.trigger !== 'click';
  let timer: number | undefined;
  const cancel = () => {
    clearTimeout(timer);
    timer = undefined;
  };
  cleanup(cancel);
  function schedule(next: boolean) {
    if (!hover()) return;
    cancel();
    if (open() === next) return;
    timer = setTimeout(
      () => {
        timer = undefined;
        if (hover() && open() !== next) change(next);
      },
      next ? (p.openDelay ?? 100) : (p.closeDelay ?? 100),
    );
  }
  return (
    <View
      style={{ alignSelf: 'flex-start' }}
      onMouseEnter={() => schedule(true)}
      onMouseLeave={() => schedule(false)}
    >
      <BasePopover
        margin={4}
        offset={6}
        open={open()}
        placement="top"
        popupStartingStyle={popupHidden(rest.placement ?? 'top')}
        popupEndingStyle={{
          ...popupHidden(rest.placement ?? 'top'),
          ...transition('opacity, transform', 75),
          transitionTimingFunction: 'ease-in',
        }}
        {...rest}
        trigger={p.children}
        popupStyle={[
          {
            ...transition('opacity, transform', 150),
            boxShadow: popupShadow(),
            backgroundColor: getToken().elevated,
            borderRadius: getToken().radius,
            transformOrigin:
              rest.placement === 'bottom'
                ? 'center top'
                : rest.placement === 'right'
                  ? 'left center'
                  : rest.placement === 'left'
                    ? 'right center'
                    : 'center bottom',
          },
          p.popupStyle,
        ]}
        onOpenChange={(e) => {
          if (
            hover() &&
            e.reason === 'triggerPress' &&
            e.open &&
            inputModality() === 'pointer' &&
            timer !== undefined
          )
            return;
          cancel();
          if (open() !== e.open) change(e.open);
        }}
      >
        <View style={{ padding: 12 }} onMouseEnter={cancel} onMouseLeave={() => schedule(false)}>
          {p.content}
        </View>
      </BasePopover>
    </View>
  );
}

export function Tooltip(props: BaseTooltipProps & { title: string }) {
  const [p, rest] = split(props, ['title', 'children', 'style']);
  const tooltip = tooltipControl(rest);
  return (
    <View
      style={{ alignSelf: 'flex-start' }}
      tooltip={
        <BaseTooltip
          delay={400}
          endingStyle={tooltipExit(rest.placement)}
          offset={6}
          startingStyle={tooltipHidden(rest.placement)}
          {...rest}
          open={tooltip.open()}
          style={[tooltipStyle(), p.style]}
          onOpenChange={tooltip.onOpenChange}
        >
          <Text color={getToken().secondary} fontSize={12} lineHeight={14.4}>
            {p.title}
          </Text>
        </BaseTooltip>
      }
    >
      {p.children}
    </View>
  );
}
