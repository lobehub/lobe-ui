import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { domainStyles } from '@/a2ui/internal/domain';
import { a2uiStyles, a2uiToneSoft } from '@/a2ui/internal/styles';
import RecipeCard from '@/RecipeCard';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

afterEach(cleanup);

const props = {
  ingredients: ['200 g farfalle', '1 clove garlic'],
  steps: ['Cook the pasta.'],
  tags: ['Vegetarian'],
  time: '25 min',
  title: 'Pesto farfalle',
};

describe('RecipeCard in A2uiScope', () => {
  test('takes the playground card: hairline chips, tinted tag and step numbers', () => {
    const { container } = render(
      <A2uiScope>
        <RecipeCard {...props} />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-recipe-card'), a2uiStyles.card);
    expectStyled(container.querySelector('.lobe-recipe-card__chip'), domainStyles.chip);
    expectStyled(container.querySelector('.lobe-recipe-card__tag'), a2uiToneSoft.accent);
    expectStyled(container.querySelector('.lobe-recipe-card__step-number'), a2uiToneSoft.accent);
    expect(container.querySelector('.lobe-tag')).toBeNull();
  });

  test('keeps the plain square checkbox, with the input hairline until ticked', () => {
    const onCheckedChange = vi.fn();
    const { container } = render(
      <A2uiScope>
        <RecipeCard {...props} onCheckedChange={onCheckedChange} />
      </A2uiScope>,
    );
    const boxes = container.querySelectorAll<HTMLElement>('[role="checkbox"]');
    expect(boxes[0].dataset.shape).toBe('square');
    expect(boxes[0].style.borderColor).toBe('var(--lobe-color-border)');
    expect(boxes[0].style.marginTop).toBe('1px');
    fireEvent.click(boxes[1]);
    expect(onCheckedChange).toHaveBeenLastCalledWith([1]);
    expect(screen.getByText('1/2')).toBeTruthy();
  });
});
