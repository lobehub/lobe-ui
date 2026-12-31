import {
  effect,
  type InputRef,
  type JSX,
  linkedSignal,
  signal,
  untracked,
  type ViewRef,
  windowSize,
} from 'nsh';

import { ActionIcon, Button } from './Button';
import { Markdown } from './display';
import { Modal } from './feedback';
import { Input, Select, TextArea } from './Input';
import { label } from './labels';
import { Flexbox } from './layout';
import { Plus, RotateCcw, Save, Trash } from './lucide';
import { codeFace, controllable, type ControlSize, dialogViewport, macDesktop } from './theme';
import { fontFamilyCode } from './tokens';

export interface MessageInputProps {
  defaultValue?: string;
  editButtonSize?: ControlSize;
  onCancel?: () => void;
  onConfirm?: (text: string) => void;
  placeholder?: string;
  testID?: string;
  text?: { cancel?: string; confirm?: string };
}
export function MessageInput(props: MessageInputProps) {
  const draft = signal(props.defaultValue ?? '');
  return (
    <Flexbox gap={16}>
      <TextArea
        placeholder={props.placeholder}
        testID={props.testID}
        value={draft()}
        variant="borderless"
        fieldStyle={
          windowSize().width < 576
            ? { minHeight: 57 }
            : {
                minHeight: macDesktop ? 23.5 : 23,
                paddingHorizontal: 0,
                paddingVertical: 0,
                borderWidth: 0,
              }
        }
        style={{
          ...codeFace,
          fontFamily: fontFamilyCode,
          fontSize: 13,
          lineHeight: windowSize().width < 576 ? 19.5 : macDesktop ? 23 : 23.4,
          // The unpadded desktop editor already begins on the content origin.
          ...(windowSize().width >= 576 && { top: 0 }),
        }}
        onChange={draft.set}
        onKeyDown={(e) => {
          if (e.isComposing) return;
          if (e.key === 'Escape') props.onCancel?.();
          if (e.key === 'Enter' && (e.modifiers.platform || e.modifiers.control))
            props.onConfirm?.(draft());
        }}
      />
      <Flexbox direction="horizontal-reverse" gap={8}>
        <Button
          size={props.editButtonSize}
          variant="primary"
          onClick={() => props.onConfirm?.(draft())}
        >
          {props.text?.confirm ?? label('saveMessage')}
        </Button>
        <Button size={props.editButtonSize} variant="secondary" onClick={props.onCancel}>
          {props.text?.cancel ?? label('cancel')}
        </Button>
      </Flexbox>
    </Flexbox>
  );
}

export interface MessageModalProps {
  editing?: boolean;
  extra?: JSX.Element;
  inputTestID?: string;
  onChange?: (text: string) => void;
  onEditingChange?: (editing: boolean) => void;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  placeholder?: string;
  /** Trigger to focus after the dialog closes. */
  returnFocus?: ViewRef | null;
  text?: MessageInputProps['text'] & { title?: string; edit?: string };
  value: string;
}
export function MessageModal(props: MessageModalProps) {
  const viewport = dialogViewport();
  const [editing, setEditing] = controllable(
    () => props.editing,
    false,
    (v) => props.onEditingChange?.(v),
  );
  // Snapshot once per edit session, even if the parent opens directly in edit mode.
  const draft = linkedSignal(() => (props.open && editing() ? untracked(() => props.value) : ''));
  const close = () => {
    setEditing(false);
    props.onOpenChange?.(false);
  };
  return (
    <Modal
      allowFullscreen
      height={Math.round(viewport().height * 0.75)}
      open={!!props.open}
      returnFocus={props.returnFocus}
      title={props.text?.title}
      footer={
        editing() ? (
          <Flexbox horizontal gap={8} justify="flex-end">
            <Button onClick={() => setEditing(false)}>
              {props.text?.cancel ?? label('cancel')}
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                props.onChange?.(draft());
                setEditing(false);
              }}
            >
              {props.text?.confirm ?? label('saveMessage')}
            </Button>
          </Flexbox>
        ) : (
          <Flexbox horizontal gap={8} justify="flex-end">
            <Button onClick={close}>{props.text?.cancel ?? label('cancel')}</Button>
            <Button variant="primary" onClick={() => setEditing(true)}>
              {props.text?.edit ?? label('edit')}
            </Button>
          </Flexbox>
        )
      }
      onCancel={close}
    >
      {props.open &&
        (editing() ? (
          <TextArea
            fieldStyle={{ paddingHorizontal: 0, paddingVertical: 0, borderWidth: 0 }}
            placeholder={props.placeholder}
            testID={props.inputTestID}
            value={draft()}
            variant="borderless"
            style={{
              ...codeFace,
              fontFamily: fontFamilyCode,
              fontSize: 13,
              lineHeight: windowSize().width < 576 ? 19.5 : 23.4,
            }}
            onChange={draft.set}
          />
        ) : (
          <>
            {props.extra}
            <Markdown fontSize={14}>{props.value || props.placeholder || ''}</Markdown>
          </>
        ))}
    </Modal>
  );
}

export interface EditableMessageProps extends Omit<MessageModalProps, 'open' | 'extra'> {
  editButtonSize?: ControlSize;
  fontSize?: number;
  openModal?: boolean;
  showEditWhenEmpty?: boolean;
  streaming?: boolean;
}
export function EditableMessage(props: EditableMessageProps) {
  const [editing, setEditing] = controllable(
    () => props.editing,
    false,
    (v) => props.onEditingChange?.(v),
  );
  return (
    <>
      {!props.openModal && (editing() || (!props.value && props.showEditWhenEmpty)) ? (
        <MessageInput
          defaultValue={props.value}
          editButtonSize={props.editButtonSize}
          placeholder={props.placeholder}
          testID={props.inputTestID}
          text={props.text}
          onCancel={() => setEditing(false)}
          onConfirm={(v) => {
            props.onChange?.(v);
            setEditing(false);
          }}
        />
      ) : (
        <Markdown fontSize={props.fontSize} options={{ streaming: props.streaming }} variant="chat">
          {props.value || props.placeholder || ''}
        </Markdown>
      )}
      {props.openModal && (
        <MessageModal
          open
          editing={editing()}
          placeholder={props.placeholder}
          returnFocus={props.returnFocus}
          text={props.text}
          value={props.value}
          onChange={props.onChange}
          onEditingChange={setEditing}
          onOpenChange={props.onOpenChange}
        />
      )}
    </>
  );
}

export interface LLMMessage {
  content: string;
  role: 'system' | 'user' | 'assistant' | 'function';
}
export interface EditableMessageListProps {
  dataSources: LLMMessage[];
  disabled?: boolean;
  onChange?: (messages: LLMMessage[]) => void;
  texts?: {
    system?: string;
    input?: string;
    output?: string;
    delete?: string;
    addProps?: string;
    inputPlaceholder?: string;
    outputPlaceholder?: string;
    reset?: string;
    submit?: string;
  };
}
function MessageField(props: {
  autoFocus: boolean;
  disabled?: boolean;
  message: LLMMessage;
  texts?: EditableMessageListProps['texts'];
  onSubmit: (content: string) => void;
}) {
  let input: InputRef | undefined;
  const draft = signal(props.message.content);
  effect(() => draft.set(props.message.content));
  const submit = () => {
    if (props.disabled) return;
    if (draft() !== props.message.content) props.onSubmit(draft());
    input?.focus();
  };
  return (
    <Input
      autoFocus={props.autoFocus}
      disabled={props.disabled}
      submitBehavior="submit"
      value={draft()}
      placeholder={
        props.message.role === 'user'
          ? (props.texts?.inputPlaceholder ?? label('inputPlaceholder'))
          : (props.texts?.outputPlaceholder ?? label('outputPlaceholder'))
      }
      ref={(node) => {
        input = node;
      }}
      suffix={
        draft() !== props.message.content &&
        !props.disabled && (
          <Flexbox horizontal gap={2} style={{ marginRight: -4 }}>
            <ActionIcon
              icon={RotateCcw}
              size="small"
              title={props.texts?.reset ?? label('reset')}
              onClick={() => draft.set(props.message.content)}
            />
            <ActionIcon
              icon={Save}
              size="small"
              title={props.texts?.submit ?? label('submit')}
              variant="filled"
              onClick={submit}
            />
          </Flexbox>
        )
      }
      onChange={draft.set}
      onSubmit={submit}
    />
  );
}

export function EditableMessageList(props: EditableMessageListProps) {
  const rowWidth = signal(windowSize().width);
  const roleWidth = 120;
  const deleteWidth = 36;
  const gap = 8;
  // React starts with a 100% input. Share the excess width by the three
  // content boxes, excluding the field padding and the delete button border.
  const roleContent = roleWidth - 2 * 12;
  const deleteContent = deleteWidth - 2;
  const shrink = () =>
    (roleWidth + deleteWidth + 2 * gap) / (roleContent + rowWidth() - 2 * 13 + deleteContent);
  const update = (index: number, patch: Partial<LLMMessage>) => {
    props.onChange?.(
      props.dataSources.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  };
  return (
    <Flexbox gap={12} onLayout={({ bounds }) => rowWidth.set(bounds.size.width)}>
      <Each key="index" of={props.dataSources}>
        {(item, index) => (
          <Flexbox horizontal align="center" gap={gap}>
            <Select
              autoWidth
              disabled={props.disabled}
              popupStyle={{ minWidth: 102 }}
              value={item().role}
              options={[
                { value: 'system', label: props.texts?.system ?? label('system') },
                { value: 'user', label: props.texts?.input ?? label('input') },
                { value: 'assistant', label: props.texts?.output ?? label('output') },
              ]}
              style={{
                maxWidth: roleWidth,
                minWidth: Math.max(0, roleWidth - roleContent * shrink()),
              }}
              onChange={(role) => {
                if (role === 'system' || role === 'user' || role === 'assistant')
                  update(index(), { role });
              }}
            />
            <Flexbox allowShrink flex={1}>
              <MessageField
                autoFocus={!props.disabled && index() === props.dataSources.length - 1}
                disabled={props.disabled}
                message={item()}
                texts={props.texts}
                onSubmit={(content) => update(index(), { content })}
              />
            </Flexbox>
            <ActionIcon
              disabled={props.disabled}
              icon={Trash}
              size={{ blockSize: deleteWidth, size: 20 }}
              style={{ width: Math.max(22, deleteWidth - deleteContent * shrink()) }}
              title={props.texts?.delete ?? label('del')}
              variant="filled"
              onClick={() => props.onChange?.(props.dataSources.filter((_, i) => i !== index()))}
            />
          </Flexbox>
        )}
      </Each>
      <Button
        block
        disabled={props.disabled}
        icon={Plus}
        onClick={() => {
          const added: LLMMessage = {
            role: props.dataSources.at(-1)?.role === 'user' ? 'assistant' : 'user',
            content: '',
          };
          props.onChange?.([...props.dataSources, added]);
        }}
      >
        {props.texts?.addProps ?? label('add')}
      </Button>
    </Flexbox>
  );
}
