import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Combobox from '@/Combobox';

const options = [
  { label: 'London', value: 'Europe/London' },
  { keywords: 'india', label: 'Kolkata', value: 'Asia/Kolkata' },
];

afterEach(cleanup);

describe('Combobox in A2uiScope', () => {
  test('keeps the behaviour: a check on the picked option and the empty text', async () => {
    const { container } = render(
      <A2uiScope>
        <Combobox
          defaultValue="Europe/London"
          label="Timezone"
          options={options}
          texts={{ empty: 'Nothing here' }}
        />
      </A2uiScope>,
    );
    const plain = render(<Combobox label="Timezone" options={options} />).container;
    expect((container.firstElementChild as HTMLElement).className).not.toBe(
      (plain.firstElementChild as HTMLElement).className,
    );
    plain.remove();
    await act(async () => {
      fireEvent.click(screen.getByRole('combobox'));
    });
    expect(document.querySelector('.lobe-combobox__item[data-checked]')?.textContent).toBe(
      'London',
    );
    fireEvent.change(await screen.findByPlaceholderText('Search'), { target: { value: 'zzz' } });
    expect(screen.getByText('Nothing here')).toBeTruthy();
  });
});
