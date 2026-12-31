import { expect, test } from '@playwright/test';

test.use({
  baseURL: process.env.NSH_DOCS_URL ?? 'http://localhost:5173',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  reducedMotion: 'reduce',
});

test('number inputs accept boundary keys while focused', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=InputNumber');
  await page.locator('input').first().click();
  for (const [key, total] of [
    ['End', 240],
    ['Home', 12],
    ['ArrowUp', 24],
  ] as const) {
    await page.keyboard.press(key);
    await expect(page.getByText('Monthly total · USD ' + total, { exact: true })).toBeVisible();
  }
});

test('a clicked slider keeps keyboard focus', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=Slider');
  await page.getByRole('slider').click();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('Playing at 70%')).toBeVisible();
  await page.keyboard.press('End');
  await expect(page.getByText('Playing at 100%')).toBeVisible();
});

test('clearing the search leaves it ready for the next keystroke', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=SearchBar');
  const input = page.locator('input');
  await input.fill('app');
  await expect(page.getByText('App.tsx', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(input).toBeFocused();
  await page.keyboard.type('d');
  await expect(page.getByText('README.md', { exact: true })).toBeVisible();
});

test('the password toggle can be activated again with Enter after a click', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=InputPassword');
  const input = page.locator('input');
  await input.focus();
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(page.getByRole('button', { name: 'Hide password' })).toBeFocused();
  await expect(input).toHaveAttribute('type', 'text');
  await page.keyboard.press('Enter');
  await expect(input).toHaveAttribute('type', 'password');
  await expect(input).toHaveValue('sample-only');
});

test('moving the tree cursor only commits a new file on Enter', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=Tree');
  const current = page.getByText('App.tsx', { exact: true });
  await current.first().click();
  await expect(current).toHaveCount(2);
  await page.keyboard.press('ArrowDown');
  await expect(current).toHaveCount(2);
  await page.keyboard.press('Enter');
  await expect(page.getByText('theme.ts', { exact: true })).toHaveCount(2);
  await expect(current).toHaveCount(1);
});

test('new message rows accept a draft and Enter updates the reset value', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=EditableMessageList');
  await page.getByRole('button', { name: 'Add Props' }).click();
  const row = page.getByRole('textbox').last();
  await expect(row).toBeFocused();
  await page.keyboard.insertText('Answer');
  const reset = page.getByRole('button', { name: 'Reset' });
  await expect(reset).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(reset).toHaveCount(0);
  await row.fill('Discard me');
  await reset.click();
  await expect(row).toHaveValue('Answer');
});

test('Tab moves the ring between check marks and pointer focus hides it', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=Checkbox');
  const boxes = page.getByRole('checkbox');
  await expect(boxes.first()).toBeVisible();
  const rings = () =>
    boxes.evaluateAll((elements) =>
      elements.map((box) =>
        [box, ...box.querySelectorAll('*')]
          .filter((el) => getComputedStyle(el).outlineWidth === '2px')
          .map((el) => {
            const { width, height } = el.getBoundingClientRect();
            return width === height && width < box.getBoundingClientRect().width;
          }),
      ),
    );
  await page.keyboard.press('Tab');
  await expect.poll(rings).toEqual([[true], [], []]);
  await page.keyboard.press('Tab');
  await expect.poll(rings).toEqual([[], [true], []]);
  await boxes.first().click();
  await expect.poll(rings).toEqual([[], [], []]);
});

test('Segmented separates the keyboard cursor from the pressed segment', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=Segmented');
  const overview = page.getByRole('button', { name: 'Overview' });
  const activity = page.getByRole('button', { name: 'Activity' });
  await expect(activity).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Tab');
  await expect(overview).toBeFocused();
  await expect(activity).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Enter');
  await expect(overview).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(activity).toBeFocused();
  await expect(overview).toHaveAttribute('aria-pressed', 'true');
});

test('conflicts and invalid keys preserve a shortcut until it is reset or cleared', async ({
  page,
}) => {
  await page.goto('/nsh-preview/preview.html?component=HotkeyInput');
  const record = async (key: string) => {
    await page.getByRole('button').first().click();
    await page.keyboard.press(key);
  };
  const cap = page.getByText('K', { exact: true });
  await record('Control+Shift+k');
  await expect(cap).toBeVisible();
  await record('Control+s');
  await expect(page.getByText('Already assigned').first()).toBeVisible();
  await expect(cap).toBeVisible();
  await record('j');
  await expect(page.getByText(/Shortcut must include a modifier/)).toBeVisible();
  await expect(cap).toBeVisible();
  await page.getByRole('button', { name: 'Reset to default' }).click();
  await expect(cap).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await record('Control+Shift+k');
  await page.getByRole('button', { name: 'Clear binding' }).click();
  await expect(page.getByText('Cleared').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Press keys to record shortcut' })).toBeVisible();
});
