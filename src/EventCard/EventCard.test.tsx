import { fireEvent, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';

import ConfigProvider from '@/ConfigProvider';

import EventCard from './EventCard';

const props = {
  attendees: 1480,
  date: '2026-11-14',
  description: 'Three short talks.',
  host: 'Bay Area AI Builders',
  tags: ['In person', 'Free'],
  time: '6:30 PM to 9:00 PM',
  title: 'Agentic UI Meetup',
  venue: 'The Foundry',
};

describe('EventCard', () => {
  test('renders the date block, meta lines, tags and footer', () => {
    const { container } = render(<EventCard {...props} />);
    expect(screen.getByText('Nov')).toBeTruthy();
    expect(screen.getByText('14')).toBeTruthy();
    expect(screen.getByText('Sat')).toBeTruthy();
    expect(screen.getByText('6:30 PM to 9:00 PM')).toBeTruthy();
    expect(screen.getByText('Hosted by Bay Area AI Builders')).toBeTruthy();
    expect(screen.getByText('1,480 going')).toBeTruthy();
    expect(container.querySelectorAll('.lobe-event-card__tag')).toHaveLength(2);
    expect(container.querySelector('.lobe-event-card__action')).toBeNull();
  });

  test('shows the RSVP action when onAction is set', () => {
    const onAction = vi.fn();
    render(
      <ConfigProvider motion={motion}>
        <EventCard {...props} onAction={onAction} />
      </ConfigProvider>,
    );
    fireEvent.click(screen.getByText('RSVP'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  test('puts an unparsable date on the time line', () => {
    render(<EventCard date="Next Friday" title="Offsite" />);
    expect(screen.getByText('Date')).toBeTruthy();
    expect(screen.getByText('Next Friday')).toBeTruthy();
  });

  test('tagRender and actionRender draw the tags and the action', () => {
    const onAction = vi.fn();
    const { container } = render(
      <EventCard
        {...props}
        tagRender={(tag, index) => <i data-testid="tag">{`${index}:${tag}`}</i>}
        actionRender={({ label, onClick }) => (
          <a data-testid="action" onClick={onClick}>
            {label}
          </a>
        )}
        onAction={onAction}
      />,
    );
    expect(screen.getAllByTestId('tag').map((el) => el.textContent)).toEqual([
      '0:In person',
      '1:Free',
    ]);
    expect(container.querySelector('.lobe-tag')).toBeNull();
    fireEvent.click(screen.getByTestId('action'));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('action').textContent).toBe('RSVP');
  });
});
