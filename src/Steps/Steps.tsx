'use client';

import clsx from 'clsx';
import { Check } from 'lucide-react';
import { memo, type ReactNode } from 'react';

import Icon from '@/Icon';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { stepsClasses } from './stable';
import { indicatorStatusStyles, styles, titleStatusStyles } from './style';
import type { StepItem, StepsProps, StepStatus } from './type';

const getStatus = (
  index: number,
  current: number | undefined,
  item: StepItem,
): StepStatus | undefined => {
  if (item.status) return item.status;
  if (current === undefined) return undefined;
  if (index < current) return 'finish';
  if (index === current) return 'process';
  return 'wait';
};

const Steps = memo<StepsProps>((rawProps) => {
  const [props, skin] = useSkin('steps', rawProps);
  const {
    className,
    classNames,
    current,
    indicatorRender,
    items,
    orientation = 'horizontal',
    ref,
    styles: customStyles,
    variant = 'default',
    ...rest
  } = props;
  const isDot = variant === 'dot';
  const isVertical = orientation === 'vertical';

  const renderIndicator = (item: StepItem, index: number, status: StepStatus | undefined) => {
    if (isDot) return null;
    if (item.icon != null) return item.icon;
    const custom: ReactNode = indicatorRender?.({ index, item, status });
    if (custom !== undefined) return custom;
    if (status === 'finish') return <Icon icon={Check} size={12} />;
    return index + 1;
  };

  return (
    <ol
      ref={ref}
      {...toDataAttributes({ orientation, variant })}
      {...rest}
      {...styleProps(
        [styles.root, isVertical ? styles.vertical : styles.horizontal, skin.root],
        clsx(stepsClasses(), className),
        rest.style,
      )}
    >
      {items.map((item, index) => {
        const status = getStatus(index, current, item);
        const statusKey = status ?? 'guide';
        const isLast = index === items.length - 1;
        const title =
          item.title != null ? (
            <div
              data-status={statusKey}
              {...styleProps(
                [
                  styles.title,
                  titleStatusStyles[statusKey],
                  isVertical && styles.titleVertical,
                  skin.title,
                ],
                clsx(stepsClasses('title'), classNames?.title),
                customStyles?.title,
              )}
            >
              {item.title}
            </div>
          ) : null;

        return (
          <li
            aria-current={current !== undefined && index === current ? 'step' : undefined}
            data-status={statusKey}
            key={item.key ?? index}
            {...styleProps(
              [
                isVertical
                  ? [styles.itemVertical, isLast && styles.itemVerticalLast]
                  : [styles.itemHorizontal, isLast && styles.itemHorizontalLast],
                skin.item,
              ],
              clsx(stepsClasses('item'), classNames?.item),
              customStyles?.item,
            )}
          >
            <span
              data-status={statusKey}
              {...styleProps(
                [
                  styles.indicator,
                  indicatorStatusStyles[statusKey],
                  isDot && styles.dot,
                  isDot && (statusKey === 'process' || statusKey === 'finish') && styles.dotActive,
                  skin.indicator,
                ],
                clsx(stepsClasses('indicator'), classNames?.indicator),
                customStyles?.indicator,
              )}
            >
              {renderIndicator(item, index, status)}
            </span>
            {(item.title != null || item.description != null || item.time != null) && (
              <div {...styleProps([styles.body, skin.body], stepsClasses('body'))}>
                {item.time == null ? (
                  title
                ) : (
                  <div {...styleProps([styles.head, skin.head], stepsClasses('head'))}>
                    {title ?? <span />}
                    <span
                      {...styleProps(
                        [styles.time, skin.time],
                        clsx(stepsClasses('time'), classNames?.time),
                        customStyles?.time,
                      )}
                    >
                      {item.time}
                    </span>
                  </div>
                )}
                {item.description != null && (
                  <div
                    {...styleProps(
                      [styles.description, skin.description],
                      clsx(stepsClasses('description'), classNames?.description),
                      customStyles?.description,
                    )}
                  >
                    {item.description}
                  </div>
                )}
              </div>
            )}
            {!isLast && (
              <span
                aria-hidden="true"
                data-status={statusKey}
                {...styleProps(
                  [
                    styles.connector,
                    statusKey === 'finish' && styles.connectorFinish,
                    isVertical && styles.connectorVertical,
                    isDot && styles.connectorDot,
                    skin.connector,
                  ],
                  stepsClasses('connector'),
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
});

Steps.displayName = 'Steps';

export default Steps;
