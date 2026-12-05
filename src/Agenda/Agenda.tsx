'use client';

import clsx from 'clsx';
import { MapPin } from 'lucide-react';
import { memo, useMemo } from 'react';

import agendaMessages from '@/i18n/resources/en/agenda';
import { useTranslation } from '@/i18n/useTranslation';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';

import { agendaClasses } from './stable';
import { styles, toneFillStyles } from './style';
import { toAgendaTone } from './tone';
import type { AgendaProps } from './type';

const parseDate = (value: string) => {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

// Adapted from CopilotKit (MIT), `renderers/data.tsx` Agenda.
const Agenda = memo<AgendaProps>((rawProps) => {
  const [props, skin] = useSkin('agenda', rawProps);
  const {
    className,
    classNames,
    days,
    locale: localeProp,
    ref,
    style,
    styles: customStyles,
    texts,
    title,
  } = props;
  const { locale: contextLocale, t } = useTranslation(agendaMessages);
  const locale = localeProp ?? contextLocale ?? 'en-US';
  const format = useMemo(
    () => ({
      month: new Intl.DateTimeFormat(locale, { month: 'short' }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
    }),
    [locale],
  );
  const allDay = texts?.allDay ?? t('agenda.allDay');
  const empty = texts?.empty ?? t('agenda.empty');

  return (
    <div
      ref={ref}
      {...styleProps([styles.root, skin.root], clsx(agendaClasses(), className, classNames?.root), {
        ...style,
        ...customStyles?.root,
      })}
    >
      {title ? (
        <div {...styleProps([styles.header, skin.header], agendaClasses('header'))}>
          <h3
            {...styleProps(
              [styles.title, skin.title],
              clsx(agendaClasses('title'), classNames?.title),
              customStyles?.title,
            )}
          >
            {title}
          </h3>
        </div>
      ) : null}
      <div {...styleProps(styles.days, agendaClasses('days'))}>
        {days.map((day, dayIndex) => {
          const date = parseDate(day.date);
          const events = day.events ?? [];
          return (
            <div
              key={`${day.date}-${dayIndex}`}
              {...styleProps(
                [styles.day, skin.day],
                clsx(agendaClasses('day'), classNames?.day),
                customStyles?.day,
              )}
            >
              <div {...styleProps(styles.date, agendaClasses('date'))}>
                <span {...styleProps([styles.weekday, skin.weekday], agendaClasses('weekday'))}>
                  {day.label ?? (date ? format.weekday.format(date) : null)}
                </span>
                <span
                  {...styleProps([styles.dayNumber, skin.dayNumber], agendaClasses('day-number'))}
                >
                  {date ? date.getDate() : day.date}
                </span>
                {date ? (
                  <span {...styleProps([styles.month, skin.month], agendaClasses('month'))}>
                    {format.month.format(date)}
                  </span>
                ) : null}
              </div>
              <div {...styleProps(styles.events, agendaClasses('events'))}>
                {events.length === 0 ? (
                  <span {...styleProps([styles.empty, skin.empty], agendaClasses('empty'))}>
                    {empty}
                  </span>
                ) : null}
                {events.map((event, eventIndex) => {
                  const tone = toAgendaTone(event.tone);
                  return (
                    <div
                      data-tone={tone}
                      key={eventIndex}
                      {...styleProps(
                        [styles.event, skin.event],
                        clsx(agendaClasses('event'), classNames?.event),
                        customStyles?.event,
                      )}
                    >
                      <span
                        aria-hidden
                        {...styleProps(
                          [styles.eventBar, toneFillStyles[tone]],
                          agendaClasses('bar'),
                        )}
                      />
                      <span {...styleProps([styles.time, skin.time], agendaClasses('time'))}>
                        {event.time ?? allDay}
                      </span>
                      <div {...styleProps(styles.body, agendaClasses('body'))}>
                        <span
                          {...styleProps(
                            [styles.eventTitle, skin.eventTitle],
                            agendaClasses('event-title'),
                          )}
                        >
                          {event.title}
                        </span>
                        {event.speaker ? (
                          <span
                            {...styleProps(
                              [styles.speaker, skin.speaker],
                              agendaClasses('speaker'),
                            )}
                          >
                            {event.speaker}
                          </span>
                        ) : null}
                        {event.description ? (
                          <span
                            {...styleProps(
                              [styles.description, skin.description],
                              agendaClasses('description'),
                            )}
                          >
                            {event.description}
                          </span>
                        ) : null}
                        {event.location ? (
                          <span
                            {...styleProps(
                              [styles.location, skin.location],
                              agendaClasses('location'),
                            )}
                          >
                            <MapPin aria-hidden size={12} style={{ flexShrink: 0 }} />
                            <span {...styleProps(styles.truncate)}>{event.location}</span>
                          </span>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});

Agenda.displayName = 'Agenda';

export default Agenda;
