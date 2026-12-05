'use client';

import './style.css';

import { Accordion as BaseUIAccordion } from '@base-ui/react/accordion';
import clsx from 'clsx';
import { ChevronDown, ChevronRight, Play } from 'lucide-react';
import { createContext, type FC, use, useMemo } from 'react';

import { type SkinRegistry, useSkin } from '@/styles/skin';
import { focusRing } from '@/styles/stylex/focusRing';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import {
  accordionHeaderMarker,
  accordionPanelMarker,
  accordionTriggerMarker,
} from './marker.stylex';
import { accordionClasses } from './stable';
import { styles } from './style';
import type {
  AccordionHeaderProps,
  AccordionIndicatorPlacement,
  AccordionItemProps,
  AccordionPanelProps,
  AccordionRootProps,
  AccordionTriggerProps,
  AccordionVariant,
} from './type';

type AccordionSkinSlots = ReturnType<NonNullable<SkinRegistry['accordion']['styles']>>;

interface AccordionContextValue {
  hideIndicator: boolean;
  indicatorPlacement: AccordionIndicatorPlacement;
  skin: AccordionSkinSlots;
  variant: AccordionVariant;
}

const triggerVariantStyles = {
  borderless: styles.triggerBorderless,
  filled: styles.triggerFilled,
  outlined: styles.triggerOutlined,
};

const indicatorPlacementStyles = {
  end: styles.indicatorEnd,
  inline: styles.indicatorInline,
  start: styles.indicatorStart,
};

const contentVariantStyles = {
  borderless: styles.contentBorderless,
  filled: styles.contentBorderless,
  outlined: styles.contentOutlined,
};

const AccordionContext = createContext<AccordionContextValue>({
  hideIndicator: false,
  indicatorPlacement: 'start',
  skin: {},
  variant: 'borderless',
});

export const useAccordionContext = () => use(AccordionContext);

export const AccordionRoot: FC<AccordionRootProps> = (rawProps) => {
  const [props, skin] = useSkin('accordion', rawProps);
  const {
    children,
    className,
    hideIndicator = false,
    indicatorPlacement = 'start',
    multiple = true,
    variant = 'borderless',
    ...rest
  } = props;
  const contextValue = useMemo(
    () => ({ hideIndicator, indicatorPlacement, skin, variant }),
    [hideIndicator, indicatorPlacement, skin, variant],
  );

  return (
    <AccordionContext value={contextValue}>
      <BaseUIAccordion.Root
        multiple={multiple}
        {...toDataAttributes({ indicatorPlacement, variant })}
        className={
          styleProps(
            [styles.root, variant === 'outlined' && styles.rootOutlined, skin.root],
            clsx(accordionClasses(), className),
          ).className
        }
        {...rest}
      >
        {children}
      </BaseUIAccordion.Root>
    </AccordionContext>
  );
};

AccordionRoot.displayName = 'AccordionRoot';

export const AccordionItem: FC<AccordionItemProps> = ({
  className,
  variant: variantProp,
  ...rest
}) => {
  const ctx = useAccordionContext();
  const variant = variantProp ?? ctx.variant;

  return (
    <BaseUIAccordion.Item
      className={
        styleProps(
          [styles.item, variant === 'outlined' && styles.itemOutlined, ctx.skin.item],
          clsx(accordionClasses('item'), className),
        ).className
      }
      {...rest}
    />
  );
};

AccordionItem.displayName = 'AccordionItem';

export const AccordionHeader: FC<AccordionHeaderProps> = ({
  className,
  indicatorPlacement: placementProp,
  variant: variantProp,
  ...rest
}) => {
  const ctx = useAccordionContext();
  const variant = variantProp ?? ctx.variant;
  const inline = (placementProp ?? ctx.indicatorPlacement) === 'inline' && variant !== 'outlined';

  return (
    <BaseUIAccordion.Header
      className={
        styleProps(
          [
            accordionHeaderMarker,
            styles.header,
            variant === 'borderless' && styles.headerBorderless,
            variant === 'filled' && styles.headerFilled,
            inline && styles.headerInline,
            ctx.skin.header,
          ],
          clsx(inline && 'lobe-accordion-header-inline', accordionClasses('header'), className),
        ).className
      }
      {...rest}
    />
  );
};

AccordionHeader.displayName = 'AccordionHeader';

export const AccordionTrigger: FC<AccordionTriggerProps> = ({
  children,
  className,
  hideIndicator: hideIndicatorProp,
  indicatorPlacement: placementProp,
  variant: variantProp,
  ...rest
}) => {
  const ctx = useAccordionContext();
  const variant = variantProp ?? ctx.variant;
  const hideIndicator = hideIndicatorProp ?? ctx.hideIndicator;
  const placement = placementProp ?? ctx.indicatorPlacement;

  const indicator = !hideIndicator && (
    <span
      {...styleProps(
        [styles.indicator, indicatorPlacementStyles[placement], ctx.skin.indicator],
        accordionClasses('indicator'),
      )}
    >
      {placement === 'start' && <ChevronRight size={16} />}
      {placement === 'inline' && <Play fill="currentColor" size={7} strokeWidth={1} />}
      {placement === 'end' && <ChevronDown size={16} />}
    </span>
  );

  return (
    <BaseUIAccordion.Trigger
      className={
        styleProps(
          [
            accordionTriggerMarker,
            focusRing.info,
            styles.trigger,
            triggerVariantStyles[variant],
            ctx.skin.trigger,
          ],
          clsx(accordionClasses('trigger'), className),
        ).className
      }
      {...rest}
    >
      {placement === 'start' && indicator}
      {children}
      {placement !== 'start' && indicator}
    </BaseUIAccordion.Trigger>
  );
};

AccordionTrigger.displayName = 'AccordionTrigger';

export const AccordionPanel: FC<AccordionPanelProps> = ({
  children,
  className,
  contentClassName,
  contentStyle,
  hideIndicator: hideIndicatorProp,
  indicatorPlacement: placementProp,
  variant: variantProp,
  ...rest
}) => {
  const ctx = useAccordionContext();
  const variant = variantProp ?? ctx.variant;
  const hideIndicator = hideIndicatorProp ?? ctx.hideIndicator;
  const placement = placementProp ?? ctx.indicatorPlacement;
  const indent = !hideIndicator && placement === 'start';
  const inline = placement === 'inline';

  return (
    <BaseUIAccordion.Panel
      className={
        styleProps(
          [accordionPanelMarker, styles.panel, ctx.skin.panel],
          clsx(accordionClasses('panel'), className),
        ).className
      }
      {...rest}
    >
      <div
        {...styleProps(
          [
            styles.content,
            contentVariantStyles[variant],
            inline && variant === 'borderless' && styles.contentInline,
            indent && variant !== 'outlined' && styles.contentIndent,
            indent && variant === 'outlined' && styles.contentIndentOutlined,
            ctx.skin.content,
          ],
          clsx(accordionClasses('content'), contentClassName),
          contentStyle,
        )}
      >
        {children}
      </div>
    </BaseUIAccordion.Panel>
  );
};

AccordionPanel.displayName = 'AccordionPanel';

export { accordionStyles } from './style';
