import * as stylex from '@stylexjs/stylex';
import { cleanup, render } from '@testing-library/react';

import Descriptions from '@/Descriptions';
import Progress from '@/Progress';
import Steps from '@/Steps';
import type { SkinStyle } from '@/styles/skin';
import Switch from '@/Switch';
import Table from '@/Table';
import Tag from '@/Tag';

import { A2uiScope } from '../index';
import { a2uiStyles } from '../internal/styles';

const borderBox = stylex.create({ root: { boxSizing: 'border-box' } }).root;
const borderBoxClass = stylex.props(borderBox).className!;
const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const surfacesIn = (container: HTMLElement) =>
  [a2uiStyles.card, a2uiStyles.well].flatMap((style) => {
    const names = classesOf(style);
    return [...container.querySelectorAll('*')].filter((el) =>
      names.every((name) => el.classList.contains(name)),
    );
  });

afterEach(cleanup);

describe('A2UI surfaces in A2uiScope', () => {
  test.each([
    ['Steps', <Steps items={[{ title: 'A' }]} key="steps" />],
    [
      'Descriptions',
      <Descriptions items={[{ children: 'Oct', key: 'p', label: 'Period' }]} key="desc" />,
    ],
    ['Progress circle', <Progress key="progress" percent={40} type="circle" />],
    ['Switch', <Switch key="switch" label="Cached" />],
    [
      'Table',
      <Table
        columns={[{ dataIndex: 'a', key: 'a', title: 'A' }]}
        dataSource={[{ a: 1, key: '1' }]}
        key="table"
      />,
    ],
  ])('%s keeps its padding and border inside a full-width box', (_, node) => {
    const { container } = render(<A2uiScope>{node}</A2uiScope>);
    const surfaces = surfacesIn(container);
    expect(surfaces.length).toBeGreaterThan(0);
    for (const surface of surfaces) expect(surface.classList).toContain(borderBoxClass);
  });
});

test('a Tag in A2uiScope keeps its padding and border inside its height', () => {
  const { container } = render(
    <A2uiScope>
      <Tag color="success">Stable</Tag>
    </A2uiScope>,
  );
  expect(container.querySelector('.lobe-tag')!.classList).toContain(borderBoxClass);
});
