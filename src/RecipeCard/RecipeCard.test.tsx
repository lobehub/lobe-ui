import { fireEvent, render, screen } from '@testing-library/react';

import RecipeCard from './RecipeCard';

const props = {
  difficulty: 'Easy',
  ingredients: ['200 g farfalle', '1 clove garlic', '80 ml olive oil'],
  servings: 2,
  steps: ['Cook the pasta.', 'Blend the pesto.'],
  tags: ['Vegetarian'],
  time: '25 min',
  title: 'Pesto farfalle',
};

describe('RecipeCard', () => {
  test('renders chips, the checklist and numbered steps', () => {
    const { container } = render(<RecipeCard {...props} />);
    expect(screen.getByText('25 min')).toBeTruthy();
    expect(screen.getByText('2 servings')).toBeTruthy();
    expect(screen.getByText('Vegetarian')).toBeTruthy();
    expect(screen.getByText('0/3')).toBeTruthy();
    expect(container.querySelectorAll('.lobe-recipe-card__ingredient')).toHaveLength(3);
    const numbers = [...container.querySelectorAll('.lobe-recipe-card__step-number')];
    expect(numbers.map((n) => n.textContent)).toEqual(['1', '2']);
  });

  test('ticks ingredients off and reports the indexes', () => {
    const onCheckedChange = vi.fn();
    const { container } = render(<RecipeCard {...props} onCheckedChange={onCheckedChange} />);
    const boxes = container.querySelectorAll('[role="checkbox"]');
    fireEvent.click(boxes[2]);
    fireEvent.click(boxes[0]);
    expect(onCheckedChange).toHaveBeenLastCalledWith([0, 2]);
    expect(screen.getByText('2/3')).toBeTruthy();
    expect(container.querySelectorAll('.lobe-recipe-card__ingredient[data-checked]')).toHaveLength(
      2,
    );
  });

  test('follows a controlled checked list', () => {
    render(<RecipeCard {...props} checked={[1]} />);
    expect(screen.getByText('1/3')).toBeTruthy();
  });

  test('chipRender draws the meta chips and tags', () => {
    const { container } = render(
      <RecipeCard
        {...props}
        chipRender={({ kind, label }) => <i data-testid="chip">{`${kind}:${label}`}</i>}
      />,
    );
    expect(screen.getAllByTestId('chip').map((el) => el.textContent)).toEqual([
      'meta:25 min',
      'meta:2 servings',
      'meta:Easy',
      'tag:Vegetarian',
    ]);
    expect(container.querySelector('.lobe-tag')).toBeNull();
  });

  test('checkboxRender draws each checkbox with its props', () => {
    const onCheckedChange = vi.fn();
    render(
      <RecipeCard
        {...props}
        defaultChecked={[1]}
        checkboxRender={(box, { checked, index }) => (
          <button
            data-checked={checked || undefined}
            data-testid="box"
            type="button"
            onClick={() => box.onChange?.(!box.checked)}
          >
            {index}
          </button>
        )}
        onCheckedChange={onCheckedChange}
      />,
    );
    const boxes = screen.getAllByTestId('box');
    expect(boxes.map((box) => box.hasAttribute('data-checked'))).toEqual([false, true, false]);
    fireEvent.click(boxes[0]);
    expect(onCheckedChange).toHaveBeenLastCalledWith([0, 1]);
  });
});
