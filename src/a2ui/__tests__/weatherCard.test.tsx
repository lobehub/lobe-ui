import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles } from '@/a2ui/internal/styles';
import type { SkinStyle } from '@/styles/skin';
import WeatherCard from '@/WeatherCard';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

afterEach(cleanup);

const props = {
  condition: 'Partly cloudy',
  daily: [{ icon: 'cloud-sun', label: 'Today', max: 21, min: 12 }],
  feels: 17,
  hourly: [
    { icon: 'cloud-sun', label: 'Now', temp: 18 },
    { icon: 'drizzle', label: '7 PM', precip: 40, temp: 15 },
  ],
  location: 'San Francisco, CA',
  temp: 18,
};

describe('WeatherCard in A2uiScope', () => {
  test('the card glows and takes hairline wells', () => {
    const { container } = render(
      <A2uiScope>
        <WeatherCard {...props} />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-weather-card'), a2uiStyles.card);
    expect(container.querySelector('.lobe-weather-card__glow')).not.toBeNull();
    expectStyled(container.querySelector('.lobe-weather-card__detail'), a2uiStyles.well);
    expect(screen.getByText('San Francisco, CA')).toBeTruthy();
  });

  test('glow={false} still turns the glow off', () => {
    const { container } = render(
      <A2uiScope>
        <WeatherCard {...props} glow={false} />
      </A2uiScope>,
    );
    expect(container.querySelector('.lobe-weather-card__glow')).toBeNull();
  });
});
