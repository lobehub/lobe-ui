import { expect, test } from '@playwright/test';

test.use({
  baseURL: process.env.NSH_DOCS_URL ?? 'http://localhost:5173',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  reducedMotion: 'no-preference',
});

test('a held button springs back on release without moving its neighbour', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=Button');
  const add = page.getByRole('button', { name: 'Add item' });
  const reset = page.getByRole('button', { name: 'Reset' });
  await add.hover();
  const width = async () => (await add.boundingBox())!.width;
  const initial = await width();
  const neighbour = await reset.boundingBox();
  await page.mouse.down();
  await expect.poll(async () => (await width()) / initial).toBeCloseTo(0.98, 2);
  expect(await reset.boundingBox()).toEqual(neighbour);
  await page.mouse.up();
  await expect(page.getByText('4 items', { exact: true })).toBeVisible();
  await expect.poll(width).toBeCloseTo(initial, 1);
});

for (const reduced of [false, true]) {
  test(
    'a selection follows the item bounds ' +
      (reduced ? 'without motion' : 'through intermediate frames'),
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      await page.goto('/nsh-preview/preview.html?component=Button');
      const group = page.getByRole('toolbar');
      const old = group.getByRole('button', { name: 'Middle' });
      const next = group.getByRole('button', { name: 'Large' });
      await expect(old).toHaveAttribute('aria-pressed', 'true');
      const start = (await old.boundingBox())!;
      const end = (await next.boundingBox())!;
      // Find the painted selection by its visible geometry, without using generated class names.
      const indicator = await group.evaluateHandle((list, box) => {
        const match = [...list.children].find((child) => {
          const rect = child.getBoundingClientRect();
          return (
            child.getAttribute('role') !== 'button' &&
            Math.abs(rect.x - box.x) < 1 &&
            Math.abs(rect.width - box.width) < 1 &&
            getComputedStyle(child).backgroundColor !== 'rgba(0, 0, 0, 0)'
          );
        });
        if (!match) throw new Error('No selection background under the current item');
        return match;
      }, start);
      const frames = await indicator.evaluateHandle((el) => {
        const positions: number[] = [];
        let id: number;
        const sample = () => {
          positions.push(el.getBoundingClientRect().x);
          id = requestAnimationFrame(sample);
        };
        sample();
        return () => {
          cancelAnimationFrame(id);
          return positions;
        };
      });
      await next.click();
      await expect(next).toHaveAttribute('aria-pressed', 'true');
      await expect
        .poll(() => indicator.evaluate((el) => el.getBoundingClientRect().x))
        .toBeCloseTo(end.x, 1);
      const samples = await frames.evaluate((stop) => stop());
      expect(samples.some((x) => x > start.x + 1 && x < end.x - 1)).toBe(!reduced);
      const box = await indicator.boundingBox();
      expect(box?.width).toBeCloseTo(end.width, 1);
      expect(box?.y).toBeCloseTo((await next.boundingBox())!.y, 1);
    },
  );
}

test('mobile table sorting opens above the article and preserves row order on dismiss', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/nsh/table', { waitUntil: 'domcontentloaded' });
  const preview = page.frameLocator('[data-nsh-preview] iframe');
  const tokens = preview.getByText('Tokens', { exact: true }).first();
  const overlay = page.locator('dialog:modal');
  const order = async () => {
    const rows = await Promise.all(
      ['Swift', 'Balanced', 'Reasoning'].map(async (name) => ({
        name,
        y: (await preview.getByText(name, { exact: true }).boundingBox())!.y,
      })),
    );
    return rows.sort((a, b) => a.y - b.y).map((row) => row.name);
  };
  const initial = ['Swift', 'Reasoning', 'Balanced'];
  const ascending = ['Swift', 'Balanced', 'Reasoning'];
  await tokens.click();
  await expect(overlay).toBeVisible();
  await preview.getByText('Ascending', { exact: true }).click();
  await expect(overlay).toBeHidden();
  await expect.poll(order).toEqual(ascending);
  await tokens.click();
  await expect(overlay).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(overlay).toBeHidden();
  await expect.poll(order).toEqual(ascending);
  await tokens.click();
  await preview.getByText('Default order', { exact: true }).click();
  await expect(overlay).toBeHidden();
  await expect.poll(order).toEqual(initial);
  await tokens.click();
  const current = preview.getByRole('radio', { name: 'Default order' });
  await expect(current).toHaveAttribute('aria-checked', 'true');
  await current.click();
  await expect(overlay).toBeHidden();
  await expect.poll(order).toEqual(initial);
});
