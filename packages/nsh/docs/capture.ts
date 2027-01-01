import type { App } from 'nsh/test';

import { openState } from '../openStates';

// Images can finish decoding after the first layout. The scroll indicator
// can also still be fading after the initial programmatic scroll.
async function saveStableFrame(app: App, directory: string, name: string, height: number) {
  const path = directory + '/' + name + '-' + Math.ceil(height * 2) + '.png';
  let previous = await app.screenshot();
  for (let attempt = 0; attempt < 5; attempt++) {
    await app.wait(350);
    const next = await app.screenshot(path);
    if (previous.length === next.length && next.every((byte, i) => byte === previous[i])) return;
    previous = next;
  }
  throw new Error(name + ' did not settle for a native capture');
}

// The GPUI host owns the window size. Mount at the top, measure the whole
// example, and keep half-point heights when saving the Retina crop.
export async function capture(
  app: App,
  names: string[],
  directory: string,
  width: number,
  height: number,
) {
  for (const name of names) {
    await app.host.send('preview.component', name);
    await app.waitFor('id:content');
    // Include the second layout of measured controls (grid, inline labels and selection).
    await app.wait(160);
    // The comparison overlaid in docs is inert. Keep automatic input focus
    // and the blinking caret out of the matching native still.
    await app.host.send('preview.blur', true);
    const box = app.layout('id:content');
    if (
      !box ||
      box.hidden ||
      box.clipped ||
      box.x ||
      box.y ||
      box.width !== width ||
      box.height <= 0 ||
      box.height > height
    )
      throw new Error(name + ' does not fit the capture window ' + JSON.stringify(box));
    await saveStableFrame(app, directory, name, box.height);
    if (app.layout('id:content')?.height !== box.height)
      throw new Error(name + ' resized during capture');
  }

  // Popups are painted outside the measured content. Open them with the
  // real pointer action and keep the entire native window, including shadows.
  await app.host.send('preview.center', true);
  for (const name of names) {
    const state = openState(name, width);
    if (!state) continue;
    await app.host.send('preview.component', '');
    await app.host.send('preview.component', name);
    await app.waitFor(state.target);
    await app.wait(160);
    if (state.hover) await app.hover(state.target);
    else await app.press(state.target);
    await app.waitFor(state.visible);
    await app.wait(300);
    await saveStableFrame(app, directory, name + '.open', height);
    const box = app.layout(state.visible);
    if (
      !box ||
      box.hidden ||
      box.clipped ||
      box.x < 0 ||
      box.y < 0 ||
      box.x + box.width > width ||
      box.y + box.height > height
    )
      throw new Error(name + ' overlay is outside the capture window ' + JSON.stringify(box));
    await app.keyboard.press('escape');
  }
}
