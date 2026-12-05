import { fireEvent, render, screen } from '@testing-library/react';

import ProfileCard from './ProfileCard';

const props = {
  company: 'Northwind',
  email: 'maya@northwind.dev',
  location: 'Seattle, WA',
  name: 'Maya Chen',
  phone: '+1 206 555 0142',
  role: 'Staff Engineer',
  stats: [
    { label: 'Projects', value: '24' },
    { label: 'Reviews', value: '1.2k' },
  ],
  tags: ['Rust', 'TypeScript'],
  website: 'https://mayachen.dev',
};

describe('ProfileCard', () => {
  test('renders identity, tags, stats and contact links', () => {
    const { container } = render(<ProfileCard {...props} />);
    expect(screen.getByText('Maya Chen')).toBeTruthy();
    expect(screen.getByText('MC')).toBeTruthy();
    expect(screen.getByText('at')).toBeTruthy();
    expect(screen.getByText('Northwind')).toBeTruthy();
    expect(screen.getByText('Rust')).toBeTruthy();
    expect(container.querySelectorAll('.lobe-profile-card__stat')).toHaveLength(2);
    const links = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual([
      'mailto:maya@northwind.dev',
      'tel:+12065550142',
      'https://mayachen.dev',
    ]);
    expect(screen.getByText('mayachen.dev')).toBeTruthy();
  });

  test('tagRender draws each tag', () => {
    const { container } = render(
      <ProfileCard {...props} tagRender={(tag) => <em className="custom-tag">{tag}</em>} />,
    );
    expect([...container.querySelectorAll('.custom-tag')].map((el) => el.textContent)).toEqual([
      'Rust',
      'TypeScript',
    ]);
    expect(container.querySelector('.lobe-tag')).toBeNull();
  });

  test('shows the initials until the avatar image fails', () => {
    const { container } = render(<ProfileCard avatar="https://example.com/a.png" name="Ada" />);
    const img = container.querySelector('img')!;
    expect(screen.getByText('A')).toBeTruthy();
    fireEvent.error(img);
    expect(container.querySelector('img')).toBeNull();
  });
});
