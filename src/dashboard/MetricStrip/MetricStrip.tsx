'use client';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import type { CSSProperties } from 'react';

import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { useSurfaceCardStyles } from '../Surface/link';
import { styles as surfaceStyles } from '../Surface/style';
import Surface from '../Surface/Surface';
import MetricCell from './MetricCell';
import { dashboardMetricStripClasses } from './stable';
import { styles } from './style';
import type { MetricStripProps } from './type';

/**
 * Peer metrics. `joined` shares one card divided into cells; `split` gives each item its own card,
 * identical to StatCard.
 */
const MetricStrip = (rawProps: MetricStripProps) => {
  const [props, skin] = useSkin('metricStrip', rawProps);
  const {
    className,
    columns,
    deltaIcon,
    inferDirection,
    items,
    loading,
    renderLink,
    size = 'default',
    valueRender,
    variant = 'joined',
  } = props;
  const cardStyles = useSurfaceCardStyles();
  const fixed = columns !== undefined && columns > 0;
  const columnStyle = fixed
    ? ({ '--metric-columns': Math.floor(columns) } as CSSProperties)
    : undefined;
  const dataAttributes = toDataAttributes({ size: size === 'default' ? undefined : size, variant });

  if (variant === 'split') {
    return (
      <div
        {...styleProps(
          [styles.split, fixed && styles.columnsFixed, skin.root],
          clsx(dashboardMetricStripClasses(), className),
          columnStyle,
        )}
        {...dataAttributes}
      >
        {items.map((item, index) => (
          <div
            key={index}
            {...styleProps(
              [styles.card, cardStyles, surfaceStyles.clip, skin.card],
              dashboardMetricStripClasses('card'),
            )}
          >
            <MetricCell
              classes={dashboardMetricStripClasses}
              deltaIcon={deltaIcon}
              inferDirection={inferDirection}
              item={item}
              loading={loading}
              renderLink={renderLink}
              size={size}
              skin={skin}
              valueRender={valueRender}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <Surface
      className={clsx(
        dashboardMetricStripClasses(),
        stylex.props(surfaceStyles.clip).className,
        styleProps(skin.root).className,
        className,
      )}
      {...dataAttributes}
    >
      <div {...styleProps([styles.frame, skin.frame], dashboardMetricStripClasses('frame'))}>
        <div
          {...styleProps(
            [styles.grid, fixed && styles.columnsFixed, skin.grid],
            dashboardMetricStripClasses('grid'),
            columnStyle,
          )}
        >
          {items.map((item, index) => (
            <MetricCell
              seam
              classes={dashboardMetricStripClasses}
              deltaIcon={deltaIcon}
              inferDirection={inferDirection}
              item={item}
              key={index}
              loading={loading}
              renderLink={renderLink}
              size={size}
              skin={skin}
              valueRender={valueRender}
            />
          ))}
        </div>
      </div>
    </Surface>
  );
};

MetricStrip.displayName = 'MetricStrip';

export default MetricStrip;
