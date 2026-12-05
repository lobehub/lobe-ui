import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStandardButtonStyles } from '@/a2ui/internal/standardField';
import { Form, useForm } from '@/FormKit';
import { stubMatchMedia } from '@/FormKit/test-utils';
import Input from '@/Input/Input';

beforeAll(stubMatchMedia);

const Demo = ({ onSubmit }: { onSubmit: (values: { email: string }) => void }) => {
  const form = useForm({ initialValues: { email: '' }, onSubmit });
  return (
    <A2uiScope>
      <Form aria-label="Newsletter" form={form}>
        <Form.Field required label="Email" name="email">
          <Input />
        </Form.Field>
        <Form.SubmitFooter texts={{ reset: 'Cancel', submit: 'Subscribe' }} />
      </Form>
    </A2uiScope>
  );
};

describe('Form in A2uiScope', () => {
  afterEach(cleanup);

  test('renders label-over-control fields and a pill submit row that submits', async () => {
    const onSubmit = vi.fn();
    const { container } = render(<Demo onSubmit={onSubmit} />);
    const root = container.querySelector('form') as HTMLFormElement;
    expect(root.dataset.variant).toBe('plain');
    const input = screen.getByLabelText(/Email/) as HTMLInputElement;
    expect(input.tagName).toBe('INPUT');
    expect(container.querySelector('.lobe-form-form__field-required')?.textContent).toBe('*');
    const submit = screen.getByRole('button', { name: 'Subscribe' });
    for (const name of (stylex.props(a2uiStandardButtonStyles.primary).className ?? '').split(' '))
      expect(submit.classList).toContain(name);
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
    fireEvent.change(input, { target: { value: 'a@b.co' } });
    fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ email: 'a@b.co' });
  });
});
