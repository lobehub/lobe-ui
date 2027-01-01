import { expect, test } from '@playwright/test';

test.use({
  baseURL: process.env.NSH_DOCS_URL ?? 'http://localhost:5173',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  reducedMotion: 'no-preference',
  viewport: { width: 390, height: 844 },
});

test('Select opens on mouse down and stays open through release and selection', async ({
  page,
}) => {
  await page.goto('/nsh-preview/preview.html?component=Select');
  const trigger = page.getByRole('combobox');
  const list = page.getByRole('listbox');
  await trigger.hover();
  await page.mouse.down();
  await expect(list).toBeVisible();
  await page.mouse.up();
  await page.getByRole('option', { name: 'Swift' }).click();
  await expect(list).toBeHidden();
  await expect(page.getByText('Selected · Swift').first()).toBeVisible();
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(list).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('hover transfers to the popover and leaving dismisses it without a click', async ({
  page,
}) => {
  await page.goto('/nsh-preview/preview.html?component=Popover');
  const button = page.getByRole('button', { name: 'Workspace details' });
  const panel = page.getByText('Personal workspace', { exact: true }).first();
  await button.hover();
  await expect(panel).toBeVisible();
  await panel.hover();
  // Stay over the content beyond the leave delay. Closing on trigger leave
  // alone would prevent interaction with the popup.
  await page.waitForTimeout(240);
  await expect(panel).toBeVisible();
  await page.mouse.move(1, 1);
  await expect(panel).toBeHidden();
  await button.hover();
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
});

test('a disabled control ignores a real press and re-enabling restores its action', async ({
  page,
}) => {
  await page.goto('/nsh-preview/preview.html?component=Button');
  const disabled = page.getByRole('switch', { name: 'Disabled' });
  const primary = page.getByRole('button', { name: 'primary', exact: true });
  await disabled.click();
  await expect(primary).toBeDisabled();
  const rect = (await primary.boundingBox())!;
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(210);
  expect(await primary.boundingBox()).toEqual(rect);
  await page.mouse.up();
  await expect(page.getByText('Last action · primary')).toHaveCount(0);
  await disabled.click();
  await primary.click();
  await expect(page.getByText('Last action · primary', { exact: true }).first()).toBeVisible();
});

test('switch descriptions are inert and disabled tracks keep their checked state', async ({
  page,
}) => {
  await page.goto('/nsh-preview/preview.html?component=Switch');
  const enabled = page.getByRole('switch', { name: 'Notifications' });
  const sound = page.getByRole('switch', { name: 'Play sound' });
  await page.getByText('Receive updates on this device', { exact: true }).first().click();
  await expect(enabled).toBeChecked();
  await page.getByText('Notifications', { exact: true }).first().click();
  await expect(sound).toBeDisabled();
  await sound.click({ force: true });
  await expect(sound).toBeChecked();
  await enabled.click();
  await expect(sound).toBeEnabled();
});

for (const reduced of [false, true]) {
  test(
    'dialog entrance and exit ' + (reduced ? 'skip motion' : 'both interpolate the panel scale'),
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      await page.goto('/nsh/modal', { waitUntil: 'domcontentloaded' });
      const frame = page.frameLocator('[data-nsh-preview] iframe');
      const publish = frame.getByRole('button', { name: 'Publish changes', exact: true });
      await expect(publish).toBeVisible();
      const trace = await frame.locator('body').evaluateHandle((body) => {
        const values: number[] = [];
        let handle = 0;
        const tick = () => {
          const title = Array.from(body.querySelectorAll('span')).find(
            (e) => e.textContent === 'Publish changes?',
          );
          for (let n: HTMLElement | null = title ?? null; n && n !== body; n = n.parentElement) {
            const style = getComputedStyle(n);
            if (style.transform !== 'none' && n.offsetWidth > 200) {
              values.push(new DOMMatrix(style.transform).a);
              break;
            }
          }
          handle = requestAnimationFrame(tick);
        };
        tick();
        return { values, stop: () => cancelAnimationFrame(handle) };
      });
      await publish.click();
      const dialog = frame.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(frame.getByRole('button', { name: 'Cancel' })).toBeVisible();
      await page.waitForTimeout(360);
      const opening = await trace.evaluate((t) => t.values.splice(0));
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog:modal')).toHaveCount(0);
      const closing = await trace.evaluate((t) => {
        t.stop();
        return t.values;
      });
      for (const scales of [opening, closing]) {
        expect(scales.some((v) => v > 0.97 && v < 0.9999)).toBe(!reduced);
      }
      await expect(publish).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(dialog).toBeVisible();
      // The parent promotes the frame after receiving the dialog event.
      // Verify the click lands on the full-page backdrop, not the article.
      await expect
        .poll(async () => (await dialog.boundingBox())?.height)
        .toBe(page.viewportSize()!.height);
      await page.mouse.click(6, 6);
      await expect(page.locator('dialog:modal')).toHaveCount(0);
    },
  );
}

test('PatchDiff toggles from its title or keyboard button while counts stay inert', async ({
  page,
}) => {
  await page.goto('/nsh-preview/preview.html?component=PatchDiff');
  const toggle = page.getByRole('button', { name: 'settings.ts', exact: true });
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.getByText('+1', { exact: true }).first().click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.getByText('settings.ts', { exact: true }).first().click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
});

test('TokenTag hover shows the updated remaining count after a slider step', async ({ page }) => {
  await page.goto('/nsh-preview/preview.html?component=TokenTag');
  const ring = page.getByRole('button');
  await expect(ring).toHaveAccessibleName('Remained 2,048');
  await page.getByRole('slider').press('ArrowRight');
  await expect(ring).toHaveAccessibleName('Remained 1,920');
  await ring.hover();
  const tooltip = page.getByText('Remained 1,920', { exact: true }).first();
  await expect(tooltip).toBeVisible();
  await page.mouse.move(1, 1);
  await expect(tooltip).toBeHidden();
});

test('OTP edits the clicked digit, keeps its suffix and accepts a whole pasted code', async ({
  page,
}) => {
  await page.goto('/nsh-preview/preview.html?component=InputOTP');
  const code = page.getByLabel('Verification code');
  await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
  const box = (await code.boundingBox())!;
  const clickDigit = (i: number) =>
    code.click({
      position: { x: ((box.width - box.height) * i) / 5 + box.height / 2, y: box.height / 2 },
    });
  await clickDigit(2);
  await page.keyboard.press('9');
  await expect(code).toHaveValue('429');
  await clickDigit(0);
  await page.keyboard.press('x');
  await expect(code).toHaveValue('429');
  await page.keyboard.press('8');
  await expect(code).toHaveValue('829');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Backspace');
  await expect(code).toHaveValue('82');
  await page.keyboard.press('Delete');
  await expect(code).toHaveValue('8');
  await code.evaluate((input) => {
    const data = new DataTransfer();
    data.setData('text/plain', '１２３ 4-56');
    input.dispatchEvent(
      new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }),
    );
  });
  await expect(code).toHaveValue('123456');
  await expect(page.getByText('Code entered', { exact: true }).first()).toBeVisible();
  await page.keyboard.press('7');
  await expect(code).toHaveValue('123457');
});
