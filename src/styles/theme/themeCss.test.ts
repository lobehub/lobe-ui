import { toCssVariables } from '../css';
import { neutralColors, primaryColors } from '../customTheme';
import { createLobeToken, type CreateLobeTokenParams } from './createLobeToken';
import { getGlobalCss, getThemeCss } from './themeCss';
import { genFontFamily, genFontFamilyCode } from './token/font';

const SURFACE_VARS = [
  '--lobe-fill-border',
  '--lobe-fill-border-strong',
  '--lobe-table-surface',
  '--lobe-table-cell-bg',
  '--lobe-outlined-bg',
];

const parseRules = () => {
  const rules = new Map<string, Record<string, string>>();
  for (const [, selector, body] of getThemeCss().matchAll(/^([^\s@{][^{]*)\{\n([^}]*)\n\}/gm)) {
    const declarations = Object.fromEntries(
      [...body.matchAll(/^\s*(--lobe-[\w-]+): (.*);$/gm)].map(([, name, value]) => [name, value]),
    );
    rules.set(selector.trim(), declarations);
  }
  return rules;
};

const resolve = (
  rules: Map<string, Record<string, string>>,
  { appearance, neutralColor, primaryColor }: CreateLobeTokenParams,
) => {
  const mode = appearance === 'dark' ? "[data-theme='dark']" : ":not([data-theme='dark'])";
  const vars = {
    ...rules.get(":root, [data-theme='light']"),
    ...(appearance === 'dark' ? rules.get("[data-theme='dark']") : {}),
    ...(primaryColor ? rules.get(`[data-primary-color='${primaryColor}']${mode}`) : {}),
    ...(neutralColor ? rules.get(`[data-neutral-color='${neutralColor}']${mode}`) : {}),
  };
  for (const name of ['--lobe-ring', ...SURFACE_VARS]) delete vars[name];
  for (const name of Object.keys(vars)) if (name.startsWith('--lobe-a2ui-')) delete vars[name];
  return vars;
};

describe('getThemeCss', () => {
  const rules = parseRules();
  const variants = (['light', 'dark'] as const).flatMap((appearance): CreateLobeTokenParams[] => [
    { appearance },
    ...(Object.keys(primaryColors) as (keyof typeof primaryColors)[]).map((primaryColor) => ({
      appearance,
      primaryColor,
    })),
    ...(Object.keys(neutralColors) as (keyof typeof neutralColors)[]).map((neutralColor) => ({
      appearance,
      neutralColor,
    })),
  ]);

  it.each(variants)('resolves %o to createLobeToken', (params) => {
    expect(resolve(rules, params)).toEqual(toCssVariables(createLobeToken(params)));
  });

  it('derives the fill-series border and table surface tokens per appearance', () => {
    const light = rules.get(":root, [data-theme='light']")!;
    const dark = rules.get("[data-theme='dark']")!;

    expect(light['--lobe-fill-border']).toBe('var(--lobe-color-fill)');
    expect(light['--lobe-fill-border-strong']).toBe(
      'color-mix(in srgb, var(--lobe-color-fill), var(--lobe-color-text) 15%)',
    );
    expect(light['--lobe-table-surface']).toBe('initial');
    expect(light['--lobe-table-cell-bg']).toBe('initial');
    expect(light['--lobe-outlined-bg']).toBe('var(--lobe-color-bg-container)');

    expect(dark['--lobe-fill-border']).toBe('var(--lobe-color-fill-secondary)');
    expect(dark['--lobe-fill-border-strong']).toBe('var(--lobe-color-fill)');
    expect(dark['--lobe-table-surface']).toBe('var(--lobe-color-fill-quaternary)');
    expect(dark['--lobe-table-cell-bg']).toBe('transparent');
    expect(dark['--lobe-outlined-bg']).toBe('var(--lobe-color-fill-tertiary)');
  });

  it('defaults the font stacks to the language-neutral ones', () => {
    const light = rules.get(":root, [data-theme='light']")!;

    expect(light['--lobe-font-family']).toBe(genFontFamily());
    expect(light['--lobe-font-family-code']).toBe(genFontFamilyCode());
  });

  it('switches the font stacks by document language on the root and theme scopes', () => {
    const findRule = (lang: string) =>
      [...rules].find(([selector]) =>
        selector.split(/, (?=:is\()/).includes(`:is(:root, [data-theme]):lang(${lang})`),
      );

    for (const lang of ['zh', 'zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant', 'ja', 'ko', 'ar', 'fa']) {
      const [, vars] = findRule(lang)!;

      expect(vars['--lobe-font-family']).toBe(genFontFamily({ locale: lang }));
      expect(vars['--lobe-font-family-code']).toBe(genFontFamilyCode({ locale: lang }));
    }

    const css = getThemeCss();
    expect(css.indexOf(':lang(zh)')).toBeLessThan(css.indexOf(':lang(zh-TW)'));
    expect(css.indexOf(':lang(zh-Hant)')).toBeLessThan(css.indexOf(':lang(zh-HK)'));
  });

  it('keeps document resets out of theme.css', () => {
    expect(getThemeCss()).not.toMatch(/^\s*(html|body|\*)\s*\{/m);
    expect(getGlobalCss()).toMatch(/^\s*body\s*\{/m);
  });

  it('gives body and nested theme scopes the root typography in the lowest layer', () => {
    const block = getThemeCss().match(
      /@layer lobe-base \{[^@]*?:where\(body, body \[data-theme\]\) \{([^}]*)\}/,
    );
    expect(block?.[1]).toContain('color: var(--lobe-color-text');
    expect(block?.[1]).toContain('font-family: var(--lobe-font-family');
    expect(block?.[1]).toContain('font-size: var(--lobe-font-size');
    expect(block?.[1]).toContain('line-height: var(--lobe-line-height');
    expect(getThemeCss()).not.toMatch(/:where\([^)]*\bhtml\b/);
  });

  it('styles links like the antd App wrapper did, in the lowest layer', () => {
    const base = getThemeCss().match(/@layer lobe-base \{([\s\S]*?)\n\}/)?.[1];

    expect(base).toMatch(
      /:where\(body\) :where\(a\) \{[^}]*color: var\(--lobe-color-link\);[^}]*text-decoration: none;/,
    );
    expect(base).toMatch(/:where\(body\) :where\(a\):hover \{[^}]*var\(--lobe-color-link-hover\)/);
  });

  it('ships the antd reset in global.css without fighting the root typography', () => {
    const globalCss = getGlobalCss();
    const body = globalCss.match(/\n {2}body \{([^}]*)\}/)?.[1];

    expect(body).toBeDefined();
    expect(body).not.toMatch(/(^|\s)(line-height|font-size|font-family|color):/);
    expect(body).toContain('min-height: 100dvh;');
    expect(body).not.toContain('100vh');
    expect(globalCss).toMatch(
      /input,\s*button,\s*select,\s*optgroup,\s*textarea \{[^}]*font-family: inherit;/,
    );
    expect(globalCss).toMatch(/h1,\s*h2,\s*h3,\s*h4,\s*h5,\s*h6 \{[^}]*margin-block: 0 0\.5em;/);
    expect(globalCss).toMatch(/\[hidden\] \{\s*display: none !important;/);
  });

  it('orders the lobe layers so components beat popup and base helpers', () => {
    const order = '@layer lobe-base, lobe-popup, lobe-ui;';
    expect(getThemeCss().startsWith(order)).toBe(true);
    expect(getGlobalCss().startsWith(order)).toBe(true);
    expect(getGlobalCss()).toMatch(/@layer lobe-base \{\n\s*:root/);
  });

  it('isolates .lobe-flex padding variables across nesting without clobbering multi-value shorthands', () => {
    const base = getThemeCss().match(/@layer lobe-base \{([\s\S]*?)\n\}/)?.[1] ?? '';
    const flexRule = base.match(/:where\(\.lobe-flex\) \{([^}]*)\}/)?.[1] ?? '';

    expect(flexRule).toContain('--lobe-flex-padding: 0;');
    expect(flexRule).toContain('--lobe-flex-padding-inline: initial;');
    expect(flexRule).toContain('--lobe-flex-padding-block: initial;');
    expect(flexRule).toContain('padding: var(--lobe-flex-padding);');
    expect(flexRule).not.toMatch(/^\s*padding-inline:/m);
    expect(flexRule).not.toMatch(/^\s*padding-block:/m);

    const flexPos = base.indexOf(':where(.lobe-flex)');
    const blockPos = base.indexOf(':where(.lobe-flex-padding-block)');
    const inlinePos = base.indexOf(':where(.lobe-flex-padding-inline)');
    expect(flexPos).toBeGreaterThan(-1);
    expect(blockPos).toBeGreaterThan(flexPos);
    expect(inlinePos).toBeGreaterThan(flexPos);

    expect(base).toMatch(/\.lobe-flex-hidden \{\s*display:\s*none;/);
  });
});
