import { act, cleanup, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';
import type { ReactElement } from 'react';

import ConfigProvider from '@/ConfigProvider';
import { en, zhCn } from '@/i18n/resources';

import { confirmModal, ModalHost } from '../imperative';
import Modal from '../Modal';

const renderIn = (locale: string, node: ReactElement) =>
  render(
    <ConfigProvider locale={locale} motion={motion} resources={locale === 'zh-CN' ? zhCn : en}>
      {node}
    </ConfigProvider>,
  );

afterEach(cleanup);

describe('modal default button text follows the locale', () => {
  it('Modal: zh-CN gives 取消/确定, en-US gives Cancel/OK', () => {
    renderIn('zh-CN', <Modal open title="T" onCancel={() => {}} onOk={() => {}} />);
    expect(screen.getByRole('button', { name: '取消' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '确定' })).toBeTruthy();
    cleanup();
    renderIn('en-US', <Modal open title="T" onCancel={() => {}} onOk={() => {}} />);
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'OK' })).toBeTruthy();
  });

  it('confirmModal: zh-CN cancel is 取消, explicit cancelText wins', async () => {
    renderIn('zh-CN', <ModalHost />);
    act(() => {
      confirmModal({ content: 'c', title: 't' });
    });
    expect(await screen.findByRole('button', { name: '取消' })).toBeTruthy();
    act(() => {
      confirmModal({ cancelText: 'Nope', content: 'c', title: 't2' });
    });
    expect(await screen.findByRole('button', { name: 'Nope' })).toBeTruthy();
  });

  it('an explicit null label is kept, not replaced by the localized default', () => {
    renderIn(
      'zh-CN',
      <Modal open cancelText={null} okText={null} title="T" onCancel={() => {}} onOk={() => {}} />,
    );
    expect(screen.queryByRole('button', { name: '取消' })).toBeNull();
    expect(screen.queryByRole('button', { name: '确定' })).toBeNull();
  });
});
