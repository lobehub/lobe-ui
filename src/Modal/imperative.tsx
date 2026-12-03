'use client';

import type { ReactNode } from 'react';
import { memo, useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

import { useAppElement } from '@/ConfigProvider/AppElementContext';
import { useIsClient } from '@/hooks/useIsClient';
import modalMessages from '@/i18n/resources/en/modal';
import { useTranslation } from '@/i18n/useTranslation';
import { registerDevSingleton } from '@/utils/devSingleton';

import { Button } from '../Button';
import { withDefaultVariant } from '../Button/appearance';
import {
  ModalBackdrop,
  ModalClose,
  ModalContentImpl,
  ModalFooter,
  ModalHeader,
  ModalPopup,
  ModalPortal,
  ModalRoot,
  ModalTitle,
} from './atoms';
import { ModalContext, useModalContext } from './context';
import { styles } from './style';
import type { ImperativeModalProps, ModalConfirmConfig, ModalInstance } from './type';

// --- Shared types ---

type ModalStackEntry = {
  id: string;
  props: ImperativeModalProps;
};

// --- Shared components (stack-independent) ---

const ModalPortalWrapper = ({
  children,
  root,
}: {
  children: ReactNode;
  root?: HTMLElement | ShadowRoot | null;
}) => {
  const appElement = useAppElement();
  const container = root ?? appElement ?? document.body;
  return createPortal(children, container);
};

const ConfirmBody = ({ config }: { config: ModalConfirmConfig }) => {
  const { close } = useModalContext();
  const [loading, setLoading] = useState(false);

  const {
    cancelText: cancelTextProp,
    content,
    footerVariant = 'filled',
    okButtonProps,
    okText: okTextProp,
    onCancel,
    onOk,
  } = config;
  const { t } = useTranslation(modalMessages);
  const cancelText = cancelTextProp === undefined ? t('modal.cancel') : cancelTextProp;
  const okText = okTextProp === undefined ? t('modal.ok') : okTextProp;

  const handleCancel = useCallback(() => {
    close();
    onCancel?.();
  }, [close, onCancel]);

  const handleOk = useCallback(async () => {
    if (onOk) {
      try {
        const result = onOk();
        if (result && typeof (result as any).then === 'function') {
          setLoading(true);
          await result;
          setLoading(false);
        }
      } catch {
        setLoading(false);
        return;
      }
    }
    close();
  }, [close, onOk]);

  return (
    <>
      {content && (
        <div style={{ padding: footerVariant === 'filled' ? '12px 16px 24px' : '12px 16px' }}>
          {content}
        </div>
      )}
      <ModalFooter variant={footerVariant}>
        <Button onClick={handleCancel}>{cancelText}</Button>
        <Button
          loading={loading}
          {...okButtonProps}
          {...withDefaultVariant(okButtonProps, 'primary')}
          onClick={handleOk}
        >
          {okText}
        </Button>
      </ModalFooter>
    </>
  );
};
ConfirmBody.displayName = 'ConfirmBody';

// --- Factory ---

export interface ModalHostProps {
  root?: HTMLElement | ShadowRoot | null;
}

export interface ModalSystem {
  confirmModal: (config: ModalConfirmConfig) => { close: () => void; destroy: () => void };
  createModal: (props: ImperativeModalProps) => ModalInstance;
  ModalHost: React.FC<ModalHostProps>;
}

let systemSeed = 0;

export function createModalSystem(): ModalSystem {
  const systemId = systemSeed++;
  const singletonName = systemId === 0 ? 'BaseModalHost' : `BaseModalHost-${systemId}`;

  // --- Stack state (isolated per system) ---
  let modalStack: ModalStackEntry[] = [];
  let modalSeed = 0;
  const listeners = new Set<() => void>();

  const notify = () => listeners.forEach((l) => l());
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };
  const EMPTY: ModalStackEntry[] = [];
  const getSnapshot = () => modalStack;
  const getServerSnapshot = () => EMPTY;

  // --- Stack operations ---

  const updateModal = (id: string, next: Partial<ImperativeModalProps>) => {
    let changed = false;
    modalStack = modalStack.map((item) => {
      if (item.id !== id) return item;
      changed = true;
      return { ...item, props: { ...item.props, ...next } };
    });
    if (changed) notify();
  };

  const closeModal = (id: string) => {
    updateModal(id, { open: false });
  };

  const destroyModal = (id: string) => {
    const next = modalStack.filter((item) => item.id !== id);
    if (next.length === modalStack.length) return;
    modalStack = next;
    notify();
  };

  // --- Stack Item (captures operations via closure) ---

  const StackItem = memo(({ entry }: { entry: ModalStackEntry }) => {
    const { id, props } = entry;
    const {
      children,
      classNames,
      content,
      footer,
      footerVariant = 'filled',
      initialFocus,
      maskClosable,
      onOpenChange,
      onOpenChangeComplete,
      open,
      styles: semanticStyles,
      title,
      width,
    } = props;

    const isOpen = open ?? true;

    const handleOpenChange = useCallback(
      (nextOpen: boolean, eventDetails?: { reason: string }) => {
        if (!nextOpen && maskClosable === false && eventDetails?.reason === 'outside-press') return;
        if (!nextOpen) closeModal(id);
        onOpenChange?.(nextOpen);
      },
      [id, maskClosable, onOpenChange],
    );

    const handleExitComplete = useCallback(() => {
      onOpenChangeComplete?.(false);
      destroyModal(id);
    }, [id, onOpenChangeComplete]);

    const close = useCallback(() => closeModal(id), [id]);
    const setCanDismissByClickOutside = useCallback(
      (value: boolean) => updateModal(id, { maskClosable: value }),
      [id],
    );

    const showTitle = title !== undefined && title !== false && title !== null;

    return (
      <ModalContext value={{ close, setCanDismissByClickOutside }}>
        <ModalRoot
          open={isOpen}
          onExitComplete={handleExitComplete}
          onOpenChange={handleOpenChange}
        >
          <ModalPortal>
            <ModalBackdrop className={classNames?.backdrop} style={semanticStyles?.backdrop} />
            <ModalPopup
              className={classNames?.popup}
              initialFocus={initialFocus}
              popupStyle={semanticStyles?.popup}
              width={width}
            >
              {showTitle && (
                <ModalHeader className={classNames?.header} style={semanticStyles?.header}>
                  <ModalTitle className={classNames?.title} style={semanticStyles?.title}>
                    {title}
                  </ModalTitle>
                  <ModalClose className={classNames?.close} style={semanticStyles?.close} />
                </ModalHeader>
              )}
              <ModalContentImpl
                className={classNames?.content}
                style={semanticStyles?.content}
                xstyle={[
                  !showTitle && styles.contentNoHeader,
                  footer != null && footerVariant === 'filled' && styles.contentWithFooter,
                ]}
              >
                {content ?? children}
              </ModalContentImpl>
              {footer}
            </ModalPopup>
          </ModalPortal>
        </ModalRoot>
      </ModalContext>
    );
  });
  StackItem.displayName = 'ModalStackItem';

  const StackRenderer = memo(({ stack }: { stack: ModalStackEntry[] }) => {
    const isClient = useIsClient();
    if (!isClient) return null;
    return stack.map((entry) => <StackItem entry={entry} key={entry.id} />);
  });
  StackRenderer.displayName = 'ModalStackRenderer';

  // --- ModalHost ---

  const Host = ({ root }: ModalHostProps) => {
    const stack = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    const isClient = useIsClient();

    useEffect(() => {
      if (!isClient) return;
      const scope = root ?? document.body;
      return registerDevSingleton(singletonName, scope);
    }, [isClient, root]);

    if (!isClient) return null;
    if (stack.length === 0) return null;

    return (
      <ModalPortalWrapper root={root}>
        <StackRenderer stack={stack} />
      </ModalPortalWrapper>
    );
  };

  // --- createModal ---

  const create = (props: ImperativeModalProps): ModalInstance => {
    const id = `base-modal-${Date.now()}-${modalSeed++}`;
    modalStack = [...modalStack, { id, props: { ...props, open: props.open ?? true } }];
    notify();

    return {
      close: () => closeModal(id),
      destroy: () => destroyModal(id),
      setCanDismissByClickOutside: (value) => updateModal(id, { maskClosable: value }),
      update: (nextProps) => updateModal(id, nextProps),
    };
  };

  // --- confirmModal ---

  const confirm = (config: ModalConfirmConfig) => {
    const instance = create({
      content: <ConfirmBody config={config} />,
      styles: { content: { padding: 0 } },
      title: config.title,
      width: config.width ?? 420,
    });

    return {
      close: instance.close,
      destroy: instance.destroy,
    };
  };

  return { ModalHost: Host, confirmModal: confirm, createModal: create };
}

// --- Default global instance (backward compatible) ---

const defaultSystem = createModalSystem();
export const ModalHost = defaultSystem.ModalHost;
export const createModal = defaultSystem.createModal;
export const confirmModal = defaultSystem.confirmModal;
