import { render, screen } from '@testing-library/react';
import { motion } from 'motion/react';

import ConfigProvider from '@/ConfigProvider';

import Modal from '../Modal';

const okButton = (okButtonProps?: Parameters<typeof Modal>[0]['okButtonProps']) => {
  render(
    <ConfigProvider motion={motion}>
      <Modal open okButtonProps={okButtonProps} okText="Confirm" title="Delete" />
    </ConfigProvider>,
  );
  return screen.getByRole('button', { name: 'Confirm' });
};

describe('Modal OK button', () => {
  test('is primary by default', () => {
    expect(okButton().dataset.variant).toBe('primary');
  });

  test('turns red with danger, as before', () => {
    expect(okButton({ danger: true }).dataset).toMatchObject({ danger: '', variant: 'primary' });
  });

  test('takes the caller variant', () => {
    expect(okButton({ variant: 'destructive' }).dataset).toMatchObject({
      danger: '',
      variant: 'destructive',
    });
    expect(okButton({ variant: 'outline' }).dataset.variant).toBe('outline');
  });
});
