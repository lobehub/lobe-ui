import { expect, type Locator, type Page, test } from '@playwright/test';

test.use({
  baseURL: process.env.NSH_DOCS_URL ?? 'http://localhost:5173',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  reducedMotion: 'reduce',
});

async function compare(page: Page, slug: string, measure: (preview: Locator) => Promise<unknown>) {
  await page.goto('/nsh/' + slug, { waitUntil: 'domcontentloaded' });
  const example = page.locator('[data-nsh-preview]');
  const native = example.frameLocator('iframe').locator('body');
  const result = await measure(native);
  await example.getByText('React', { exact: true }).first().click();
  const react = example.locator('[data-react-preview]');
  expect(result).toEqual(await measure(react));
}

const color = (token: Locator) => token.evaluate((el) => getComputedStyle(el).color);

for (const [slug, words] of [
  ['code-editor', ['const', 'theme', "'dark'", '8']],
  ['code-diff', ['const', 'size', '12', '16']],
  ['patch-diff', ['const', 'debug', 'true', 'false']],
] as const) {
  test(slug + ' uses the same token colors as React', async ({ page }) => {
    await page.emulateMedia({ colorScheme: slug === 'code-editor' ? 'light' : 'dark' });
    await compare(page, slug, async (preview) => {
      const colors = await Promise.all(
        words.map((word) => color(preview.getByText(word, { exact: true }).first())),
      );
      expect(new Set(colors).size).toBeGreaterThan(1);
      return colors;
    });
  });
}

test('editing and reverting updates the visible token ranges', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=CodeEditor');
  const initial = await color(page.getByText('8', { exact: true }).first());
  await page.getByText('const', { exact: true }).first().click({ force: true });
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText('const update = 987;');
  await expect(page.getByText('987', { exact: true }).first()).toHaveCSS('color', initial);
  await page.getByRole('button', { name: 'Revert changes' }).click();
  await expect(page.getByText("'dark'", { exact: true }).first()).toBeVisible();
  await expect(page.getByText('987', { exact: true })).toHaveCount(0);
});

test('inline code and the following word wrap at the same width as React', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await compare(page, 'markdown', async (preview) => {
      const code = preview.getByText('nsh check', { exact: true }).first();
      const end = preview.getByText(/building\.$/).first();
      await expect(code).toBeVisible();
      const middle = await code.evaluate((el) => {
        const { top, height } = el.getBoundingClientRect();
        return top + height / 2;
      });
      const last = await end.evaluate((el) => {
        const node = el.lastChild!;
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getClientRects().item(range.getClientRects().length - 1)!.top;
      });
      const wrapped = last > middle;
      expect(wrapped).toBe(width === 320);
      return wrapped;
    });
  }
});

test('a narrow composer keeps its tools and send action reachable', async ({ page }) => {
  await compare(page, 'chat-input-action-bar', async (preview) => {
    await page.setViewportSize({ width: 320, height: 844 });
    const tool = preview.getByRole('checkbox');
    const send = preview.getByRole('button', { name: 'Send' });
    await tool.click();
    await expect(tool).not.toBeChecked();
    await send.click();
    await expect(preview.getByRole('button', { name: 'Stop' })).toBeVisible();
    await expect(preview.getByText('Warp', { exact: true })).toBeHidden();
    const label = (await preview.getByText('Use context', { exact: true }).first().boundingBox())!;
    expect(label.height).toBeLessThan(30);
    await page.setViewportSize({ width: 1440, height: 940 });
    await expect(preview.getByText('Warp', { exact: true }).first()).toBeVisible();
    await expect(tool).not.toBeChecked();
    await preview.getByRole('button', { name: 'Stop' }).click();
    await expect(send).toBeVisible();
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(
    'language switches match React token colors and italics in ' + colorScheme,
    async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width: 320, height: 820 });
      await compare(page, 'code-editor', async (preview) => {
        const styles = [];
        for (const [language, words] of [
          ['Python', ['def', 'greet', 'return', '"Hi "', '# hello']],
          ['Rust', ['fn', 'main', 'let', 'u32', '8']],
          ['SQL', ['SELECT', 'name', 'WHERE', '42', "'Bob'"]],
          ['Go', ['func', 'Println', '"Hello"', '42']],
          ['TS', ['const', 'theme', "'dark'", '8']],
        ] as const) {
          await preview.getByText(language, { exact: true }).first().click();
          const tokens = await Promise.all(
            words.map((word) =>
              preview
                .getByText(word, { exact: true })
                .first()
                .evaluate((el) => {
                  const { color, fontStyle } = getComputedStyle(el);
                  return [color, fontStyle];
                }),
            ),
          );
          expect(new Set(tokens.map(([fg]) => fg)).size).toBeGreaterThan(2);
          styles.push(tokens);
        }
        return styles;
      });
    },
  );
}

test('a language change keeps unsaved edits isolated', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=CodeEditor');
  const revert = page.getByRole('button', { name: 'Revert changes' });
  await page.getByText('const', { exact: true }).first().click({ force: true });
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText('const radius = 123;');
  await expect(revert).toBeEnabled();
  await page.getByText('Python', { exact: true }).click();
  await expect(revert).toBeDisabled();
  await expect(page.getByText('greet', { exact: true }).first()).toBeVisible();
  await page.getByText('TS', { exact: true }).click();
  await expect(page.getByText('123', { exact: true }).first()).toBeVisible();
  await revert.click();
  await expect(page.getByText('123', { exact: true })).toHaveCount(0);
});

for (const width of [320, 390, 1440]) {
  test('ChatList preserves React message spacing and wrapping at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/nsh/chat-list', { waitUntil: 'domcontentloaded' });
    const example = page.locator('[data-nsh-preview]');
    const frame = example.frameLocator('iframe');
    const measure = async (root: Locator) => {
      const question = root.getByText('What are we building?', { exact: true }).first();
      const reply = root.getByText('native', { exact: true }).first();
      await expect(reply).toBeVisible();
      await root.evaluate(async () => document.fonts.ready.then(() => true));
      const start = (label: Locator) =>
        label.evaluate((el) => {
          // NSH may split a wrapped sentence into multiple inline runs.
          // Count distinct baselines instead of counting the runs themselves.
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          const range = document.createRange();
          const rows = new Set<number>();
          while (walker.nextNode()) {
            range.selectNodeContents(walker.currentNode);
            for (const rect of range.getClientRects()) {
              if (rect.width) rows.add(rect.y);
            }
          }
          return { y: Math.min(...rows), lines: rows.size };
        });
      const a = await start(question);
      const b = await start(reply);
      return { lines: a.lines, distance: b.y - a.y };
    };
    const native = await measure(frame.locator('body'));
    await example.getByText('React', { exact: true }).first().click();
    const react = await measure(example.locator('[data-react-preview]'));
    expect(native.lines).toBe(react.lines);
    expect(Math.abs(native.distance - react.distance)).toBeLessThanOrEqual(1);
  });
}

test('stacked slider labels and values keep the same vertical spacing as React', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await compare(page, 'icon', async (preview) => {
    const top = async (label: string) =>
      preview
        .getByText(label, { exact: true })
        .first()
        .evaluate((el) => el.getBoundingClientRect().top);
    const size = await top('Size');
    const value = await top('24 px');
    const toggle = await top('Fill colored icons');
    expect(toggle).toBeGreaterThan(size);
    return [value - size, toggle - size];
  });
});
