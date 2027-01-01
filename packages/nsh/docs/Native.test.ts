import { type App, expect, open, test } from 'nsh/test';

function preview(component: string, width = 356, reducedMotion = true) {
  return open('./Native.tsx', {
    colorScheme: 'light',
    height: 520,
    host: { params: { component } },
    locale: 'en-US',
    platform: 'macos',
    reducedMotion,
    width,
  });
}

function inWindow(app: App, selector: string, width: number) {
  const box = app.layout(selector)!;
  expect(box.hidden).toBe(false);
  expect(box.clipped).toBe(false);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(width);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(520);
}

test('Button accepts one press, disables at zero and keeps a single Tab stop for sizes', async () => {
  const app = await preview('Button', 356, false);
  const add = 'role:button[Add item]';
  await app.hover(add);
  expect(app.texts()).toContain('3 items');
  await app.press(add);
  expect(app.texts()).toContain('4 items');
  await app.keyboard.press('enter');
  expect(app.texts()).toContain('5 items');
  await app.press('role:button[Small]');
  await app.keyboard.press('tab');
  await app.keyboard.press('enter');
  expect(app.texts()).toContain('6 items');
  await app.press('Reset');
  expect(app.enabled('role:button[Remove]')).toBe(false);
  await app.press('role:switch[Disabled]');
  expect(app.enabled('role:button[primary]')).toBe(false);
  await app.press('role:switch[Disabled]');
  await app.press('role:button[primary]');
  expect(app.texts()).toContain('Last action · primary');
}, 60000);

test('Segmented keeps the selection while the keyboard moves after a mouse click', async () => {
  const app = await preview('Segmented', 356, false);
  await app.press('role:button[Members]');
  await app.keyboard.press('left');
  expect(app.accessibility('role:button[Members]')?.pressed).toBe('true');
  await app.keyboard.press('enter');
  expect(app.texts()).toContain('Current view · Activity');
  await app.keyboard.press('home');
  await app.keyboard.press('space');
  expect(app.texts()).toContain('Current view · Overview');
  await app.keyboard.press('end');
  await app.keyboard.press('enter');
  expect(app.texts()).toContain('Current view · Members');
});

test('Tabs only swaps panels on activation and keeps the disabled tab inactive', async () => {
  const app = await preview('Tabs');
  await app.press('role:tab[Security]');
  expect(app.enabled('role:tab[Team]')).toBe(false);
  await app.keyboard.press('left');
  expect(app.texts()).toContain('Review active sessions.');
  await app.keyboard.press('enter');
  expect(app.texts()).toContain('Manage your public profile.');
  await app.keyboard.press('right');
  await app.keyboard.press('space');
  expect(app.texts()).toContain('Review active sessions.');
  await app.keyboard.press('right');
  await app.keyboard.press('enter');
  expect(app.texts()).toContain('Review active sessions.');
  await app.keyboard.press('right');
  await app.keyboard.press('enter');
  expect(app.texts()).toContain('Manage your public profile.');
});

test('The slider steps from its current value and the keyboard reaches both limits', async () => {
  const app = await preview('Slider');
  await app.keyboard.press('tab');
  await app.keyboard.press('right');
  expect(app.texts()).toContain('Playing at 70%');
  await app.keyboard.press('end');
  expect(app.texts()).toContain('Playing at 100%');
  await app.keyboard.press('home');
  expect(app.texts()).toContain('Muted');
});

test('Clearing a search keeps the next keystroke in the field', async () => {
  const app = await preview('SearchBar');
  await app.type('id:content', 'app');
  expect(app.texts()).toContain('App.tsx');
  await app.press('role:button[Clear search]');
  expect(app.texts()).toContain('App.tsx · styles.ts · README.md');
  await app.keyboard.press('d');
  expect(app.texts()).toContain('README.md');
});

test('Clicking Show password moves focus to the toggle without editing the password', async () => {
  const app = await preview('InputPassword');
  const field = 'label:Password';
  await app.type(field, '12');
  await app.press('role:button[Show password]');
  await app.keyboard.press('backspace');
  expect(app.value(field)).toBe('sample-only12');
  await app.keyboard.press('enter');
  expect(app.shows('role:button[Show password]')).toBe(true);
});

test('Enter commits the active message without dropping further edits', async () => {
  const app = await preview('EditableMessageList');
  await app.type('id:content', ' saved');
  await app.keyboard.press('enter');
  expect(app.shows('role:button[Reset]')).toBe(false);
  await app.keyboard.press('backspace');
  expect(app.value('id:content')).toBe('Write a release note. save');
  await app.press('role:button[Reset]');
  expect(app.value('id:content')).toBe('Write a release note. saved');
});

test('A narrow message row makes room for its role and keeps Delete reachable while editing', async () => {
  const app = await preview('EditableMessageList', 286);
  await app.press('role:button[Add Props]');
  const output = 'role:combobox[Output]';
  await app.waitFor(output);
  expect(app.layout(output)!.width).toBeGreaterThan(app.layout('role:combobox[Input]')!.width);
  await app.type('text:Please enter sample output content', 'New reply');
  const remove = 'role:button[Delete] >> nth=1';
  inWindow(app, remove, 286);
  await app.press(remove);
  expect(app.shows(output)).toBe(false);
  expect(app.value('id:content')).toBe('Write a release note.');
});

test('A conflicting shortcut preserves the last successful binding until cleared', async () => {
  const app = await preview('HotkeyInput');
  await app.press('role:button[Press keys to record shortcut]');
  await app.keyboard.press('ctrl+shift+k');
  expect(app.texts()).toContain('ctrl+shift+k');
  await app.press('role:button >> nth=0');
  await app.keyboard.press('ctrl+s');
  expect(app.texts()).toContain('Already assigned');
  expect(app.texts()).toContain('K');
  await app.press('role:button[Clear binding]');
  expect(app.shows('This shortcut conflicts with an existing one.')).toBe(false);
  expect(app.texts()).toContain('Cleared');
});

test('Escape returns focus to the actions menu and Enter reopens it', async () => {
  const app = await preview('ChatActionsBar', 286);
  await app.press('role:button[More actions]');
  await app.keyboard.press('down');
  await app.keyboard.press('escape');
  expect(app.shows('role:menuitem[Copy]')).toBe(false);
  expect(app.texts()).toContain('Last action · none');
  await app.keyboard.press('enter');
  await app.waitFor('role:menuitem[Copy]');
  inWindow(app, 'role:menuitem[Copy]', 286);
  await app.keyboard.press('down');
  await app.keyboard.press('enter');
  expect(app.texts()).toContain('Last action · copy');
});

test('A narrow select stays in bounds, commits on Enter and dismisses without changing on Escape', async () => {
  const app = await preview('Select', 286);
  await app.press('role:combobox[Balanced]');
  for (const option of ['Swift', 'Reasoning']) inWindow(app, option, 286);
  await app.keyboard.press('down');
  await app.keyboard.press('enter');
  expect(app.texts()).toContain('Selected · Reasoning');
  await app.press('role:combobox[Reasoning]');
  await app.keyboard.press('up');
  await app.keyboard.press('escape');
  expect(app.shows('Swift')).toBe(false);
  expect(app.texts()).toContain('Selected · Reasoning');
});

test('The popover remains open when crossing into it and Escape closes it', async () => {
  const app = await preview('Popover', 286, false);
  const title = 'Personal workspace';
  await app.hover('Workspace details');
  await app.waitFor(title);
  inWindow(app, 'Only you can access this project.', 286);
  await app.hover(title);
  await app.wait(250);
  expect(app.shows(title)).toBe(true);
  await app.keyboard.press('escape');
  await app.wait(250);
  expect(app.shows(title)).toBe(false);
  await app.hover('Workspace details');
  await app.waitFor(title);
  await app.press('Workspace details');
  await app.wait(250);
  expect(app.shows(title)).toBe(false);
});

test('Escape dismisses the hovered tooltip until the pointer returns', async () => {
  const app = await preview('Tooltip', 286, false);
  const trigger = 'Private project';
  const title = 'Visible only to you';
  await app.hover(trigger);
  await app.waitFor(title);
  await app.keyboard.press('escape');
  await app.wait(500);
  expect(app.shows(title)).toBe(false);
  await app.hover('id:content');
  await app.hover(trigger);
  await app.waitFor(title);
});

test('Cancelling an animated narrow dialog leaves the draft, confirming publishes once', async () => {
  const app = await preview('Modal', 286, false);
  await app.press('Publish changes');
  await app.waitFor('Cancel');
  await app.wait(300);
  inWindow(app, 'role:button[Publish]', 286);
  inWindow(app, 'role:button[Cancel]', 286);
  await app.keyboard.press('escape');
  await app.wait(300);
  expect(app.shows('Cancel')).toBe(false);
  expect(app.texts()).toContain('Draft');
  await app.keyboard.press('enter');
  await app.waitFor('Cancel');
  await app.wait(300);
  await app.press('role:button[Publish]');
  expect(app.texts()).toContain('Published');
});

test('MessageModal uses three quarters of the content height and fills it in full screen', async () => {
  const app = await preview('MessageModal');
  const header = 'role:button[Close]';
  const footer = 'role:button[Edit]';
  await app.press('View reply');
  await app.waitFor(footer);
  const top = app.layout(header)!.y;
  const bottom = app.layout(footer)!.y;
  await app.press('role:button[Full screen]');
  inWindow(app, header, 356);
  inWindow(app, footer, 356);
  // Maximizing removes a margin of one eighth of the viewport at each end.
  const margin = 520 / 8;
  expect(Math.abs(top - app.layout(header)!.y - margin)).toBeLessThan(1);
  expect(Math.abs(app.layout(footer)!.y - bottom - margin)).toBeLessThan(1);
  await app.keyboard.press('escape');
  expect(app.shows(footer)).toBe(false);
  await app.keyboard.press('enter');
  await app.waitFor(footer);
  expect(app.layout(header)!.y).toBe(top);
});

test('Split and unified views can be closed then restored without losing either edit', async () => {
  const app = await preview('CodeDiff', 286);
  const height = () => app.layout('id:content')!.height;
  const unified = height();
  await app.press('Split');
  const split = height();
  expect(split).toBeLessThan(unified);
  await app.press('role:button[theme.ts]');
  expect(height()).toBeLessThan(split);
  await app.press('role:button[theme.ts]');
  expect(height()).toBe(split);
  await app.press('Unified');
  expect(height()).toBe(unified);
});

test('A saved long message reflows, keeps its baseline on cancellation and discards only the new draft', async () => {
  const app = await preview('EditableMessage', 286);
  const edit = 'role:button[Edit message]';
  const initial = app.layout(edit)!.y;
  await app.press(edit);
  const text =
    ' A new **release** builds on macOS and Linux. Run `nsh check` before publishing the app to your team.';
  await app.type('id:content', text);
  await app.press('Confirm');
  expect(app.texts().join(' ')).toContain('before publishing the app');
  const saved = app.layout(edit)!.y;
  expect(saved).toBeGreaterThan(initial);
  inWindow(app, edit, 286);
  await app.press(edit);
  expect(app.value('id:content')).toContain(text);
  await app.type('id:content', ' discard this');
  await app.press('Cancel');
  expect(app.layout(edit)!.y).toBe(saved);
  expect(app.texts().join(' ')).not.toContain('discard this');
});
