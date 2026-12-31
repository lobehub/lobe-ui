import {
  context,
  createAnimatedValue,
  effect,
  type JSX,
  type ListRef,
  reduceMotion,
  type ScrollEvent,
  type ScrollRef,
  signal,
  split,
  View,
  windowSize,
} from 'nsh';

import { ActionIcon, ActionIconGroup, type ActionIconGroupProps, Button } from './Button';
import { Avatar, Progress } from './display';
import { EditableMessage, type EditableMessageProps } from './editing';
import { Alert } from './feedback';
import { Icon } from './Icon';
import { InlineText } from './InlineText';
import { type InputProps, TextArea } from './Input';
import { label } from './labels';
import { Block, Flexbox, type FlexboxProps, Text } from './layout';
import {
  ArrowBigUp,
  Copy,
  CornerDownLeft,
  ListEnd,
  LoaderCircle,
  RotateCw,
  SquarePen,
  Trash,
} from './lucide';
import { getToken, transition } from './theme';

export interface MetaData {
  avatar?: string;
  backgroundColor?: string;
  title?: string;
}
export interface ChatMessage {
  content: string;
  createAt?: number;
  error?: { message: string };
  id: string;
  meta: MetaData;
  role: 'assistant' | 'user' | 'system' | 'tool';
}

export function LoadingDots(props: { color?: string; gap?: number; size?: number }) {
  const dots = [0, 1, 2].map(() => createAnimatedValue(1));
  effect(() => {
    const reduced = reduceMotion();
    dots.forEach((dot, index) => {
      if (reduced) dot.set(1);
      else
        void dot.keyframes([0.3, 1, 0.3], {
          duration: 1200,
          delay: index * 150,
          easing: 'easeInOut',
          iterations: 'infinite',
        });
    });
    return () => dots.forEach((dot) => dot.set(1));
  });
  return (
    <Flexbox horizontal align="center" gap={props.gap ?? 6} justify="center" padding={8}>
      <Each key={(i) => i} of={[0, 1, 2]}>
        {(i) => (
          <View
            style={{
              width: props.size ?? 8,
              height: props.size ?? 8,
              opacity: dots[i()],
              borderRadius: 99,
              backgroundColor: props.color ?? getToken().primary,
            }}
          />
        )}
      </Each>
    </Flexbox>
  );
}

export function ChatHeaderTitle(props: { title: string; desc?: string; tag?: JSX.Element }) {
  return (
    <Flexbox gap={4}>
      <Flexbox horizontal align="center" gap={8}>
        <Text strong fontSize={props.desc ? 14 : 16} lineHeight={props.desc ? 14 : 16}>
          {props.title}
        </Text>
        {props.tag}
      </Flexbox>
      {props.desc && (
        <Text fontSize={12} lineHeight={12} type="secondary">
          {props.desc}
        </Text>
      )}
    </Flexbox>
  );
}

export function ChatHeader(props: FlexboxProps & { left?: JSX.Element; right?: JSX.Element }) {
  const [p, rest] = split(props, ['children', 'left', 'right', 'style']);
  return (
    <Flexbox
      horizontal
      align="center"
      gap={16}
      height={52}
      paddingInline={16}
      {...rest}
      style={[
        {
          borderBottomWidth: 1,
          borderColor: getToken().borderSecondary,
          backgroundColor: getToken().container,
        },
        p.style,
      ]}
    >
      <Flexbox align="flex-start" flex={1} style={{ paddingLeft: 8 }}>
        {p.left}
      </Flexbox>
      {p.children}
      {p.right}
    </Flexbox>
  );
}

export interface ChatItemProps extends Pick<
  EditableMessageProps,
  'editing' | 'onChange' | 'onEditingChange'
> {
  actions?: JSX.Element;
  avatar: MetaData;
  errorMessage?: string;
  fontSize?: number;
  loading?: boolean;
  message?: string;
  placement?: 'left' | 'right';
  showAvatar?: boolean;
  showTitle?: boolean;
  time?: number;
  variant?: 'docs' | 'bubble';
}
function formatTime(timestamp: number) {
  const time = new Date(timestamp);
  const now = new Date();
  const two = (n: number) => String(n).padStart(2, '0');
  const clock = [time.getHours(), time.getMinutes(), time.getSeconds()].map(two).join(':');
  if (now.toDateString() === time.toDateString()) return clock;
  const date = two(time.getMonth() + 1) + '-' + two(time.getDate());
  return (
    (time.getFullYear() === now.getFullYear() ? '' : time.getFullYear() + '-') + date + ' ' + clock
  );
}

export function ChatItem(props: ChatItemProps) {
  const right = () => props.placement === 'right';
  const mobile = () => windowSize().width < 576;
  const hover = signal(false);
  return (
    <Flexbox
      align="flex-start"
      direction={right() ? 'horizontal-reverse' : 'horizontal'}
      gap={mobile() ? 6 : 12}
      paddingInline={mobile() ? 8 : 12}
      style={{ paddingTop: mobile() ? 12 : 24, paddingBottom: 12 }}
      onMouseEnter={() => hover.set(true)}
      onMouseLeave={() => hover.set(false)}
    >
      {props.showAvatar !== false && (
        <Avatar
          avatar={props.avatar.avatar}
          background={props.avatar.backgroundColor}
          size={mobile() ? 32 : 40}
          style={{ marginTop: props.showTitle ? -12 : 6 }}
          title={props.avatar.title}
        />
      )}
      <Flexbox
        align={right() ? 'flex-end' : 'flex-start'}
        gap={6}
        style={{
          marginTop: props.time ? -16 : 0,
          paddingBottom: props.time ? 8 : 0,
          maxWidth: '100%',
          flexShrink: 1,
        }}
      >
        {props.showTitle && (
          <Flexbox direction={right() ? 'horizontal-reverse' : 'horizontal'} gap={4}>
            <Text fontSize={12} lineHeight={12} type="secondary">
              {props.avatar.title}
            </Text>
            {!!props.time && (
              <Text
                fontSize={12}
                lineHeight={12}
                style={{ opacity: hover() ? 1 : 0 }}
                type="secondary"
              >
                {formatTime(props.time!)}
              </Text>
            )}
          </Flexbox>
        )}
        <Block
          paddingBlock={props.variant === 'docs' ? 0 : 8}
          paddingInline={props.variant === 'docs' ? 0 : 12}
          variant={props.variant === 'docs' ? 'borderless' : 'outlined'}
          style={{
            width: 'max-content',
            maxWidth: '100%',
            borderRadius: getToken().radiusLG,
            ...(props.variant !== 'docs' && {
              borderColor: getToken().bubbleBorder,
              backgroundColor: getToken().container,
            }),
          }}
        >
          {props.loading && !props.message ? (
            <LoadingDots size={6} />
          ) : (
            <EditableMessage
              editing={props.editing}
              fontSize={props.fontSize ?? 14}
              streaming={props.loading}
              value={props.message ?? ''}
              onChange={props.onChange}
              onEditingChange={props.onEditingChange}
            />
          )}
        </Block>
        {props.errorMessage && <Alert message={props.errorMessage} type="error" />}
        {props.actions}
      </Flexbox>
      {mobile() && props.variant === 'bubble' && props.showAvatar !== false && (
        <View style={{ width: 32, flexShrink: 0 }} />
      )}
    </Flexbox>
  );
}

export interface ChatListProps extends Pick<ChatItemProps, 'showAvatar' | 'showTitle' | 'variant'> {
  data: ChatMessage[];
  loadingId?: string;
}
export function ChatList(props: ChatListProps) {
  return (
    <Flexbox>
      <Each key={(item) => item.id} of={props.data}>
        {(item) => (
          <ChatItem
            avatar={item().meta}
            errorMessage={item().error?.message}
            loading={item().id === props.loadingId}
            message={item().content}
            placement={item().role === 'user' ? 'right' : 'left'}
            showAvatar={props.showAvatar}
            showTitle={props.showTitle}
            time={item().createAt}
            variant={props.variant}
          />
        )}
      </Each>
    </Flexbox>
  );
}

export interface ChatSendButtonProps {
  disabled?: boolean;
  leftAddons?: JSX.Element;
  loading?: boolean;
  onSend?: () => void;
  onStop?: () => void;
  rightAddons?: JSX.Element;
  showHint?: boolean;
  texts?: { send?: string; stop?: string; warp?: string };
}
// Measure the bar itself so split views and embedded composers adapt too.
// The matching React container queries live in src/chat/ChatInputArea/style.ts.
const CompactBar = context<() => boolean>(() => false);

export function ChatSendButton(props: ChatSendButtonProps) {
  const compact = CompactBar();
  return (
    <Flexbox
      horizontal
      align="center"
      gap={8}
      justify="flex-end"
      paddingInline={16}
      style={{ flexShrink: 1 }}
    >
      <Flexbox horizontal gap={8}>
        {props.leftAddons}
      </Flexbox>
      {(props.showHint ?? !compact()) && (
        <Flexbox
          horizontal
          align="center"
          gap={4}
          style={{ marginRight: 12, flexShrink: 1, overflow: 'hidden' }}
        >
          <Icon color={getToken().muted} icon={CornerDownLeft} size={12} />
          <InlineText fontSize={12} type="secondary">
            {props.texts?.send ?? label('send')}
          </InlineText>
          <InlineText fontSize={12} type="secondary">
            /
          </InlineText>
          <Flexbox horizontal>
            <Icon color={getToken().muted} icon={ArrowBigUp} size={12} />
            <Icon color={getToken().muted} icon={CornerDownLeft} size={12} />
          </Flexbox>
          <InlineText fontSize={12} type="secondary">
            {props.texts?.warp ?? label('warp')}
          </InlineText>
        </Flexbox>
      )}
      {props.rightAddons}
      <Button
        disabled={props.loading ? !props.onStop : props.disabled}
        icon={props.loading && <Icon spin icon={LoaderCircle} size="small" />}
        variant={props.loading ? 'outline' : 'primary'}
        onClick={() => (props.loading ? props.onStop?.() : props.onSend?.())}
      >
        {props.loading
          ? (props.texts?.stop ?? label('stop'))
          : (props.texts?.send ?? label('send'))}
      </Button>
    </Flexbox>
  );
}
export interface ChatInputAreaInnerProps extends Omit<InputProps, 'onInput'> {
  loading?: boolean;
  onInput?: (value: string) => void;
  onSend?: () => void;
}
export function ChatInputAreaInner(props: ChatInputAreaInnerProps) {
  const [p, rest] = split(props, [
    'onInput',
    'onChange',
    'onSend',
    'loading',
    'onSubmit',
    'onCompositionChange',
  ]);
  const composing = signal(false);
  return (
    <TextArea
      fieldStyle={{ minHeight: 60 }}
      submitBehavior="submit"
      variant="borderless"
      {...rest}
      onChange={(text) => {
        p.onInput?.(text);
        p.onChange?.(text);
      }}
      onCompositionChange={(e) => {
        composing.set(e.composing);
        p.onCompositionChange?.(e);
      }}
      onSubmit={(e) => {
        p.onSubmit?.(e);
        if (!rest.disabled && !p.loading && !composing()) p.onSend?.();
      }}
    />
  );
}
export interface ChatInputActionBarProps {
  leftAddons?: JSX.Element;
  padding?: number;
  rightAddons?: JSX.Element;
}
export function ChatInputActionBar(props: ChatInputActionBarProps) {
  const width = signal(0);
  const padding = () => props.padding ?? 16;
  const compact = () => width() - 2 * padding() < (props.leftAddons ? 360 : 260);

  return (
    <Flexbox
      horizontal
      align="center"
      justify="space-between"
      paddingInline={padding()}
      onLayout={({ bounds }) => width.set(bounds.size.width)}
    >
      <Flexbox horizontal align="center" flex={1} gap={windowSize().width < 576 ? 0 : 4}>
        {props.leftAddons}
      </Flexbox>
      <CompactBar.Provider value={compact}>{props.rightAddons}</CompactBar.Provider>
    </Flexbox>
  );
}
export interface ChatInputAreaProps extends ChatInputAreaInnerProps {
  bottomAddons?: JSX.Element;
  onStop?: () => void;
  texts?: ChatSendButtonProps['texts'];
  topAddons?: JSX.Element;
}
export function ChatInputArea(props: ChatInputAreaProps) {
  const [p, rest] = split(props, ['onStop', 'texts', 'topAddons', 'bottomAddons']);
  return (
    <Block gap={8} style={{ paddingTop: 8, paddingBottom: 12 }} variant="borderless">
      {p.topAddons}
      <ChatInputAreaInner
        fieldStyle={{ minHeight: 68, paddingVertical: 0, paddingHorizontal: 16 }}
        {...rest}
      />
      <ChatInputActionBar
        leftAddons={p.bottomAddons}
        padding={0}
        rightAddons={
          <ChatSendButton
            disabled={rest.disabled}
            loading={rest.loading}
            texts={p.texts}
            onSend={rest.onSend}
            onStop={p.onStop}
          />
        }
      />
    </Block>
  );
}

export interface ChatActionsBarProps extends Partial<ActionIconGroupProps> {
  text?: { regenerate?: string; edit?: string; copy?: string; delete?: string };
}
export function ChatActionsBar(props: ChatActionsBarProps) {
  const [p, rest] = split(props, ['text', 'items', 'menu']);
  const regenerate = () => ({
    key: 'regenerate',
    label: p.text?.regenerate ?? label('regenerate'),
    icon: RotateCw,
  });
  const edit = () => ({ key: 'edit', label: p.text?.edit ?? label('edit'), icon: SquarePen });
  return (
    <ActionIconGroup
      size="small"
      {...rest}
      items={p.items ?? [regenerate(), edit()]}
      menu={
        p.menu ?? [
          edit(),
          { key: 'copy', label: p.text?.copy ?? label('copy'), icon: Copy },
          regenerate(),
          { type: 'divider' },
          { key: 'del', label: p.text?.delete ?? label('del'), icon: Trash },
        ]
      }
    />
  );
}

export interface TokenTagProps {
  maxValue: number;
  mode?: 'remained' | 'used';
  showInfo?: boolean;
  size?: number;
  text?: { remained?: string; used?: string; overload?: string };
  value: number;
}
export function TokenTag(props: TokenTagProps) {
  const ratio = () => (props.maxValue > 0 ? props.value / props.maxValue : 1);
  const title = () => {
    const mode = props.mode ?? 'remained';
    if (ratio() >= 1) return props.text?.overload ?? label('overload');
    const tokens = mode === 'used' ? props.value : props.maxValue - props.value;
    const count = String(Math.round(tokens)).replaceAll(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (props.text?.[mode] ?? label(mode)) + ' ' + count;
  };
  return (
    <ActionIcon
      accessibilityLabel={title()}
      size={props.size ?? 20}
      title={props.showInfo ? title() : undefined}
      icon={
        <Progress
          accessibilityLabel={title()}
          percent={ratio() * 100}
          showInfo={false}
          size={props.size ?? 20}
          type="circle"
          strokeColor={
            ratio() >= 0.9
              ? getToken().error.base
              : ratio() >= 0.7
                ? getToken().warning.base
                : getToken().text
          }
        />
      }
    />
  );
}

export interface BackBottomProps {
  onClick?: () => void;
  scroll: ScrollEvent;
  target: ScrollRef | ListRef;
  text?: string;
  visibilityHeight?: number;
}
export function BackBottom(props: BackBottomProps) {
  const compact = () => windowSize().width < 576;
  const visible = () =>
    props.scroll.contentSize.height - props.scroll.size.height - props.scroll.offset.y >
    (props.visibilityHeight ?? 240);
  return (
    <View
      accessibilityElementsHidden={!visible()}
      style={{
        ...transition('opacity, transform', 160),
        position: 'absolute',
        bottom: 16,
        right: compact() ? 0 : 16,
        opacity: visible() ? 1 : 0,
        pointerEvents: visible() ? 'auto' : 'none',
        transform: [{ translateY: visible() ? 0 : 16 }],
      }}
    >
      <Button
        focusable={visible()}
        icon={ListEnd}
        shape="round"
        size="small"
        variant="secondary"
        style={
          compact()
            ? { borderTopRightRadius: 0, borderBottomRightRadius: 0, borderRightWidth: 0 }
            : undefined
        }
        onClick={() => {
          if ('scrollToIndex' in props.target)
            props.target.scrollToEnd({ animated: !reduceMotion() });
          else
            props.target.scrollTo({
              y: props.scroll.contentSize.height - props.scroll.size.height,
              animated: !reduceMotion(),
            });
          props.onClick?.();
        }}
      >
        {props.text ?? label('bottom')}
      </Button>
    </View>
  );
}

export * from './editing';
