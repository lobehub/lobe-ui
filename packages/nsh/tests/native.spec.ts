import { readdirSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { captureWidths, openState } from '../docs/openStates';

test.use({
  baseURL: process.env.NSH_DOCS_URL ?? 'http://localhost:5173',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  colorScheme: 'light',
  deviceScaleFactor: 2,
  reducedMotion: 'reduce',
  viewport: { height: 900, width: 1440 },
});

test('the comparison matches the current theme and preserves both interactive demos', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/nsh/button');
  const card = page.locator('[data-nsh-preview="Button"]');
  const choose = (name: string) => card.getByRole('button', { name, exact: true }).click();
  const frame = card.frameLocator('iframe');
  const react = card.locator('[data-react-preview]');
  const picture = card.getByRole('img', { name: /Button rendered by GPUI/ });
  await frame.getByRole('button', { name: 'Add item' }).click();
  await expect(frame.getByText('4 items', { exact: true })).toBeVisible();
  await choose('React');
  await react.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(react.getByText('0 items', { exact: true })).toBeVisible();
  await choose('GPUI');
  const expectImage = async (width: number, theme: string) => {
    await expect(picture).toHaveAttribute(
      'src',
      '/nsh-gpui/Button/' + width + '-' + theme + '.webp',
    );
    await expect
      .poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBe(width * 2);
    const { x, width: rendered } = (await picture.boundingBox())!;
    const bounds = (await card.boundingBox())!;
    expect(x).toBeGreaterThanOrEqual(bounds.x);
    expect(x + rendered).toBeLessThanOrEqual(bounds.x + bounds.width);
    expect(rendered).toBeLessThanOrEqual(width);
  };
  await expectImage(620, 'light');
  await choose('Compare GPUI with React');
  await expect(card.locator('[inert]').getByText('3 items', { exact: true })).toBeVisible();
  const slider = card.getByRole('slider', { name: /React on the left/ });
  await slider.press('Home');
  await expect(slider).toHaveValue('0');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('1');
  const bounds = (await slider.boundingBox())!;
  await slider.click({ position: { x: bounds.width * 0.75, y: bounds.height / 2 } });
  expect(Number(await slider.inputValue())).toBeGreaterThan(70);
  await page.setViewportSize({ width: 320, height: 800 });
  await expectImage(356, 'light');
  await expect(card.getByText('React ↔ GPUI', { exact: true })).toBeVisible();
  await expect(card.getByText(/macOS · 356px/)).toBeVisible();
  expect(await card.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expectImage(356, 'dark');
  await expect(slider).toBeVisible();
  await choose('Compare GPUI with React');
  await expect(slider).toHaveCount(0);
  const original = page.waitForEvent('popup');
  await choose('Open original GPUI screenshot');
  const tab = await original;
  await expect(tab).toHaveURL(/\/nsh-gpui\/Button\/356-dark\.webp$/);
  await tab.close();
  await choose('React');
  await expect(react.getByText('0 items', { exact: true })).toBeVisible();
  await choose('NSH');
  await expect(frame.getByText('4 items', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('a direct comparison link hydrates and keeps the popover trigger at its intrinsic width', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/nsh/popover/?preview=compare', { waitUntil: 'domcontentloaded' });
  const card = page.locator('[data-nsh-preview="Popover"]');
  await expect(card.getByRole('slider', { name: /React on the left/ })).toBeVisible();
  const trigger = card.locator('.nsh-capture').getByText('Workspace details', { exact: true });
  const rect = await trigger.evaluate((text) => {
    const button = text.closest('button')!;
    const range = document.createRange();
    range.selectNodeContents(text);
    return { button: button.offsetWidth, label: range.getBoundingClientRect().width };
  });
  expect(rect.button - rect.label).toBeLessThan(50);
  expect(errors).toEqual([]);
});

test('the dialog compares full windows without opening a portal over the docs', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/nsh/modal?preview=open', { waitUntil: 'domcontentloaded' });
  const card = page.locator('[data-nsh-preview="Modal"]');
  const picture = card.getByRole('img', { name: /Modal rendered by GPUI/ });
  const choose = (name: string) => card.getByRole('button', { name, exact: true }).click();
  await expect(picture).toHaveAttribute('src', '/nsh-gpui/Modal/620-light-open.webp');
  await expect
    .poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalHeight))
    .toBe(800);
  await choose('Default');
  await expect(picture).toHaveAttribute('src', '/nsh-gpui/Modal/620-light.webp');
  await choose('Open');
  await page.setViewportSize({ width: 356, height: 740 });
  await expect(picture).toHaveAttribute('src', '/nsh-gpui/Modal/356-light-open.webp');
  await choose('Compare GPUI with React');
  const slider = card.getByRole('slider', { name: /React on the left/ });
  const react = card.getByRole('img', { name: /Modal rendered by React/ });
  await expect(slider).toBeVisible();
  await expect(picture).toHaveAttribute('src', '/nsh-gpui/Modal/356-light-open.webp');
  await expect(react).toHaveAttribute('src', '/nsh-gpui/Modal/356-light-react-open.webp');
  expect(await react.boundingBox()).toEqual(await picture.boundingBox());
  const start = (await card.getByRole('button', { name: 'Default', exact: true }).boundingBox())!;
  const end = (await card.getByRole('button', { name: 'Open', exact: true }).boundingBox())!;
  const frameBounds = (await picture.boundingBox())!;
  const center = (start.x + end.x + end.width) / 2;
  expect(Math.abs(center - (frameBounds.x + frameBounds.width / 2))).toBeLessThanOrEqual(1);

  // Compare only the interior, excluding the divider at either endpoint.
  await slider.scrollIntoViewIfNeeded();
  const interior = async () => {
    const { x, y, width, height } = (await picture.boundingBox())!;
    return page.screenshot({
      clip: { x: x + 32, y: y + 32, width: width - 64, height: height - 64 },
    });
  };
  await slider.press('Home');
  const native = await interior();
  await slider.press('End');
  const reference = await interior();
  expect(reference.equals(native)).toBe(false);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await choose('Default');
  await expect(picture).toHaveAttribute('src', '/nsh-gpui/Modal/356-light.webp');
  await expect(react).toHaveCount(0);
  await expect(slider).toBeVisible();
  await page.goto('/nsh/modal?preview=compare-open', { waitUntil: 'domcontentloaded' });
  await expect(slider).toBeVisible();
  await expect(react).toBeVisible();
  await choose('Compare GPUI with React');
  await expect(picture).toHaveAttribute('src', '/nsh-gpui/Modal/356-light-open.webp');
  await expect(react).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('dirty message rows keep their remove action reachable on a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/nsh/editable-message-list', { waitUntil: 'domcontentloaded' });
  const card = page.locator('[data-nsh-preview="EditableMessageList"]');
  for (const renderer of ['NSH', 'React']) {
    if (renderer === 'React')
      await card.getByRole('button', { name: 'React', exact: true }).click();
    const example =
      renderer === 'React' ? card.locator('[data-react-preview]') : card.frameLocator('iframe');
    await example.getByRole('button', { name: 'Add Props' }).click();
    const rows = example.getByRole('textbox');
    await expect(rows).toHaveCount(2);
    await rows.last().fill('New reply');
    const remove = example.getByRole('button', { name: 'Delete', exact: true }).last();
    await expect(remove).toBeVisible();
    const action = (await remove.boundingBox())!;
    const outer = (await card.boundingBox())!;
    expect(action.x + action.width).toBeLessThanOrEqual(outer.x + outer.width);
    await remove.click();
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toHaveValue('Write a release note.');
  }
});

test('recording a shortcut leaves site search available outside the field', async ({ page }) => {
  await page.goto('/nsh/hotkey-input');
  const card = page.locator('[data-nsh-preview="HotkeyInput"]');
  // The tab labels are in the server HTML before hydration attaches their handlers.
  await card.locator('iframe[src]').waitFor();
  await card.getByRole('button', { name: 'React', exact: true }).click();
  const example = card.locator('[data-react-preview]');
  const dialog = page.getByRole('dialog');
  for (const [shortcut, result] of [
    ['Control+Shift+k', /^(ctrl|mod)\+shift\+k$/],
    ['Control+k', /^(ctrl|mod)\+k$/],
  ] as const) {
    await example.locator('input').focus();
    await page.keyboard.press(shortcut);
    await expect(example.getByText(result)).toBeVisible();
    await expect(dialog).toHaveCount(0);
  }
  await card.getByRole('button', { name: 'NSH', exact: true }).click();
  await page.keyboard.press('Meta+k');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('each native example has a non-empty 2× image in both layouts and themes', async ({
  page,
}) => {
  const examples = readdirSync('packages/nsh/docs/examples', { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => path.basename(file, '.tsx'));
  expect(examples.length).toBeGreaterThan(0);
  await page.goto('/nsh/button');
  const images = examples.flatMap((name) =>
    captureWidths.flatMap((width) =>
      ['light', 'dark'].flatMap((scheme) =>
        (openState(name, width) ? ['', '-open', '-react-open'] : ['']).map((suffix) => ({
          scheme,
          width,
          src: '/nsh-gpui/' + name + '/' + width + '-' + scheme + suffix + '.webp',
        })),
      ),
    ),
  );
  const errors = await page.evaluate(async (captures) => {
    const failures: string[] = [];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    for (const { src, width, scheme } of captures) {
      const img = new Image();
      img.src = src;
      try {
        await img.decode();
        if (img.naturalWidth !== width * 2) throw new Error('Incorrect scale');
        if (src.endsWith('-open.webp') && img.naturalHeight !== 800)
          throw new Error('Incorrect overlay window height');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const background = data[0];
        if (background > 128 !== (scheme === 'light')) throw new Error('Incorrect theme');
        if (!data.some((value, i) => i % 4 !== 3 && Math.abs(value - background) > 8))
          throw new Error('Empty image');
      } catch (error) {
        failures.push(img.src + ' ' + String(error));
      }
    }
    return failures;
  }, images);
  expect(errors).toEqual([]);
});
