import { expect, type Locator, test } from '@playwright/test';

test.use({
  baseURL: process.env.NSH_DOCS_URL ?? 'http://localhost:5173',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  reducedMotion: 'reduce',
  viewport: { width: 390, height: 844 },
});

// Use glyph bounds instead of the wrapper's full line box. Inside the
// preview iframe, the stage starts at the document origin.
const textPosition = (text: Locator) =>
  text.evaluate(async (el) => {
    await document.fonts.ready;
    const range = document.createRange();
    range.selectNodeContents(el);
    const rect = range.getBoundingClientRect();
    const stage = document.querySelector('.nsh-preview-stage')?.getBoundingClientRect();
    return [rect.x - (stage?.x ?? 0), rect.y - (stage?.y ?? 0)];
  });

for (const [route, section, title] of [
  ['/nsh/button', 'NSH', 'Button'],
  ['/components/text', 'Components', 'Text'],
]) {
  test('the prerendered breadcrumb survives hydration on ' + route, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
    const server = await page.evaluate(
      (html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return doc.querySelector('nav[aria-label="Breadcrumb"]')?.textContent;
      },
      await response!.text(),
    );
    expect(server).toContain(section);
    expect(server).toContain(title);
    // Exercise a hydrated control before checking the client and recoverable errors.
    const dialog = page.getByRole('dialog').first();
    // The search button is already in the HTML before its listener is attached.
    await expect(async () => {
      if (!(await dialog.isVisible()))
        await page.getByRole('button', { name: 'Search documentation' }).first().click();
      await expect(dialog).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 8000 });
    await page.keyboard.press('Escape');
    await expect(page.locator('nav[aria-label="Breadcrumb"]').first()).toHaveText(server!);
    expect(errors.filter((error) => /#418|hydrat/i.test(error))).toEqual([]);
  });
}

const bounds = async (el: Locator) => {
  await expect(el).toBeVisible();
  return (await el.boundingBox())!;
};

for (const [slug, title] of [
  ['popover', 'Personal workspace'],
  ['token-tag', 'Remained 2,048'],
]) {
  test(slug + ' can extend past the example without moving its trigger', async ({ page }) => {
    await page.goto('/nsh/' + slug, { waitUntil: 'domcontentloaded' });
    const card = page.locator('[data-nsh-preview]');
    const frame = card.frameLocator('iframe');
    const nativeTrigger = frame.getByRole('button').first();
    const panel = frame.getByText(title, { exact: true }).first();
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await nativeTrigger.hover();
      const trigger = await bounds(nativeTrigger);
      const native = await bounds(panel);
      await page.mouse.move(1, 1);
      await expect(panel).toBeHidden();
      await card.getByText('React', { exact: true }).first().click();
      const reactTrigger = card.locator('[data-react-preview]').getByRole('button').first();
      await reactTrigger.hover();
      const reactPanel = page
        .locator('[role="presentation"][data-side]')
        .getByText(title, { exact: true })
        .first();
      // Measure after the popover entrance transform has finished.
      await reactPanel.evaluate(async (el) => {
        const container = el.closest('[data-side]');
        await Promise.allSettled(
          (container?.getAnimations({ subtree: true }) ?? [])
            .filter((a) => a.effect?.getTiming().iterations !== Infinity)
            .map((a) => a.finished),
        );
      });
      const react = await bounds(reactPanel);
      expect(Math.abs((await bounds(reactTrigger)).x - trigger.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(native.x - react.x)).toBeLessThanOrEqual(1);
      expect(native.x).toBeGreaterThan(0);
      expect(native.x + native.width).toBeLessThan(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await card.getByText('NSH', { exact: true }).first().click();
    }
  });
}

for (const deviceScaleFactor of [1, 2]) {
  test.describe('at ' + deviceScaleFactor + 'x', () => {
    test.use({ deviceScaleFactor });
    for (const [slug, labels] of [
      ['markdown', ['Quick start', 'nsh check', 'Select a component', 'Copy the example']],
      ['patch-diff', ['settings.ts', 'true', 'false']],
    ] as const) {
      test(slug + ' keeps React text positions across narrow widths', async ({ page }) => {
        const card = page.locator('[data-nsh-preview]');
        const measure = async (root: Locator) => {
          // The diff header can mount before the patch has been measured.
          await root.getByText(labels.at(-1)!, { exact: true }).first().scrollIntoViewIfNeeded();
          const positions = [];
          for (const label of labels) {
            positions.push(await textPosition(root.getByText(label, { exact: true }).first()));
          }
          return positions;
        };
        for (const width of [320, 390]) {
          await page.setViewportSize({ width, height: 844 });
          await page.goto('/nsh/' + slug, { waitUntil: 'domcontentloaded' });
          const native = card.frameLocator('iframe').locator('body');
          const react = card.locator('[data-react-preview]');

          if (slug === 'patch-diff') {
            await expect(native.getByText('+1', { exact: true })).toBeVisible();
            const numbers = native.getByText('1', { exact: true });
            await expect(numbers).toHaveCount(2);
            // Read both rows in one layout pass, relative to the same iframe.
            const [first, second] = await numbers.evaluateAll((rows) =>
              rows.map((row) => {
                const { x, y } = row.getBoundingClientRect();
                return { x, y };
              }),
            );
            expect(first.x).toBe(second.x);
            expect(second.y).toBeGreaterThan(first.y);
          }
          const actual = await measure(native);
          await card.getByText('React', { exact: true }).first().click();
          const expected = await measure(react);
          for (const [i, label] of labels.entries()) {
            for (const axis of [0, 1]) {
              expect(
                Math.abs(actual[i][axis] - expected[i][axis]),
                label + ' at ' + width,
              ).toBeLessThanOrEqual(
                slug === 'patch-diff' && label !== 'settings.ts' && axis === 0
                  ? 0.125
                  : 1 / deviceScaleFactor,
              );
            }
          }
        }
      });
    }

    test('inline code paints its padding but leaves the outer margin clear', async ({ page }) => {
      await page.goto('/nsh/markdown', { waitUntil: 'domcontentloaded' });
      const card = page.locator('[data-nsh-preview]');
      const stage = card.locator('.nsh-preview-stage');
      const sample = async (root: Locator) => {
        const code = root.getByText('nsh check', { exact: true }).first();
        await code.scrollIntoViewIfNeeded();
        const [x, y] = await textPosition(code);
        // Sample the clear space, margin and padding before the first glyph.
        // The glyph origin alone cannot detect a background extending too far.
        const png = await stage.screenshot({ scale: 'css' });
        return stage.evaluate(
          async (_, { src, x, y }) => {
            const image = new Image();
            image.src = src;
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext('2d')!;
            ctx.drawImage(image, 0, 0);
            return [12, 8, 4].map(
              (offset) => ctx.getImageData(Math.floor(x - offset), Math.floor(y + 8), 1, 1).data[0],
            );
          },
          { src: 'data:image/png;base64,' + png.toString('base64'), x, y },
        );
      };
      const native = await sample(card.frameLocator('iframe').locator('body'));
      await card.getByText('React', { exact: true }).first().click();
      const react = await sample(card.locator('[data-react-preview]'));
      expect(react[0]).toBe(react[1]);
      expect(react[2]).not.toBe(react[1]);
      expect(native).toEqual(react);
    });

    test('split code keeps both first tokens and end-of-file notices on the same rows as React', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 844 });
      await page.goto('/nsh/code-diff', { waitUntil: 'domcontentloaded' });
      const card = page.locator('[data-nsh-preview]');
      const measure = async (root: Locator) => {
        await root.getByText('Split', { exact: true }).first().click();
        const tokens = root.getByText('const', { exact: true });
        const notices = root.getByText('No newline at end of file', { exact: true });
        await expect(notices).toHaveCount(2);
        await expect.poll(async () => (await textPosition(tokens.last()))[0]).toBeGreaterThan(140);
        await tokens.last().scrollIntoViewIfNeeded();
        return Promise.all(
          [tokens.first(), tokens.last(), notices.first(), notices.last()].map(textPosition),
        );
      };
      const native = await measure(card.frameLocator('iframe').locator('body'));
      await card.getByText('React', { exact: true }).first().click();
      const react = await measure(card.locator('[data-react-preview]'));
      for (const [i, [x, y]] of native.entries()) {
        expect(Math.abs(x - react[i][0])).toBeLessThan(0.125);
        expect(Math.abs(y - react[i][1])).toBeLessThanOrEqual(1 / deviceScaleFactor);
      }
    });

    test('a long EditableMessage grows, saves and reflows like React', async ({ page }) => {
      const draft =
        'Hello **Lobe**. The message wraps across several lines, keeping the next word and the inline code visible. Please verify the layout before saving your edits.';

      const card = page.locator('[data-nsh-preview]');
      const measure = async (root: Locator) => {
        const edit = root.getByRole('button', { name: 'Edit message' });
        const textarea = root.locator('textarea');
        await edit.click();
        const initial = await bounds(textarea);
        await textarea.fill(draft);
        await expect
          .poll(async () => (await bounds(textarea)).height)
          .toBeGreaterThan(initial.height);
        const field = await bounds(textarea);
        const confirm = root.getByRole('button', { name: 'Confirm' });
        expect((await bounds(confirm)).y).toBeGreaterThanOrEqual(field.y + field.height);
        await confirm.click();
        const strong = root.getByText('Lobe', { exact: true }).first();
        await expect(strong).toBeVisible();
        // Let the iframe settle after replacing the editor with the saved text.
        await edit.click({ trial: true });
        // A React text node can span several lines. NSH can use one
        // node per line. Compare the actual glyph origins in both cases.
        const rows = await strong.evaluate((el) => {
          const article = el.closest('article')!;
          const origin =
            document.querySelector('.nsh-preview-stage')?.getBoundingClientRect().y ?? 0;
          const range = document.createRange();
          const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
          const positions = new Set<number>();
          while (walker.nextNode()) {
            range.selectNodeContents(walker.currentNode);
            for (const rect of range.getClientRects())
              if (rect.width) positions.add(rect.top - origin);
          }
          return [...positions];
        });
        return {
          height: field.height,
          rows,
          button: (await bounds(edit)).y - (await bounds(page.locator('.nsh-preview-stage'))).y,
        };
      };
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto('/nsh/editable-message', { waitUntil: 'domcontentloaded' });
        const native = await measure(card.frameLocator('iframe').locator('body'));
        await card.getByText('React', { exact: true }).first().click();
        const react = await measure(card.locator('[data-react-preview]'));
        expect(Math.abs(native.height - react.height)).toBeLessThanOrEqual(1);
        expect(Math.abs(native.button - react.button)).toBeLessThanOrEqual(1);
        expect(react.rows.length).toBeGreaterThan(2);
        expect(native.rows).toHaveLength(react.rows.length);
        for (const [i, y] of native.rows.entries()) {
          expect(Math.abs(y - react.rows[i])).toBeLessThan(0.125);
        }
      }
    });

    test('code tokens inherit the same font rasterization settings and line spacing', async ({
      page,
    }) => {
      await page.goto('/nsh/code-editor', { waitUntil: 'domcontentloaded' });
      const card = page.locator('[data-nsh-preview]');
      const measure = async (root: Locator) => {
        const token = root.getByText('const', { exact: true });
        const a = await bounds(token.first());
        const b = await bounds(token.nth(1));
        const style = await token.first().evaluate((el) => {
          const css = getComputedStyle(el);
          return [
            css.getPropertyValue('-webkit-font-smoothing'),
            css.fontKerning,
            css.fontFeatureSettings,
            css.fontWeight,
          ];
        });
        return { pitch: b.y - a.y, style };
      };
      const native = await measure(card.frameLocator('iframe').locator('body'));
      await card.getByText('React', { exact: true }).first().click();
      const react = await measure(card.locator('[data-react-preview]'));
      expect(native.style).toEqual(react.style);
      expect(Math.abs(native.pitch - react.pitch)).toBeLessThanOrEqual(1 / deviceScaleFactor);
    });
  });
}
