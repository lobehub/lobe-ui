import { fireEvent, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';

import { stubMatchMedia } from '@/FormKit/test-utils';
import { MotionProvider } from '@/MotionProvider';

import EditableMessageList from './EditableMessageList';

stubMatchMedia();

it('only removes a message when the list is editable', () => {
  const onChange = vi.fn();
  const messages = [{ role: 'user' as const, content: 'Keep this message' }];
  const list = (disabled: boolean) => (
    <MotionProvider motion={motion}>
      <EditableMessageList
        dataSources={messages}
        disabled={disabled}
        texts={{ delete: 'Remove message' }}
        onChange={onChange}
      />
    </MotionProvider>
  );
  const { rerender } = render(list(true));
  const remove = () => screen.getByRole('button', { name: 'Remove message' });
  fireEvent.click(remove());
  expect(onChange).not.toHaveBeenCalled();
  expect(screen.getByDisplayValue('Keep this message')).toBeTruthy();
  rerender(list(false));
  fireEvent.click(remove());
  expect(onChange).toHaveBeenCalledExactlyOnceWith([]);
  expect(screen.queryByDisplayValue('Keep this message')).toBeNull();
});
