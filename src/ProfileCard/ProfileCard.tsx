'use client';

import clsx from 'clsx';
import { Building2, Globe, type LucideIcon, Mail, MapPin, Phone } from 'lucide-react';
import { Fragment, memo } from 'react';

import cardsMessages from '@/i18n/resources/en/cards';
import { useTranslation } from '@/i18n/useTranslation';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import Tag from '@/Tag';

import CoverImage from './CoverImage';
import { profileCardClasses } from './stable';
import { styles } from './style';
import type { ProfileCardProps } from './type';

const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts.at(-1)![0] : '')).toUpperCase() || '?';
};

// Adapted from CopilotKit (MIT), `renderers/domain.tsx` ProfileCard.
const ProfileCard = memo<ProfileCardProps>((rawProps) => {
  const [props, skin] = useSkin('profileCard', rawProps);
  const {
    avatar,
    bio,
    className,
    classNames,
    company,
    email,
    location,
    name,
    phone,
    ref,
    role,
    stats: statsProp,
    style,
    styles: customStyles,
    tagRender,
    tags: tagsProp,
    texts,
    website,
    ...rest
  } = props;
  const { t } = useTranslation(cardsMessages);
  const tags = (tagsProp ?? []).filter((tag) => typeof tag === 'string' && tag);
  const stats = (statsProp ?? []).filter((s) => s && s.label).slice(0, 4);
  const contacts = [
    email ? { href: `mailto:${email}`, icon: Mail, value: email } : null,
    phone ? { href: `tel:${phone.replaceAll(/[^+\d]/g, '')}`, icon: Phone, value: phone } : null,
    website
      ? {
          href: /^https?:/.test(website) ? website : `https://${website}`,
          icon: Globe,
          value: website.replace(/^https?:\/\//, ''),
        }
      : null,
  ].filter(Boolean) as { href: string; icon: LucideIcon; value: string }[];

  return (
    <div
      ref={ref}
      {...rest}
      {...styleProps(
        [styles.card, styles.root, skin.root],
        clsx(profileCardClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
    >
      <div
        {...styleProps(
          [styles.banner, skin.banner],
          clsx(profileCardClasses('banner'), classNames?.banner),
          customStyles?.banner,
        )}
      />
      <div
        {...styleProps(
          [styles.body, skin.body],
          clsx(profileCardClasses('body'), classNames?.body),
          customStyles?.body,
        )}
      >
        <div {...styleProps(styles.head)}>
          <span {...styleProps([styles.avatar, skin.avatar], profileCardClasses('avatar'))}>
            {initialsOf(name)}
            <CoverImage alt={name} src={avatar} {...styleProps(styles.avatarImg)} />
          </span>
          {location ? (
            <span {...styleProps([styles.location, skin.location], profileCardClasses('location'))}>
              <MapPin aria-hidden size={12} {...styleProps(styles.inlineIcon)} />
              <span {...styleProps(styles.truncate)}>{location}</span>
            </span>
          ) : null}
        </div>
        <div {...styleProps(styles.nameBlock)}>
          <span {...styleProps([styles.name, skin.name], profileCardClasses('name'))}>{name}</span>
          {role || company ? (
            <span {...styleProps([styles.role, skin.role], profileCardClasses('role'))}>
              {role ? <span {...styleProps(styles.truncate)}>{role}</span> : null}
              {company ? (
                <>
                  {role ? (
                    <span {...styleProps(styles.at)}>{texts?.at ?? t('profileCard.at')}</span>
                  ) : null}
                  <span {...styleProps(styles.company, profileCardClasses('company'))}>
                    <Building2 aria-hidden size={12} {...styleProps(styles.inlineIcon)} />
                    <span {...styleProps(styles.truncate)}>{company}</span>
                  </span>
                </>
              ) : null}
            </span>
          ) : null}
        </div>
        {bio ? (
          <p {...styleProps([styles.bio, skin.bio], profileCardClasses('bio'))}>{bio}</p>
        ) : null}
        {tags.length > 0 ? (
          <div {...styleProps(styles.tags, profileCardClasses('tags'))}>
            {tags.map((tag) =>
              tagRender ? (
                <Fragment key={tag}>{tagRender(tag)}</Fragment>
              ) : (
                <Tag className={profileCardClasses('tag')} key={tag}>
                  {tag}
                </Tag>
              ),
            )}
          </div>
        ) : null}
        {stats.length > 0 ? (
          <div
            {...styleProps(
              [styles.stats, skin.stats],
              clsx(profileCardClasses('stats'), classNames?.stats),
              {
                gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))`,
                ...customStyles?.stats,
              },
            )}
          >
            {stats.map((s) => (
              <div
                key={s.label}
                {...styleProps([styles.stat, skin.stat], profileCardClasses('stat'))}
              >
                <span {...styleProps([styles.statValue, skin.statValue])}>{s.value}</span>
                <span {...styleProps([styles.statLabel, skin.statLabel])}>{s.label}</span>
              </div>
            ))}
          </div>
        ) : null}
        {contacts.length > 0 ? (
          <div
            {...styleProps(
              styles.contacts,
              clsx(profileCardClasses('contacts'), classNames?.contacts),
              customStyles?.contacts,
            )}
          >
            {contacts.map((c) => (
              <a
                href={c.href}
                key={c.href}
                rel="noreferrer"
                target={c.href.startsWith('http') ? '_blank' : undefined}
                {...styleProps([styles.contact, skin.contact], profileCardClasses('contact'))}
              >
                <span {...styleProps([styles.contactIcon, skin.contactIcon])}>
                  <c.icon aria-hidden size={14} />
                </span>
                <span {...styleProps(styles.truncate)}>{c.value}</span>
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
});

ProfileCard.displayName = 'ProfileCard';

export default ProfileCard;
