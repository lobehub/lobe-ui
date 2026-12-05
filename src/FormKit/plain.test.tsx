import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import Input from '@/Input/Input';

import { Form, useForm } from './index';
import { stubMatchMedia } from './test-utils';

beforeAll(stubMatchMedia);

const Demo = ({
  enableReset,
  onSubmit,
}: {
  enableReset?: boolean;
  onSubmit: (values: { email: string }) => void;
}) => {
  const form = useForm({ initialValues: { email: '' }, onSubmit });
  return (
    <Form
      aria-label="Newsletter"
      form={form}
      variant="plain"
      items={[
        {
          children: [
            {
              children: <Input />,
              extra: 'We never share it',
              label: 'Email',
              name: 'email',
              required: true,
            },
          ],
          title: 'Contact',
        },
      ]}
    >
      <Form.SubmitFooter
        enableReset={enableReset}
        texts={{ reset: 'Cancel', submit: 'Subscribe' }}
      />
    </Form>
  );
};

describe('Form variant="plain"', () => {
  afterEach(cleanup);

  test('stacks label-over-control fields without group chrome and submits', async () => {
    const onSubmit = vi.fn();
    const { container } = render(<Demo onSubmit={onSubmit} />);
    const root = container.querySelector('form') as HTMLFormElement;
    expect(root.dataset.variant).toBe('plain');
    expect(container.querySelector('.lobe-form-form__group')).toBeNull();
    expect(screen.queryByText('Contact')).toBeNull();
    const field = container.querySelector('.lobe-form-form__field')!;
    expect(field.firstElementChild?.classList).toContain('lobe-form-form__field-label');
    expect(field.lastElementChild?.textContent).toBe('We never share it');
    expect(container.querySelector('.lobe-form-form__field-required')?.textContent).toBe('*');
    expect(container.querySelector('.lobe-form-form__submit-reset')?.textContent).toBe('Cancel');
    const input = screen.getByLabelText(/Email/) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'a@b.co' } });
    fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ email: 'a@b.co' });
  });

  test('without reset the submit button is alone in the row', () => {
    const { container } = render(<Demo enableReset={false} onSubmit={() => {}} />);
    expect(container.querySelector('.lobe-form-form__submit-reset')).toBeNull();
    expect(container.querySelector('.lobe-form-form__submit-button')?.textContent).toBe(
      'Subscribe',
    );
  });
});
