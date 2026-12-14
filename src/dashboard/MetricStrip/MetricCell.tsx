'use client';

import * as stylex from '@stylexjs/stylex';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { ReactNode } from 'react';

import Icon from '@/Icon';
import Skeleton from '@/Skeleton';
import type { MetricSkinSlot, SkinStyle } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { useSurfaceLink } from '../Surface/link';
import type { SurfaceRenderLink } from '../Surface/type';
import { styles } from './style';
import type { MetricDirection, MetricItem, MetricStripSize } from './type';
import { resolveDirection } from './utils';

const deltaStyles = {
  down: styles.deltaDown,
  flat: styles.deltaFlat,
  up: styles.deltaUp,
} as const;

const DELTA_ICONS = { down: ArrowDownRight, flat: Minus, up: ArrowUpRight } as const;

type MetricElement =
  | 'action'
  | 'cell'
  | 'chart'
  | 'delta'
  | 'delta-icon'
  | 'foot'
  | 'head'
  | 'hint'
  | 'label'
  | 'mark'
  | 'skeleton'
  | 'value';

export type MetricClasses = (element: MetricElement) => string;

export type MetricSkin = Partial<Record<MetricSkinSlot, SkinStyle>>;

export interface MetricDisplayOptions {
  deltaIcon?: boolean;
  inferDirection?: boolean;
  valueRender?: (value: ReactNode) => ReactNode;
}

interface MetricBodyProps extends MetricDisplayOptions {
  classes: MetricClasses;
  direction: MetricDirection;
  item: MetricItem;
  loading?: boolean;
  skin: MetricSkin;
  small: boolean;
}

const MetricBody = ({
  classes,
  deltaIcon,
  direction,
  item,
  loading,
  skin,
  small,
  valueRender,
}: MetricBodyProps) => {
  const DeltaIcon = DELTA_ICONS[direction];
  return (
    <>
      <div {...styleProps([styles.head, small && styles.headSmall, skin.head], classes('head'))}>
        <div {...stylex.props(styles.headCopy)}>
          <div
            {...styleProps(
              [styles.label, small && styles.labelSmall, skin.label],
              classes('label'),
            )}
          >
            {item.label}
          </div>
        </div>
        {item.action ? (
          <div {...styleProps([styles.headAction, skin.action], classes('action'))}>
            {item.action}
          </div>
        ) : null}
        {item.mark ? (
          <span aria-hidden {...styleProps([styles.mark, skin.mark], classes('mark'))}>
            <Icon icon={item.mark} size={14} />
          </span>
        ) : null}
      </div>
      {loading ? (
        <Skeleton
          className={classes('skeleton')}
          height={small ? 20 : 28}
          radius={6}
          width={small ? 64 : 88}
        />
      ) : (
        <div
          {...styleProps(
            [
              styles.value,
              small && styles.valueSmall,
              item.valueTone === 'danger' && styles.valueDanger,
              item.valueTone === 'success' && styles.valueSuccess,
              item.valueTone === 'warning' && styles.valueWarning,
              skin.value,
            ],
            classes('value'),
          )}
          {...toDataAttributes({ tone: item.valueTone })}
        >
          {valueRender ? valueRender(item.value) : item.value}
        </div>
      )}
      {!loading && (item.delta || item.hint) ? (
        <div {...styleProps([styles.foot, small && styles.footSmall, skin.foot], classes('foot'))}>
          {item.delta ? (
            <span
              {...styleProps(
                [
                  styles.delta,
                  deltaStyles[direction],
                  deltaIcon && styles.deltaWithIcon,
                  small && styles.lineSmall,
                  skin.delta,
                ],
                classes('delta'),
              )}
              {...toDataAttributes({ direction })}
            >
              {deltaIcon ? (
                <DeltaIcon
                  aria-hidden
                  size={14}
                  {...styleProps([styles.deltaIcon, skin.deltaIcon], classes('delta-icon'))}
                />
              ) : null}
              {item.delta}
            </span>
          ) : null}
          {item.hint ? (
            <span
              {...styleProps([styles.hint, small && styles.lineSmall, skin.hint], classes('hint'))}
            >
              {item.hint}
            </span>
          ) : null}
        </div>
      ) : null}
      {!loading && item.chart ? (
        <div {...styleProps([styles.chart, skin.chart], classes('chart'))}>{item.chart}</div>
      ) : null}
    </>
  );
};

const NO_SKIN: MetricSkin = {};

export interface MetricCellProps extends MetricDisplayOptions {
  classes: MetricClasses;
  item: MetricItem;
  loading?: boolean;
  renderLink?: SurfaceRenderLink;
  /** Draw the joined-strip divider on the trailing and bottom edges. */
  seam?: boolean;
  size?: MetricStripSize;
  skin?: MetricSkin;
}

/** One metric: label row, figure, delta and hint. Shared by MetricStrip and StatCard. */
const MetricCell = ({
  classes,
  deltaIcon,
  inferDirection,
  item,
  loading,
  renderLink,
  seam = false,
  size = 'default',
  skin = NO_SKIN,
  valueRender,
}: MetricCellProps) => {
  const link = useSurfaceLink(renderLink);
  const small = size === 'small';
  const body = (
    <MetricBody
      classes={classes}
      deltaIcon={deltaIcon}
      direction={resolveDirection(item.delta, item.direction, inferDirection)}
      item={item}
      loading={item.loading ?? loading}
      skin={skin}
      small={small}
      valueRender={valueRender}
    />
  );
  const cell = [styles.cell, small && styles.cellSmall, seam && styles.cellSeam, skin.cell];

  if (item.href) {
    return (
      <div {...stylex.props(styles.slot)}>
        {link({
          children: body,
          className: styleProps([cell, styles.link], classes('cell')).className,
          href: item.href,
        })}
      </div>
    );
  }
  if (item.onClick) {
    return (
      <button
        type="button"
        onClick={item.onClick}
        {...styleProps([cell, styles.press], classes('cell'))}
      >
        {body}
      </button>
    );
  }
  return <div {...styleProps(cell, classes('cell'))}>{body}</div>;
};

export default MetricCell;
