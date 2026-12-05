'use client';

import clsx from 'clsx';
import { Droplets, type LucideIcon, MapPin, Thermometer, Wind } from 'lucide-react';
import { memo } from 'react';

import cardsMessages from '@/i18n/resources/en/cards';
import { useTranslation } from '@/i18n/useTranslation';
import { type SkinStyle, useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';

import { weatherCardClasses } from './stable';
import { glowStyles, styles, tintStyles } from './style';
import type { WeatherCardProps, WeatherIconKey } from './type';
import { isNum, weatherIcons, weatherKey } from './weather';

const WeatherIcon = ({
  icon,
  size,
  skinStyle,
}: {
  icon: WeatherIconKey;
  size: number;
  skinStyle?: SkinStyle;
}) => {
  const Icon = weatherIcons[icon];
  return (
    <Icon
      aria-hidden
      size={size}
      strokeWidth={1.75}
      {...styleProps([tintStyles[icon], skinStyle], weatherCardClasses('icon'))}
    />
  );
};

// Adapted from CopilotKit (MIT), `renderers/domain.tsx` WeatherCard.
const WeatherCard = memo<WeatherCardProps>((rawProps) => {
  const [props, skin] = useSkin('weatherCard', rawProps);
  const {
    className,
    classNames,
    condition,
    daily: dailyProp,
    feels,
    glow,
    high,
    hourly: hourlyProp,
    humidity,
    icon,
    location,
    low,
    ref,
    style,
    styles: customStyles,
    temp,
    texts,
    unit = 'C',
    wind,
    ...rest
  } = props;
  const { t } = useTranslation(cardsMessages);
  const key = weatherKey(icon, condition);
  const hourly = (hourlyProp ?? []).filter((h) => h && isNum(h.temp));
  const daily = (dailyProp ?? []).filter((d) => d && isNum(d.min) && isNum(d.max));
  const lo = daily.length > 0 ? Math.min(...daily.map((d) => d.min)) : 0;
  const hi = daily.length > 0 ? Math.max(...daily.map((d) => d.max)) : 1;
  const span = Math.max(hi - lo, 1);
  const details = [
    isNum(feels)
      ? {
          icon: Thermometer,
          label: texts?.feelsLike ?? t('weatherCard.feelsLike'),
          value: `${Math.round(feels)}°`,
        }
      : null,
    isNum(humidity)
      ? {
          icon: Droplets,
          label: texts?.humidity ?? t('weatherCard.humidity'),
          value: `${Math.round(humidity)}%`,
        }
      : null,
    isNum(wind)
      ? {
          icon: Wind,
          label: texts?.wind ?? t('weatherCard.wind'),
          value: `${Math.round(wind)} ${unit === 'F' ? 'mph' : 'km/h'}`,
        }
      : null,
  ].filter(Boolean) as { icon: LucideIcon; label: string; value: string }[];
  const highText = isNum(high)
    ? `${texts?.high ?? t('weatherCard.high')} ${Math.round(high)}°`
    : '';
  const lowText = isNum(low) ? `${texts?.low ?? t('weatherCard.low')} ${Math.round(low)}°` : '';

  return (
    <div
      ref={ref}
      {...rest}
      {...styleProps(
        [styles.card, styles.root, skin.root],
        clsx(weatherCardClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
      data-condition={key}
    >
      {glow ? (
        <div
          aria-hidden
          {...styleProps([styles.glow, glowStyles[key], skin.glow], weatherCardClasses('glow'))}
        />
      ) : null}
      <div
        {...styleProps(
          styles.hero,
          clsx(weatherCardClasses('hero'), classNames?.hero),
          customStyles?.hero,
        )}
      >
        <div {...styleProps(styles.heroText)}>
          {location ? (
            <span {...styleProps([styles.location, skin.location], weatherCardClasses('location'))}>
              <MapPin
                aria-hidden
                size={14}
                {...styleProps([styles.locationIcon, skin.locationIcon])}
              />
              <span {...styleProps(styles.truncate)}>{location}</span>
            </span>
          ) : null}
          <div {...styleProps(styles.tempRow)}>
            <span {...styleProps([styles.temp, skin.temp], weatherCardClasses('temp'))}>
              {isNum(temp) ? Math.round(temp) : '--'}
            </span>
            <span {...styleProps([styles.unit, skin.unit], weatherCardClasses('unit'))}>
              °{unit}
            </span>
          </div>
          {condition ? (
            <span
              {...styleProps(
                [styles.conditionText, skin.condition],
                weatherCardClasses('condition'),
              )}
            >
              {condition}
            </span>
          ) : null}
          {highText || lowText ? (
            <span {...styleProps([styles.range, skin.range], weatherCardClasses('range'))}>
              {[highText, lowText].filter(Boolean).join(' · ')}
            </span>
          ) : null}
        </div>
        <WeatherIcon icon={key} size={72} skinStyle={skin.heroIcon} />
      </div>

      {details.length > 0 ? (
        <div
          {...styleProps(
            styles.details,
            clsx(weatherCardClasses('details'), classNames?.details),
            customStyles?.details,
          )}
        >
          {details.map((d) => (
            <div
              key={d.label}
              {...styleProps([styles.detail, skin.detail], weatherCardClasses('detail'))}
            >
              <d.icon aria-hidden size={14} {...styleProps([styles.detailIcon, skin.detailIcon])} />
              <span {...styleProps(styles.detailText)}>
                <span {...styleProps([styles.detailLabel, skin.detailLabel])}>{d.label}</span>
                <span {...styleProps([styles.detailValue, skin.detailValue])}>{d.value}</span>
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {hourly.length > 0 ? (
        <div
          {...styleProps(
            [styles.hourly, skin.hourly],
            clsx(weatherCardClasses('hourly'), classNames?.hourly),
            customStyles?.hourly,
          )}
        >
          <div {...styleProps(styles.hours)}>
            {hourly.map((h, i) => (
              <div
                data-current={i === 0 || undefined}
                key={`${h.label}-${i}`}
                {...styleProps(
                  [styles.hour, i === 0 && styles.hourCurrent, skin.hour],
                  weatherCardClasses('hour'),
                )}
              >
                <span
                  {...styleProps([
                    styles.hourLabel,
                    i === 0 && styles.hourLabelCurrent,
                    skin.hourLabel,
                  ])}
                >
                  {h.label}
                </span>
                <WeatherIcon icon={weatherKey(h.icon)} size={18} />
                <span {...styleProps([styles.hourTemp, skin.hourTemp])}>{Math.round(h.temp)}°</span>
                <span
                  {...styleProps([
                    styles.hourPrecip,
                    !(isNum(h.precip) && h.precip > 0) && styles.hourPrecipHidden,
                  ])}
                >
                  {Math.round(h.precip ?? 0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {daily.length > 0 ? (
        <div
          {...styleProps(
            [styles.daily, skin.daily],
            clsx(weatherCardClasses('daily'), classNames?.daily),
            customStyles?.daily,
          )}
        >
          {daily.map((d, i) => {
            const left = ((d.min - lo) / span) * 100;
            const width = Math.max(((d.max - d.min) / span) * 100, 4);
            return (
              <div key={`${d.label}-${i}`} {...styleProps(styles.day, weatherCardClasses('day'))}>
                <span {...styleProps([styles.dayLabel, skin.dayLabel])}>{d.label}</span>
                <WeatherIcon icon={weatherKey(d.icon)} size={16} />
                <span {...styleProps(styles.dayPrecip)}>
                  {isNum(d.precip) && d.precip > 0 ? `${Math.round(d.precip)}%` : ''}
                </span>
                <span {...styleProps([styles.dayMin, skin.dayMin])}>{Math.round(d.min)}°</span>
                <span {...styleProps([styles.bar, skin.bar], weatherCardClasses('bar'))}>
                  <span
                    {...styleProps(styles.barFill, undefined, {
                      insetInlineStart: `${left}%`,
                      width: `${width}%`,
                    })}
                  />
                </span>
                <span {...styleProps(styles.dayMax)}>{Math.round(d.max)}°</span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
});

WeatherCard.displayName = 'WeatherCard';

export default WeatherCard;
