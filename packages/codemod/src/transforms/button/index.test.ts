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
    [`<Button type={'primary'} />`, `<Button variant={'primary'} />`],
    [`<Button type="primary" />`, `<Button variant="primary" />`],
    [`<Button type={'fill'} />`, `<Button variant={'secondary'} />`],
    [`<Button type={'dashed'} />`, `<Button variant={'dashed'} />`],
    [`<Button type={'link'} />`, `<Button variant={'link'} />`],
    [`<Button type={'default'} size={'small'} />`, `<Button size={'small'} />`],
    [`<Button type={'text'} />`, `<Button variant={'ghost'} />`],
    [`<Button ghost />`, `<Button variant={'ghost'} />`],
    [`<Button ghost type={'primary'} />`, `<Button variant={'ghost'} />`],
    [`<Button ghost type={'text'} />`, `<Button variant={'ghost'} />`],
    [`<Button ghost={false} type={'fill'} />`, `<Button variant={'secondary'} />`],
    [`<Button danger type={'primary'} />`, `<Button variant={'destructive'} />`],
    [`<Button danger ghost />`, `<Button danger variant={'ghost'} />`],
    [`<Button danger type={'text'} />`, `<Button danger variant={'ghost'} />`],
    [`<Button danger={false} type={'link'} />`, `<Button danger={false} variant={'link'} />`],
  ])('%s', (input, output) => {
    expect(run(input)).toBe(output);
  });

  it('leaves danger alone when there is nothing deprecated', () => {
    expect(
      applyTransforms(`${IMPORT}const a = <Button danger />;`, 'a.tsx', [buttonVariant]).changed,
    ).toBe(false);
  });

  it('turns a text button lined up with copy into the surface-free text variant', () => {
    expect(run(`<Button outdent type={'text'} size={'small'} />`)).toBe(
      `<Button variant={'text'} size={'small'} />`,
    );
    expect(run(`<Button danger outdent={'end'} type={'text'} />`)).toBe(
      `<Button danger variant={'text'} />`,
    );
  });

  it('keeps conditional values as ternaries', () => {
    expect(run(`<Button type={active ? 'primary' : 'default'} />`)).toBe(
      `<Button variant={active ? 'primary' : 'outline'} />`,
    );
    expect(run(`<Button type={a.b ? 'text' : undefined} />`)).toBe(
      `<Button variant={a.b ? 'ghost' : 'outline'} />`,
    );
    expect(run(`<Button danger={item.danger} type={'primary'} />`)).toBe(
      `<Button danger={item.danger} variant={'primary'} />`,
    );
    expect(run(`<Button ghost={!disabled} type={'fill'} />`)).toBe(
      `<Button variant={!disabled ? 'ghost' : 'secondary'} />`,
    );
    expect(run(`<Button type={a && b ? 'primary' : 'text'} />`)).toBe(
      `<Button variant={(a && b) ? 'primary' : 'ghost'} />`,
    );
    // Only an always-primary button becomes destructive; a ternary keeps `danger`.
    expect(run(`<Button danger type={on ? 'primary' : 'default'} />`)).toBe(
      `<Button danger variant={on ? 'primary' : 'outline'} />`,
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
        `<SplitButton variant={'destructive'}>`,
        `  <SplitButton.Main`,
        `    variant={'ghost'}`,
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
      `<LobeButton variant={'ghost'} /><Button type={'text'} />`,
    );
  });

  it('uses the file attribute style when there is no type to copy', () => {
    expect(
      applyTransforms(
        `import { Button } from '@lobehub/ui';\nconst a = <Button ghost size="small" />;`,
        'a.tsx',
        [buttonVariant],
      ).code,
    ).toContain(`<Button variant="ghost" size="small" />`);
  });

  it('reports what it cannot rewrite', () => {
    const code = [
      IMPORT,
      `const a = <Button type={kind} />;`,
      `const b = <Button ghost variant={'text'} />;`,
      `const c = <Button outdent={inline} type={'text'} />;`,
      `const d = <Button type={'text'} />;`,
      `const e = <Button type={'primary'} {...okButtonProps} />;`,
    ].join('\n');
    const result = applyTransforms(code, 'a.tsx', [buttonVariant]).code;

    expect(result).toContain(`<Button type={kind} />`);
    expect(result).toContain(`<Button variant={'ghost'} />`);
    expect(result).toContain(`<Button type={'primary'} {...okButtonProps} />`);
    expect(collectReport(result, 'a.tsx', buttonRules).map((item) => item.line)).toEqual([
      3, 4, 5, 7,
    ]);
  });

  it('rewrites past a stylex.props spread, which carries no Button props', () => {
    expect(run(`<Button type={'primary'} {...stylex.props(styles.send)} onClick={send} />`)).toBe(
      `<Button variant={'primary'} {...stylex.props(styles.send)} onClick={send} />`,
    );
  });

  it('is idempotent', () => {
    const once = run(`<Button danger type={'text'} />`);
    expect(applyTransforms(`${IMPORT}const a = ${once};`, 'a.tsx', [buttonVariant]).changed).toBe(
      false,
    );
  });
});
