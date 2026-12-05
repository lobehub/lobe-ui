import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { A2uiScope } from '@/a2ui';
import Highlighter from '@/Highlighter';
import { loadEngine } from '@/Highlighter/engine';

describe('Highlighter in A2uiScope', () => {
  it('renders the playground frame: file label, copy button and lobe syntax colours', async () => {
    await loadEngine('lobe-theme');
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    const { container } = render(
      <A2uiScope>
        <Highlighter fileName="catalog.ts" language="ts">
          {'export const a = 1;'}
        </Highlighter>
      </A2uiScope>,
    );

    const root = container.querySelector<HTMLElement>('.lobe-highlighter')!;
    expect(root.dataset.variant).toBe('outlined');
    expect(screen.getByText('catalog.ts')).toBeTruthy();
    expect(container.querySelector('.lobe-highlighter__expand-toggle')).toBeNull();

    await waitFor(() =>
      expect(container.querySelector('pre')?.innerHTML).toContain('--lobe-color-info'),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('export const a = 1;'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy());
  });
});
