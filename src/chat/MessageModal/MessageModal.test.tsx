import { fireEvent, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';

import { MotionProvider } from '@/MotionProvider';

import MessageModal from './MessageModal';

beforeAll(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      addEventListener: vi.fn(),
      addListener: vi.fn(),
      matches: false,
      removeEventListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  );
});

it('opens on base-ui Modal and switches to editing through the ok button', async () => {
  render(
    <MotionProvider motion={motion}>
      <MessageModal open text={{ edit: 'Edit', title: 'Message' }} value="hello" />
    </MotionProvider>,
  );

  expect(await screen.findByText('Message')).toBeTruthy();
  expect(screen.getByText('hello')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

  expect(screen.getByRole('button', { name: 'Confirm' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
});

it('starts each controlled edit with the current message and preserves typing during updates', async () => {
  const onChange = vi.fn();
  const modal = (value: string, editing: boolean) => (
    <MotionProvider motion={motion}>
      <MessageModal open editing={editing} value={value} onChange={onChange} />
    </MotionProvider>
  );
  const { rerender } = render(modal('Original', false));
  rerender(modal('Latest', true));
  const editor = await screen.findByRole<HTMLTextAreaElement>('textbox');
  expect(editor.value).toBe('Latest');
  fireEvent.change(editor, { target: { value: 'My draft' } });
  rerender(modal('Incoming', true));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
  expect(onChange).toHaveBeenCalledWith('My draft');
  rerender(modal('Incoming', false));
  rerender(modal('Next', true));
  expect((await screen.findByRole<HTMLTextAreaElement>('textbox')).value).toBe('Next');
});
