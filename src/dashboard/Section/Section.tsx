'use client';

import clsx from 'clsx';
import { ChevronRight } from 'lucide-react';

import { Flexbox } from '@/Flex';
import Icon from '@/Icon';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { useSurfaceLink } from '../Surface/link';
import Surface from '../Surface/Surface';
import { dashboardSectionClasses } from './stable';
import { styles } from './style';
import type { SectionProps } from './type';

/** A titled page section with description, extra and a "more" link, flat or as a card. */
const Section = (rawProps: SectionProps) => {
  const [props, skin] = useSkin('section', rawProps);
  const {
    className,
    variant = 'default',
    fontSize,
    title,
    more,
    moreLink,
    icon,
    children,
    desc,
    eyebrow,
    extra,
    gap,
    padded,
    renderLink,
    ...rest
  } = props;
  const link = useSurfaceLink(renderLink);
  const moreNode = moreLink
    ? link({
        children: (
          <>
            <span>{more}</span>
            <Icon icon={ChevronRight} />
          </>
        ),
        className: styleProps(styles.more, dashboardSectionClasses('more')).className,
        href: moreLink,
        rel: moreLink.startsWith('http') ? 'noreferrer' : undefined,
        target: moreLink.startsWith('http') ? '_blank' : undefined,
      })
    : null;
  const actions =
    extra || moreNode ? (
      <Flexbox horizontal align="center" className={dashboardSectionClasses('actions')} gap={8}>
        {extra}
        {moreNode}
      </Flexbox>
    ) : undefined;

  if (variant === 'card') {
    return (
      <Surface
        className={dashboardSectionClasses()}
        description={desc}
        extra={actions}
        padded={padded ?? true}
        {...toDataAttributes({ variant })}
        title={
          title ? (
            <span
              {...styleProps(
                styles.title,
                dashboardSectionClasses('title'),
                fontSize ? { fontSize } : undefined,
              )}
            >
              {icon}
              {title}
            </span>
          ) : undefined
        }
      >
        <Flexbox
          className={clsx(dashboardSectionClasses('body'), className)}
          gap={gap ?? 12}
          {...rest}
        >
          {children}
        </Flexbox>
      </Surface>
    );
  }

  const hasHeader = Boolean(title || eyebrow || desc || actions);
  const rootClassName = clsx(dashboardSectionClasses(), styleProps(skin.root).className, className);

  if (!hasHeader) {
    return (
      <Flexbox
        as="section"
        className={rootClassName}
        gap={gap}
        {...toDataAttributes({ variant })}
        {...rest}
      >
        {children}
      </Flexbox>
    );
  }

  return (
    <Flexbox
      as="section"
      className={rootClassName}
      gap={gap ?? 16}
      width="100%"
      {...toDataAttributes({ variant })}
      {...rest}
    >
      <div {...styleProps([styles.header, skin.header], dashboardSectionClasses('header'))}>
        <div {...styleProps([styles.heading, skin.heading], dashboardSectionClasses('heading'))}>
          {icon}
          {title || eyebrow ? (
            <div
              {...styleProps(
                [styles.titleRow, skin.titleRow],
                dashboardSectionClasses('title-row'),
              )}
            >
              {title ? (
                <h2
                  {...styleProps(
                    [styles.title, skin.title],
                    dashboardSectionClasses('title'),
                    fontSize ? { fontSize } : undefined,
                  )}
                >
                  {title}
                </h2>
              ) : null}
              {eyebrow ? (
                <span
                  {...styleProps(
                    [styles.eyebrow, skin.eyebrow],
                    dashboardSectionClasses('eyebrow'),
                  )}
                >
                  {eyebrow}
                </span>
              ) : null}
            </div>
          ) : null}
          {desc ? (
            <div {...styleProps([styles.desc, skin.desc], dashboardSectionClasses('desc'))}>
              {desc}
            </div>
          ) : null}
        </div>
        {actions ?? null}
      </div>
      {children}
    </Flexbox>
  );
};

Section.displayName = 'Section';

export default Section;
