'use client';

import clsx from 'clsx';

import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import MetricCell from '../MetricStrip/MetricCell';
import { styles as metricStyles } from '../MetricStrip/style';
import { resolveDirection } from '../MetricStrip/utils';
import { useSurfaceCardStyles } from '../Surface/link';
import { styles as surfaceStyles } from '../Surface/style';
import { dashboardStatCardClasses } from './stable';
import type { StatCardProps } from './type';

/** One metric in its own card: the same item as a `split` MetricStrip. */
function StatCard(rawProps: StatCardProps) {
  const [props, skin] = useSkin('statCard', rawProps);
  const {
    action,
    chart,
    className,
    delta,
    deltaIcon,
    direction: directionProp,
    hint,
    href,
    inferDirection,
    label,
    loading,
    mark,
    onClick,
    renderLink,
    value,
    valueRender,
    valueTone,
  } = props;
  const cardStyles = useSurfaceCardStyles();
  const direction = resolveDirection(delta, directionProp, inferDirection);

  return (
    <div
      {...styleProps(
        [metricStyles.card, cardStyles, surfaceStyles.clip, skin.root],
        clsx(dashboardStatCardClasses(), className),
      )}
      {...toDataAttributes({ direction, tone: valueTone })}
    >
      <MetricCell
        classes={dashboardStatCardClasses}
        deltaIcon={deltaIcon}
        renderLink={renderLink}
        skin={skin}
        valueRender={valueRender}
        item={{
          action,
          chart,
          delta,
          direction,
          hint,
          href,
          label,
          loading,
          mark,
          onClick,
          value,
          valueTone,
        }}
      />
    </div>
  );
}

StatCard.displayName = 'StatCard';

export default StatCard;
