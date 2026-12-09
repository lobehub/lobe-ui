import { fireEvent, render as baseRender, screen } from '@testing-library/react';
import { motion } from 'motion/react';
import type { ReactElement } from 'react';

import ConfigProvider from '@/ConfigProvider';

import AgentSkillCard from './AgentSkillCard';

const render = (ui: ReactElement) =>
  baseRender(<ConfigProvider motion={motion}>{ui}</ConfigProvider>);

const agent = { code: 'Read https://example.com/skills.md', description: 'Send this prompt' };
const human = { code: 'npx skills add example/kit', description: 'Install the skills' };

it('shows the agent prompt with the default agent logos, then the human command', () => {
  const { container } = render(<AgentSkillCard agent={agent} human={human} />);

  expect(container.querySelector('.lobe-snippet-highlight')?.textContent).toBe(agent.code);
  expect(screen.getAllByTitle('Claude Code').length).toBeGreaterThan(0);
  expect(screen.getByRole('button', { name: /Use with AI Agent/ })).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: /Install Manually/ }));

  expect(container.querySelector('.lobe-snippet-highlight')?.textContent).toBe(`$ ${human.code}`);
  expect(screen.getByText('Install the skills')).toBeTruthy();
  expect(screen.queryAllByTitle('Claude Code')).toHaveLength(0);
});

it('renders only the prompt without tabs when no human panel is given', () => {
  const { container } = render(<AgentSkillCard agent={agent} agents={[]} />);

  expect(screen.queryByRole('button', { name: /Install Manually/ })).toBeNull();
  expect(screen.queryAllByTitle('Claude Code')).toHaveLength(0);
  expect(container.querySelector('.lobe-snippet-highlight')?.textContent).toBe(agent.code);
});

it('accepts avatar components and ready-made nodes', () => {
  const Avatar = ({ size }: { size: number }) => <i data-size={size}>A</i>;
  render(
    <AgentSkillCard
      agent={agent}
      agents={[
        { avatar: Avatar, title: 'Component' },
        { avatar: <b>N</b>, title: 'Node' },
      ]}
    />,
  );

  expect(screen.getByTitle('Component').querySelector('i')?.getAttribute('data-size')).toBe('28');
  expect(screen.getByTitle('Node').textContent).toBe('N');
});
