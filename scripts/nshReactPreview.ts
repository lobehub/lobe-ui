import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium, type Locator, type Page } from '@playwright/test';

import { captureHeight as height, captureWidths, openState } from '../packages/nsh/openStates';

const root = fileURLToPath(new URL('../', import.meta.url));
export const imageDirectory = path.join(root, 'public/nsh-gpui');
const examples = readdirSync(path.join(root, 'docs/nsh/react'))
  .filter((file) => file.endsWith('.tsx'))
  .map((file) => path.basename(file, '.tsx'))
  .sort();
const baseURL = process.env.NSH_DOCS_URL ?? 'http://localhost:5173';
const { origin } = new URL(baseURL);
const text = (selector: string) => selector.replace(/^role:\w+\[(.+)\]$/, '$1');

interface Preview {
  height: number;
  id: string;
  open: boolean;
  page: Page;
  png: Buffer;
  width: number;
}

function trigger(example: Locator, name: string, target: string) {
  if (name === 'ChatActionsBar') return example.getByRole('button').last();
  if (target.startsWith('role:combobox')) return example.getByRole('combobox');
  return example.getByText(text(target), { exact: true }).filter({ visible: true }).first();
}

// Isolate the stage, leaving the example and its portals inside their theme provider.
const previewStyle = `
  html { overflow: hidden !important }
  body *:has(.nsh-preview-stage) {
    transform: none !important; filter: none !important; contain: none !important;
    container-type: normal !important; backdrop-filter: none !important;
    overflow: visible !important; position: static !important; display: block !important;
    padding: 0 !important; margin: 0 !important; border: 0 !important;
  }
  body *:has(.nsh-preview-stage) > :not(:has(.nsh-preview-stage), .nsh-preview-stage, #lobe-ui-theme-app) {
    display: none !important;
  }
  .nsh-preview-stage {
    position: fixed; inset: 0; min-height: 0 !important;
    width: 100vw; height: 100vh; border-radius: 0;
  }
`;

export async function compareFrame(
  page: Page,
  png: Buffer,
  baseline: Buffer,
  format: 'webp' | 'png',
  width: number,
  height: number,
) {
  return page.evaluate(
    async ({ sources, cssWidth, cssHeight }) => {
      const [actual, reference] = await Promise.all(
        sources.map(async (src) => {
          const img = new Image();
          img.src = src;
          await img.decode();
          return img;
        }),
      );
      const w = cssWidth * 2;
      const h = Math.max(reference.naturalHeight, Math.ceil(cssHeight * 2));
      if (actual.naturalWidth !== w || reference.naturalWidth !== w || h > actual.naturalHeight)
        throw new Error('Unexpected image dimensions for the 2× comparison');
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      const [a, b] = [actual, reference].map((img) => {
        // Extend shorter frames with their own top-left background pixel.
        ctx.drawImage(img, 0, 0, 1, 1, 0, 0, w, h);
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, w, h).data;
      });
      let changed = 0;
      let peak = 0;
      for (let i = 0; i < a.length; i += 4) {
        const delta = Math.max(
          Math.abs(a[i] - b[i]),
          Math.abs(a[i + 1] - b[i + 1]),
          Math.abs(a[i + 2] - b[i + 2]),
        );
        peak = Math.max(peak, delta);
        if (delta > 32) changed++;
      }
      return {
        peak,
        changed,
        heightDelta: reference.naturalHeight / 2 - cssHeight,
        pixels: w * h,
      };
    },
    {
      cssHeight: height,
      cssWidth: width,
      sources: [
        'data:image/png;base64,' + png.toString('base64'),
        'data:image/' + format + ';base64,' + baseline.toString('base64'),
      ],
    },
  );
}

async function stableFrame(page: Page, id: string, width: number) {
  const frame = () => page.screenshot({ animations: 'disabled', caret: 'hide' });
  let previous = await frame();
  // At 2×, icons in tags and action menus can take over two seconds to settle.
  for (let attempt = 0; attempt < 12; attempt++) {
    await page.waitForTimeout(350);
    const current = await frame();
    // Chrome's translucent avatars and shadows vary by up to three RGB
    // levels at rest. Keep the second frame's pixels unchanged.
    if (
      current.equals(previous) ||
      (await compareFrame(page, current, previous, 'png', width, height)).peak <= 3
    )
      return current;
    previous = current;
  }
  throw new Error('Unstable React preview for ' + id);
}

async function visitExample(
  page: Page,
  name: string,
  width: number,
  colorScheme: 'dark' | 'light',
  states: 'overlays' | 'all',
  visit: (preview: Preview) => Promise<void> | void,
) {
  const state = openState(name, width);
  if (!state && states === 'overlays') return;
  const id = name + '/' + width + '-' + colorScheme;
  const slug = name.replaceAll(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase();
  await page.goto('/nsh/' + slug, { waitUntil: 'domcontentloaded' });
  const card = page.locator('[data-nsh-preview="' + name + '"]');
  await card.locator('iframe[src]').waitFor();
  await card.getByRole('button', { name: 'React', exact: true }).click();
  const example = card.locator('[data-react-preview]');
  await example.waitFor();
  await page.waitForFunction(
    (scheme) => document.documentElement.dataset.theme === scheme,
    colorScheme,
  );
  await page.mouse.move(0, 0);
  await page.addStyleTag({ content: previewStyle });
  await page.evaluate(() => document.fonts.ready);
  // Diff headers load the file type icon from the configured asset host.
  // A missing image placeholder can also produce two identical frames.
  await example.locator('img').evaluateAll(async (images) => {
    await Promise.all(
      images.map(async (image) => {
        if (!(image instanceof HTMLImageElement)) return;
        try {
          await image.decode();
        } catch {
          throw new Error('Could not decode preview image ' + image.src);
        }
      }),
    );
  });
  if (states === 'all') {
    await example.evaluate((node) => {
      const active = document.activeElement;
      if (active instanceof HTMLElement && node.contains(active)) active.blur();
      node.style.alignSelf = 'start';
    });
    const png = await stableFrame(page, id, width);
    const rect = await example.boundingBox();
    if (!rect || rect.x || rect.y || rect.width !== width || rect.height > height)
      throw new Error('Unexpected React bounds for ' + id + ' ' + JSON.stringify(rect));
    await visit({ page, id, width, height: rect.height, png, open: false });
    if (state) await example.evaluate((node) => node.style.removeProperty('align-self'));
  }
  if (!state) return;
  const box = await example.boundingBox();
  if (!box || box.width !== width || Math.abs(box.y + box.height / 2 - height / 2) > 0.5)
    throw new Error('Unexpected preview bounds for ' + name + ' ' + JSON.stringify(box));
  const target = trigger(example, name, state.target);
  if (state.hover) await target.hover();
  else await target.click();
  await page
    .getByText(text(state.visible), { exact: true })
    .filter({ visible: true })
    .first()
    .waitFor();
  await visit({
    page,
    id,
    width,
    height,
    open: true,
    png: await stableFrame(page, id + '-open', width),
  });
}

export async function captureReact(
  selected: string[],
  states: 'overlays' | 'all',
  visit: (preview: Preview) => Promise<void> | void,
) {
  for (const name of selected)
    if (!examples.includes(name)) throw new Error('Unknown React example ' + name);
  const names = selected.length ? [...new Set(selected)] : examples;
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL ?? 'chrome' });
  try {
    await Promise.all(
      captureWidths.map(async (width) => {
        for (const colorScheme of ['light', 'dark'] as const) {
          const page = await browser.newPage({
            baseURL,
            colorScheme,
            deviceScaleFactor: 2,
            locale: 'en-US',
            reducedMotion: 'reduce',
            viewport: { width, height },
          });
          // Preserve CDN icons and fonts while skipping third-party scripts.
          await page.route(
            (url) => url.origin !== origin,
            (route) =>
              ['font', 'image'].includes(route.request().resourceType())
                ? route.continue()
                : route.abort(),
          );
          for (const name of names) {
            await visitExample(page, name, width, colorScheme, states, visit);
          }
          await page.close();
          console.info('Captured React previews at ' + width + 'px in ' + colorScheme + ' mode.');
        }
      }),
    );
  } finally {
    await browser.close();
  }
}
