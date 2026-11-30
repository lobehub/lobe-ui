import { collectReport } from '../../report';
import { buttonRules } from '../../rules/button';
import { applyTransforms } from '../../transform';
import { buttonVariant } from './index';

const IMPORT = `import { Button, SplitButton } from '@lobehub/ui';\n`;

const run = (jsx: string) =>
  applyTransforms(`${IMPORT}const a = ${jsx};`, 'a.tsx', [buttonVariant]).code.slice(
    IMPORT.length + 'const a = '.length,
    -1,
  );

describe('buttonVariant', () => {
  it.each([
    [`<Button type={'primary'} />`, `<Button variant={'solid'} color={'primary'} />`],
    [`<Button type="primary" />`, `<Button variant="solid" color="primary" />`],
    [`<Button type={'fill'} />`, `<Button variant={'filled'} />`],
    [`<Button type={'dashed'} />`, `<Button variant={'dashed'} />`],
    [`<Button type={'link'} />`, `<Button variant={'link'} />`],
    [`<Button type={'default'} size={'small'} />`, `<Button size={'small'} />`],
    [`<Button type={'text'} />`, `<Button variant={'borderless'} />`],
    [`<Button ghost />`, `<Button variant={'borderless'} />`],
    [`<Button ghost type={'primary'} />`, `<Button variant={'borderless'} color={'primary'} />`],
    [`<Button ghost type={'text'} />`, `<Button variant={'borderless'} />`],
    [`<Button ghost={false} type={'fill'} />`, `<Button variant={'filled'} />`],
    [`<Button danger />`, `<Button color={'danger'} />`],
    [`<Button danger type={'primary'} />`, `<Button variant={'solid'} color={'danger'} />`],
    [`<Button danger ghost />`, `<Button variant={'borderless'} color={'danger'} />`],
    [`<Button danger type={'text'} />`, `<Button variant={'borderless'} color={'danger'} />`],
    [`<Button danger={false} type={'link'} />`, `<Button variant={'link'} />`],
  ])('%s', (input, output) => {
    expect(run(input)).toBe(output);
  });

  it('turns a text button lined up with copy into the surface-free text variant', () => {
    expect(run(`<Button outdent type={'text'} size={'small'} />`)).toBe(
      `<Button variant={'text'} size={'small'} />`,
    );
    expect(run(`<Button danger outdent={'end'} type={'text'} />`)).toBe(
      `<Button variant={'text'} color={'danger'} />`,
    );
  });

  it('keeps conditional values as ternaries', () => {
    expect(run(`<Button type={active ? 'primary' : 'default'} />`)).toBe(
      `<Button variant={active ? 'solid' : 'outlined'} color={active ? 'primary' : 'default'} />`,
    );
    expect(run(`<Button type={a.b ? 'text' : undefined} />`)).toBe(
      `<Button variant={a.b ? 'borderless' : 'outlined'} />`,
    );
    expect(run(`<Button danger={isDanger} type={'text'} />`)).toBe(
      `<Button variant={'borderless'} color={isDanger ? 'danger' : 'default'} />`,
    );
    expect(run(`<Button danger={item.danger} type={'primary'} />`)).toBe(
      `<Button variant={'solid'} color={item.danger ? 'danger' : 'primary'} />`,
    );
    expect(run(`<Button ghost={!disabled} type={'primary'} />`)).toBe(
      `<Button variant={!disabled ? 'borderless' : 'solid'} color={'primary'} />`,
    );
    expect(run(`<Button type={a && b ? 'primary' : 'text'} />`)).toBe(
      `<Button variant={(a && b) ? 'solid' : 'borderless'} color={(a && b) ? 'primary' : 'default'} />`,
    );
  });

  it('migrates SplitButton and SplitButton.Main, keeping other props and children', () => {
    expect(
      run(
        [
          `<SplitButton danger type={'primary'}>`,
          `  <SplitButton.Main`,
          `    ghost`,
          `    onClick={save}`,
          `  >`,
          `    Save`,
          `  </SplitButton.Main>`,
          `</SplitButton>`,
        ].join('\n'),
      ),
    ).toBe(
      [
        `<SplitButton variant={'solid'} color={'danger'}>`,
        `  <SplitButton.Main`,
        `    variant={'borderless'}`,
        `    onClick={save}`,
        `  >`,
        `    Save`,
        `  </SplitButton.Main>`,
        `</SplitButton>`,
      ].join('\n'),
    );
  });

  it('follows aliased imports and leaves other components alone', () => {
    const code = [
      `import { Button as LobeButton } from '@lobehub/ui';`,
      `import { Button } from 'other-ui';`,
      `const a = <><LobeButton type={'text'} /><Button type={'text'} /></>;`,
    ].join('\n');
    expect(applyTransforms(code, 'a.tsx', [buttonVariant]).code).toContain(
      `<LobeButton variant={'borderless'} /><Button type={'text'} />`,
    );
  });

  it('uses the file attribute style when there is no type to copy', () => {
    expect(
      applyTransforms(
        `import { Button } from '@lobehub/ui';\nconst a = <Button ghost size="small" />;`,
        'a.tsx',
        [buttonVariant],
      ).code,
    ).toContain(`<Button variant="borderless" size="small" />`);
  });

  it('reports what it cannot rewrite', () => {
    const code = [
      IMPORT,
      `const a = <Button type={kind} />;`,
      `const b = <Button danger variant={'text'} />;`,
      `const c = <Button outdent={inline} type={'text'} />;`,
      `const d = <Button type={'text'} />;`,
      `const e = <Button type={'primary'} {...okButtonProps} />;`,
    ].join('\n');
    const result = applyTransforms(code, 'a.tsx', [buttonVariant]).code;

    expect(result).toContain(`<Button type={kind} />`);
    expect(result).toContain(`<Button variant={'borderless'} />`);
    expect(result).toContain(`<Button type={'primary'} {...okButtonProps} />`);
    expect(collectReport(result, 'a.tsx', buttonRules).map((item) => item.line)).toEqual([
      3, 4, 5, 7,
    ]);
  });

  it('rewrites past a stylex.props spread, which carries no Button props', () => {
    expect(run(`<Button type={'primary'} {...stylex.props(styles.send)} onClick={send} />`)).toBe(
      `<Button variant={'solid'} color={'primary'} {...stylex.props(styles.send)} onClick={send} />`,
    );
  });

  it('is idempotent', () => {
    const once = run(`<Button danger type={'text'} />`);
    expect(applyTransforms(`${IMPORT}const a = ${once};`, 'a.tsx', [buttonVariant]).changed).toBe(
      false,
    );
  });
});
