'use client';

import clsx from 'clsx';
import { memo, useMemo } from 'react';

import formMessages from '@/i18n/resources/en/form';
import { useTranslation } from '@/i18n/useTranslation';
import { styleProps } from '@/styles/stylex/props';

import FormSubmitFooter from '../Form/components/FormSubmitFooter';
import { FormContext } from '../Form/context';
import type { FormSubmitFooterProps } from '../Form/type';
import { useFormKitContext } from './context';
import { getInternals } from './instance';
import { formKitClasses } from './stable';
import { plainStyles } from './style';
import { useStoreSelector } from './useStoreSelector';

const SubmitFooter = memo<FormSubmitFooterProps>((props) => {
  const { form, layout, skin = {}, variant } = useFormKitContext();
  const { engine } = getInternals(form);
  const status = useStoreSelector(engine, (e) => e.getStatus());
  const { t } = useTranslation(formMessages);

  const legacyContext = useMemo(
    () => ({
      hasUnsavedChanges: status.dirty,
      layout,
      requestReset: () => form.reset(),
      submitLoading: status.submitting,
      variant: variant === 'plain' ? ('borderless' as const) : variant,
    }),
    [form, layout, status.dirty, status.submitting, variant],
  );

  if (variant === 'plain') {
    const { className, enableReset = true, onReset, style, texts } = props;
    return (
      <div
        {...styleProps(
          [plainStyles.footer, skin.footer],
          clsx(formKitClasses('submit-footer'), className),
          style,
        )}
      >
        {enableReset && (
          <button
            type="button"
            {...styleProps(
              [plainStyles.button, plainStyles.reset, skin.reset],
              formKitClasses('submit-reset'),
            )}
            onClick={() => {
              form.reset();
              onReset?.();
            }}
          >
            {texts?.reset ?? t('form.reset')}
          </button>
        )}
        <button
          disabled={status.submitting}
          type="submit"
          {...styleProps(
            [
              plainStyles.button,
              plainStyles.submit,
              skin.submit,
              !enableReset && plainStyles.block,
            ],
            formKitClasses('submit-button'),
          )}
        >
          {texts?.submit ?? t('form.submit')}
        </button>
      </div>
    );
  }

  return (
    <FormContext value={legacyContext}>
      <FormSubmitFooter {...props} />
    </FormContext>
  );
});

SubmitFooter.displayName = 'FormSubmitFooter';

export default SubmitFooter;
