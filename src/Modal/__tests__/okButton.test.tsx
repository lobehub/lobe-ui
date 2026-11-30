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
  test('is solid primary by default', () => {
    expect(okButton().dataset).toMatchObject({ color: 'primary', variant: 'solid' });
  });

  test('turns solid danger with the deprecated danger prop', () => {
    expect(okButton({ danger: true }).dataset).toMatchObject({ color: 'danger', variant: 'solid' });
  });

  test('takes the caller color and variant', () => {
    expect(okButton({ color: 'danger' }).dataset).toMatchObject({
      color: 'danger',
      variant: 'solid',
    });
    expect(okButton({ variant: 'outlined' }).dataset).toMatchObject({
      color: 'primary',
      variant: 'outlined',
    });
  });
});
