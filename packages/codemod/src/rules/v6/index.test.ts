import { collectReport } from '../../report';
import { v6Rules } from '.';

const report = (code: string, filename = 'a.tsx') =>
  collectReport(code, filename, v6Rules).map(({ line, rule }) => `${rule}:${line}`);

describe('v6Rules', () => {
  it('R1 flags ThemeProvider from @lobehub/ui and antd-style', () => {
    expect(
      report(
        [
          `import { ThemeProvider, Button } from '@lobehub/ui';`,
          `import { ThemeProvider as TP } from 'antd-style';`,
        ].join('\n'),
      ),
    ).toEqual(['R1:1', 'R5:1', 'R1:2']);
  });

  it('R2 flags StyleProvider', () => {
    expect(
      report(
        [
          `import { StyleProvider } from 'antd-style';`,
          `import { StyleProvider as S } from '@ant-design/cssinjs';`,
        ].join('\n'),
      ),
    ).toEqual(['R2:1', 'R2:2']);
  });

  it('R3 flags static-css imports and removed token helpers', () => {
    expect(
      report(
        [
          `import { lobeStaticCss } from '@lobehub/ui/static-css/vite';`,
          `import { lobeCustomToken, lobeStaticStylish } from '@lobehub/ui';`,
        ].join('\n'),
      ),
    ).toEqual(['R3:1', 'R3:2']);
  });

  it('R4 flags removed exports with their replacement', () => {
    const items = collectReport(
      `import { Dropdown, Footer, Flexbox } from '@lobehub/ui';`,
      'a.tsx',
      v6Rules,
    );
    expect(items.map((i) => [i.rule, i.message])).toEqual([
      ['R4', '`Dropdown` was removed from @lobehub/ui. Use DropdownMenu.'],
      ['R4', '`Footer` was removed from @lobehub/ui and has no successor.'],
    ]);
  });

  it('R4 flags value imports of names that became type-only, not type imports', () => {
    expect(
      report(
        [
          `import { ListItem } from '@lobehub/ui';`,
          `import type { ListItem as L } from '@lobehub/ui';`,
          `import { type ListItem as M } from '@lobehub/ui';`,
        ].join('\n'),
      ),
    ).toEqual(['R4:1']);
  });

  it('R5 marks components whose implementation changed as info', () => {
    const [item] = collectReport(`import { Modal } from '@lobehub/ui';`, 'a.tsx', v6Rules);
    expect([item.rule, item.level]).toEqual(['R5', 'info']);
  });

  it('R5 skips names the original file already imported from the base-ui subpath', () => {
    const items = collectReport(`import { Modal, Select } from '@lobehub/ui';`, 'a.tsx', v6Rules, {
      baseUiNames: new Set(['Modal']),
    });
    expect(items.map((i) => i.message.split('`')[1])).toEqual(['Select']);
  });

  it('R6 flags antd family imports with per-name hints', () => {
    const items = collectReport(
      [
        `import { Card, message, Watermark } from 'antd';`,
        `import Icon from '@ant-design/icons';`,
        `import RcTable from 'rc-table';`,
        `import { createStyles } from 'antd-style';`,
      ].join('\n'),
      'a.tsx',
      v6Rules,
    );
    expect(items.map((i) => `${i.rule}:${i.line} ${i.message}`)).toEqual([
      'R6:1 antd `Card` → Block (or Surface from @lobehub/ui/dashboard).',
      'R6:1 antd `message` → toast.',
      'R6:1 antd `Watermark` has no @lobehub/ui equivalent; rebuild it or drop it.',
      'R6:2 `@ant-design/icons` is not part of the @lobehub/ui stack; use lucide-react icons with Icon.',
      'R6:3 `rc-table` is an antd internal; replace it with the matching @lobehub/ui component.',
      'R6:4 antd-style `createStyles` has no @lobehub/ui equivalent; rewrite with createStaticStyles + cssVar.',
    ]);
  });

  it('R6 flags @rc-component/picker: DatePicker no longer depends on it', () => {
    const items = collectReport(
      [
        `import dateFnsConfig from '@rc-component/picker/generate/dateFns';`,
        `import type { PickerRef } from '@rc-component/picker';`,
        `import Trigger from '@rc-component/trigger';`,
      ].join('\n'),
      'a.tsx',
      v6Rules,
    );
    expect(items.map((i) => `${i.rule}:${i.line}`)).toEqual(['R6:1', 'R6:2', 'R6:3']);
    expect(items[0].message).toContain('generatePicker');
    expect(items[1].message).toContain('`PickerRef`');
    expect(items[2].message).toContain('antd internal');
  });

  it('R6 gives specific hints for antd reset, locales and cssinjs', () => {
    const items = collectReport(
      [
        `import 'antd/dist/reset.css';`,
        `import enUS from 'antd/locale/en_US';`,
        `import { createCache, extractStyle } from '@ant-design/cssinjs';`,
      ].join('\n'),
      'a.tsx',
      v6Rules,
    );
    expect(items.map((i) => i.message)).toEqual([
      '`antd/dist/reset.css` → import `@lobehub/ui/global.css` instead; it includes the antd reset.',
      '`antd/locale/en_US` is not needed; component strings come from ConfigProvider `resources` / `locale`.',
      '`@ant-design/cssinjs` only extracted antd styles for SSR; remove it, theme.css and style.css are static.',
    ]);
  });

  it('R6 covers every other way antd-style and antd are referenced', () => {
    expect(
      report(
        [
          `import 'antd-style';`,
          `import type { T } from 'antd-style/lib/types/theme';`,
          `declare module 'antd-style' {}`,
          `const s = require('antd-style');`,
          `export { cx, createStyles } from 'antd-style';`,
          `export * from 'antd-style';`,
          `const a = import('antd');`,
        ].join('\n'),
        'a.ts',
      ),
    ).toEqual(['R6:1', 'R6:2', 'R6:3', 'R6:4', 'R6:5', 'R6:6', 'R6:7']);
  });

  it('R1 and R4 also apply to re-exports from @lobehub/ui', () => {
    expect(report(`export { ThemeProvider, Footer, Flexbox } from '@lobehub/ui';`)).toEqual([
      'R1:1',
      'R4:1',
    ]);
  });

  it('R6 explains why a Theme type was left in antd-style', () => {
    const [item] = collectReport(`import type { Theme } from 'antd-style';`, 'a.ts', v6Rules);
    expect(item.message).toBe(
      'antd-style `Theme` → `LobeTheme` from @lobehub/ui. Not rewritten because the name is shadowed, re-exported or already taken in this file.',
    );
  });

  it('R8 flags themeMode / setThemeMode and stylish destructuring', () => {
    expect(
      report(
        [
          `import { useTheme, useThemeMode } from '@lobehub/ui';`,
          `const { themeMode, isDarkMode } = useThemeMode();`,
          `const { setThemeMode } = useThemeMode();`,
          `const { stylish, colorText } = useTheme();`,
        ].join('\n'),
      ),
    ).toEqual(['R8:2', 'R8:3', 'R8:4']);
  });

  it('R9 flags .ant- selectors and --ant- variables in strings and templates', () => {
    expect(
      report(
        [
          'const a = document.querySelector(".ant-app");',
          'const b = css`color: var(--ant-color-text);`;',
          "const c = 'grant-access';",
        ].join('\n'),
        'a.ts',
      ),
    ).toEqual(['R9:1', 'R9:2']);
  });

  it('flags removed subpaths mentioned in plain strings', () => {
    expect(
      report(
        [
          `export default { optimizeDeps: { include: ['@lobehub/ui', '@lobehub/ui/base-ui'] } };`,
          `const map = { '@lobehub/ui/static-css/vite': plugin };`,
        ].join('\n'),
        'vite.config.ts',
      ),
    ).toEqual(['R4:1', 'R3:2']);
  });

  it('flags a base-ui mock left next to an existing mock of the target', () => {
    expect(
      report(
        [`vi.mock('@lobehub/ui', () => ({}));`, `vi.mock('@lobehub/ui/base-ui', () => ({}));`].join(
          '\n',
        ),
        'a.test.ts',
      ),
    ).toEqual(['R13:1', 'R4:2']);
  });

  it('R9 names the real portal host id', () => {
    const [item] = collectReport('const a = ".ant-app";', 'a.ts', v6Rules);
    expect(item.message).toContain(
      '`#lobe-ui-theme-app` (`document.getElementById(LOBE_THEME_APP_ID)`)',
    );
  });

  it('R9 gives separate actionable hints for selectors and variables in the same template', () => {
    const items = collectReport(
      'const style = css`.ant-segmented-item { color: var(--ant-color-border); background: var(--ant-private-color); }`;',
      'style.ts',
      v6Rules,
    );
    expect(items).toHaveLength(3);
    expect(items[0].message).toContain('Segmented `classNames.item` / `styles.item`');
    expect(items[1].message).toContain('--lobe-color-border');
    expect(items[2].message).toContain('No verified token mapping');
  });

  it('R9 detects compound selectors and does not invent a mapping across interpolation', () => {
    const items = collectReport(
      'const style = css`.app.ant-select-selector { color: var(--ant-${role}color-text); }`;',
      'style.ts',
      v6Rules,
    );
    expect(items).toHaveLength(2);
    expect(items[0].message).toContain('Select `classNames.trigger`');
    expect(items[0].message).not.toContain('styles.trigger');
    expect(items[1].message).toContain('dynamically constructed');
    expect(items[1].message).not.toContain('--lobe-color-text');
  });

  it('R9 recognizes selectors and variables assembled from a literal ant prefix', () => {
    const items = collectReport(
      [
        `const prefixCls = 'ant';`,
        'const styles = css`.${prefixCls}-tabs-nav { color: var(--${prefixCls}-color-success); }`;',
        'const custom = css`.${unknown}-tabs-nav {}`;',
      ].join('\n'),
      'style.ts',
      v6Rules,
    );
    expect(items).toHaveLength(2);
    expect(items[0].message).toContain('Tabs `classNames.list` / `styles.list`');
    expect(items[1].message).toContain('--lobe-color-success');
  });

  it('R5 skips compatible Drawer callbacks and the existing base-ui callback API', () => {
    const code = [
      `import { Drawer } from '@lobehub/ui';`,
      'const a = <Drawer onClose={() => close()} />;',
      'const b = <Drawer onClose={event => event.preventDefault()} />;',
    ].join('\n');
    const diagnostics = collectReport(code, 'drawer.tsx', v6Rules).filter((item) => item.line > 1);
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]).toMatchObject({ line: 3, level: 'info' });
    expect(
      collectReport(code, 'drawer.tsx', v6Rules, { baseUiNames: new Set(['Drawer']) }),
    ).toEqual([]);
  });

  it('R5 reports specific changed props and spreads, following imported aliases', () => {
    const items = collectReport(
      [
        `import { Select as Choice, InputNumber, Tag, Drawer } from '@lobehub/ui';`,
        `const a = <Choice labelInValue onDropdownVisibleChange={open} {...props} />;`,
        `const b = <InputNumber parser={parse} />;`,
        `const c = <Tag bordered={false} />;`,
        `const d = <Drawer bodyStyle={{ padding: 0 }} onClose={close} />;`,
        `const e = <select labelInValue />;`,
      ].join('\n'),
      'a.tsx',
      v6Rules,
    ).filter((item) => item.line > 1);
    expect(items).toHaveLength(7);
    expect(items[0].message).toContain('adapt value and callbacks together');
    expect(items[1].message).toContain('onOpenChange');
    expect(items[2]).toMatchObject({ line: 2, level: 'info' });
    expect(items[2].message).toContain('spread source');
    expect(items[3].message).toContain('number entry behavior');
    expect(items[4].message).toContain('variant="borderless"');
    expect(items[5].message).toContain('styles.bodyContent');
    expect(items[6]).toMatchObject({ level: 'info' });
    expect(items[6].message).toContain('receives no event');
  });

  it('R13 warns about whole-package mocks and leaves standard partial mocks alone', () => {
    const items = collectReport(
      [
        `vi.mock('@lobehub/ui', () => ({ Button: () => null }));`,
        `jest.doMock('@lobehub/ui');`,
        `vi.mock(import('@lobehub/ui'), () => ({}));`,
        `vi.mock('@lobehub/ui', async (original) => ({ ...await original(), Button: () => null }));`,
        `vi.mock('@lobehub/ui', async () => ({ ...await vi.importActual('@lobehub/ui') }));`,
        `jest.mock('@lobehub/ui', () => ({ ...jest.requireActual('@lobehub/ui') }));`,
        `vi.spyOn('@lobehub/ui', 'Button');`,
      ].join('\n'),
      'a.test.ts',
      v6Rules,
    ).filter((item) => item.rule === 'R13');
    expect(items.map((item) => item.line)).toEqual([1, 2, 3]);
    expect(items[0].message).toContain('createStaticStyles and Text');
    expect(items[0].anchor).toContain('#test-migration');
  });

  it('R14 flags variant="a2ui" on lobe-ui components and data-variant selectors', () => {
    const items = collectReport(
      [
        `import { Steps, Tag as Chip } from '@lobehub/ui';`,
        `import { Alert } from '@lobehub/ui';`,
        `import { BarChart } from '@lobehub/charts';`,
        `const a = <Chip variant="a2ui" />;`,
        `const b = <Steps variant={vertical ? 'a2ui' : 'default'} />;`,
        `const c = <Alert variant="a2ui-callout" />;`,
        `const d = <BarChart variant="a2ui" />;`,
        `const e = <Steps variant="outlined" />;`,
        "const f = `& [data-variant='a2ui'] { padding: 0; }`;",
        `const g = '[data-variant="filled"]';`,
      ].join('\n'),
      'a.tsx',
      v6Rules,
    ).filter((item) => item.rule === 'R14');
    expect(items.map((item) => item.line)).toEqual([4, 5, 6, 9]);
    expect(items[0].message).toContain('A2uiScope');
    expect(items[2].message).toContain('variant="callout"');
    expect(items[3].message).toContain('lobe-');
    expect(items[0].anchor).toContain('#a2ui-look');
  });

  it('R10 flags removed v5 Video props, following the local name', () => {
    const items = collectReport(
      [
        `import { Video as LobeVideo } from '@lobehub/ui';`,
        `const a = <LobeVideo preview={false} src="a.mp4" variant="outlined" />;`,
        `const b = <video preview />;`,
      ].join('\n'),
      'a.tsx',
      v6Rules,
    );
    expect(items.map((i) => `${i.rule}:${i.line}`)).toEqual(['R5:1', 'R10:2', 'R10:2']);
    expect(items[1].message).toContain('`preview`');
    expect(items[2].message).toContain('Block');
  });

  it('R11 flags removed Table and ProTable props, following the local name', () => {
    const items = collectReport(
      [
        `import { Table as DataTable } from '@lobehub/ui';`,
        `import { ProTable } from '@lobehub/ui/pro-table';`,
        `const a = <DataTable bordered emptyText="-" expandedRowRender={r} size="medium" measureRowRender={f} />;`,
        `const b = <DataTable classNames={{ cell: 'c', header: 'h' }} pagination={{ position: ['bottomRight'] }} locale={{ filterCheckall: 'All' }} expandable={{ expandedRowOffset: 1 }} />;`,
        `const c = <ProTable ghost size="medium" defaultSize="medium" />;`,
        `const d = <DataTable components={{ body: (data, info) => null }} styles={{ row: {}, body: { fontSize: 12 } }} />;`,
        `const e = <DataTable size="small" classNames={{ header: { cell: 'x' }, body: { row: 'r' } }} variant="outlined" pagination={{ placement: ['topEnd'] }} />;`,
        `const f = <table bordered />;`,
      ].join('\n'),
      'a.tsx',
      v6Rules,
    );
    expect(items.map((i) => `${i.rule}:${i.line}`)).toEqual([
      'R11:3',
      'R11:3',
      'R11:3',
      'R11:3',
      'R11:3',
      'R11:4',
      'R11:4',
      'R11:4',
      'R11:4',
      'R11:4',
      'R11:5',
      'R11:5',
      'R11:5',
      'R11:6',
      'R11:6',
      'R11:6',
    ]);
    const messages = items.map((i) => i.message);
    expect(messages[0]).toContain('variant="outlined"');
    expect(messages[1]).toContain('locale.emptyText');
    expect(messages[2]).toContain('expandable.expandedRowRender');
    expect(messages[3]).toContain('"middle"');
    expect(messages[5]).toContain('body.cell');
    expect(messages[6]).toContain('header.cell');
    expect(messages[7]).toContain('placement');
    expect(messages[8]).toContain('filterCheckAll');
    expect(messages[10]).toContain('`ghost`');
    expect(messages[13]).toContain('virtual');
    expect(items.every((item) => item.anchor.endsWith('#table-and-protable'))).toBe(true);
  });

  it('R12 flags removed DatePicker aliases, following the local name and RangePicker', () => {
    const all = collectReport(
      [
        `import { DatePicker as Picker, DateRangePicker } from '@lobehub/ui';`,
        `const a = <Picker min={x} max={y} footer="f" bordered={false} onSelect={s} size="middle" />;`,
        `const b = <DateRangePicker min={x} mode="month" />;`,
        `const c = <Picker.RangePicker max={y} />;`,
        `const d = <Picker minDate={x} size="medium" renderExtraFooter={() => 'f'} variant="borderless" />;`,
        `const e = <input min={1} />;`,
        `const f = <Picker transitionName="" popupAlign={{}} builtinPlacements={{}} />;`,
      ].join('\n'),
      'a.tsx',
      v6Rules,
    );
    const items = all.filter((item) => item.rule === 'R12');
    expect(items.map((i) => `${i.rule}:${i.line}:${i.level}`)).toEqual([
      'R12:2:error',
      'R12:2:error',
      'R12:2:error',
      'R12:2:error',
      'R12:2:error',
      'R12:2:error',
      'R12:3:error',
      'R12:3:info',
      'R12:4:error',
      'R12:7:error',
      'R12:7:error',
      'R12:7:error',
    ]);
    const messages = items.map((i) => i.message);
    expect(messages[0]).toContain('`minDate`');
    expect(messages[1]).toContain('`maxDate`');
    expect(messages[2]).toContain('renderExtraFooter');
    expect(messages[3]).toContain('variant="borderless"');
    expect(messages[4]).toContain('onCalendarChange');
    expect(messages[5]).toContain('"medium"');
    expect(messages[7]).toContain('picker="month"');
    expect(messages[9]).toContain('Motion');
    expect(messages[10]).toContain('`placement`');
    expect(messages[11]).toContain('`placement`');
    expect(items.every((item) => item.anchor.endsWith('#datepicker'))).toBe(true);
  });

  it('reports nothing for clean v6 code', () => {
    expect(
      report(
        [
          `import '@lobehub/ui/theme.css';`,
          `import { cx, Flexbox, setLobeTheme } from '@lobehub/ui';`,
          `import { Form } from '@lobehub/ui/form';`,
        ].join('\n'),
      ),
    ).toEqual([]);
  });
});
