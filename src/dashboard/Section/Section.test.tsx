import { render, screen } from '@testing-library/react';

import Section from './Section';

describe('Section', () => {
  test('renders a section with the eyebrow after the title in one row', () => {
    const { container } = render(
      <Section desc="Activity" eyebrow="Overview" title="This week">
        child
      </Section>,
    );
    expect(container.firstElementChild!.tagName).toBe('SECTION');
    const title = screen.getByText('This week');
    expect(title.tagName).toBe('H2');
    expect(title.parentElement!.className).toContain('lobe-dashboard-section__title-row');
    expect(title.nextElementSibling?.className).toContain('lobe-dashboard-section__eyebrow');
    expect(title.nextElementSibling?.textContent).toBe('Overview');
    expect(screen.getByText('Activity').className).toContain('lobe-dashboard-section__desc');
    expect(screen.getByText('child')).toBeTruthy();
  });

  test('a description without a title still gets the header', () => {
    const { container } = render(<Section desc="Only a description">child</Section>);
    expect(container.querySelector('.lobe-dashboard-section__header')).not.toBeNull();
    expect(container.querySelector('.lobe-dashboard-section__title-row')).toBeNull();
    expect(screen.getByText('Only a description')).toBeTruthy();
  });

  test('without heading content only the children render', () => {
    const { container } = render(<Section>child</Section>);
    expect(container.querySelector('.lobe-dashboard-section__header')).toBeNull();
    expect(container.firstElementChild!.textContent).toBe('child');
  });
});
