import { expect, open, test } from 'nsh/test';

const gallery = () =>
  open('./App.tsx', { width: 900, height: 720, locale: 'en-US', reducedMotion: true });
test('Changing button size and appearance retains the existing counter', async () => {
  const app = await gallery();
  const background = app.viewStyle('id:gallery')?.backgroundColor;
  const height = app.layout('id:add')!.height;
  await app.press('Add');
  await app.press('Large');
  expect(app.layout('id:add')!.height).toBeGreaterThan(height);
  await app.press('Dark mode');
  expect(app.viewStyle('id:gallery')?.backgroundColor).not.toBe(background);
  expect(app.texts()).toContain('Count 1');
  expect(app.enabled('role:button[Saving]')).toBe(false);
});

test('Form values flow into review', async () => {
  const app = await gallery();
  await app.type('id:project', 'Orchid');
  await app.press('Normal');
  await app.press('High');
  await app.press('Review');
  expect(app.texts()).toContain('Orchid · High priority');
});

test('Cancellation preserves the counter and confirmation increments it once', async () => {
  const app = await gallery();
  await app.press('Review');
  await app.press('Cancel');
  expect(app.texts()).toContain('Count 0');
  await app.press('Review');
  await app.press('Create');
  expect(app.texts()).toContain('Count 1');
});

test('Turning off notifications disables the dependent controls without losing selections', async () => {
  const app = await gallery();
  await app.press('Email');
  await app.press('Weekly');
  await app.press('Notifications');
  expect(app.texts()).toContain('Paused');
  expect(app.enabled('role:checkbox[Email]')).toBe(false);
  await app.press('Notifications');
  expect(app.accessibility('role:checkbox[Email]')?.checked).toBe('true');
  expect(app.accessibility('role:radio[Weekly]')?.checked).toBe('true');
});

test('Display tab supports independent disclosure panels and tag removal', async () => {
  const app = await gallery();
  await app.press('Display');
  expect(app.texts()).toContain('99+');
  await app.press('How does the gallery render?');
  await app.press('Where do the colors come from?');
  expect(app.texts()).toContain('NSH renders this window with GPUI.');
  expect(app.texts()).toContain('Both themes use the Lobe UI palette.');
  await app.press('role:button[Remove]');
  expect(app.texts()).toContain('Restore tag');
});

test('Chat appends and clears a draft and ignores a second empty submission', async () => {
  const app = await gallery();
  await app.press('Chat');
  await app.type('id:draft', 'A local message');
  await app.press('role:button[Send]');
  expect(app.value('id:draft')).toBe('');
  await app.press('role:button[Send]');
  expect(app.texts().filter((t) => t === 'A local message').length).toBe(1);
});

test('The table cycles through ascending, descending and original order', async () => {
  const app = await gallery();
  await app.press('Data & code');
  const files = () =>
    app
      .accessibility('role:grid')!
      .children.filter((r) => r.children[0]?.role === 'cell')
      .map((r) => r.children[0].name);
  const original = files();
  await app.press('Lines');
  expect(files()).toEqual(['theme.ts', 'Input.tsx', 'Button.tsx']);
  await app.press('Lines');
  expect(files()).toEqual(['Button.tsx', 'Input.tsx', 'theme.ts']);
  await app.press('Lines');
  expect(files()).toEqual(original);
});

test('Collapsing a folder hides children and reverting updates editor and diff', async () => {
  const app = await gallery();
  await app.press('Data & code');
  expect(app.shows('role:treeitem[Button.tsx]')).toBe(true);
  // The title selects the folder. Press its disclosure arrow to collapse it.
  const folder = 'role:treeitem[src]';
  await app.press(folder, { position: { x: 13, y: app.layout(folder)!.height / 2 } });
  expect(app.shows('role:treeitem[Button.tsx]')).toBe(false);
  await app.press('Split');
  expect(app.texts()).toContain('const size = 14;');
  await app.press('Revert');
  expect(app.texts()).not.toContain('const size = 14;');
  expect(app.texts()).toContain('const size = 12;');
});

test('Filtering files only affects the tree and clearing the filter restores its rows', async () => {
  const app = await gallery();
  await app.press('Data & code');
  await app.type('id:files-filter', 'theme');
  expect(app.shows('role:treeitem[Input.tsx]')).toBe(false);
  expect(app.shows('role:treeitem[theme.ts]')).toBe(true);
  await app.press('role:button[Clear search]');
  expect(app.value('id:files-filter')).toBe('');
  expect(app.shows('role:button[Clear search]')).toBe(false);
  expect(app.shows('role:treeitem[Input.tsx]')).toBe(true);
});

test('A low rating reveals the feedback prompt and updates the formatted statistic', async () => {
  const app = await gallery();
  await app.press('Display');
  expect(app.texts()).toContain('1,250');
  const rating = 'label:Rating';
  const { width, height } = app.layout(rating)!;
  await app.press(rating, { position: { x: width * 0.28, y: height / 2 } });
  expect(app.texts()).toContain('2.0');
  expect(app.texts()).toContain('What could we improve?');
  await app.keyboard.press('end');
  expect(app.texts()).toContain('5.0');
  await app.keyboard.press('left');
  expect(app.texts()).toContain('4.0');
  await app.keyboard.press('home');
  expect(app.texts()).toContain('0.0');
});

test('Cancelling an edit discards a draft and saving updates the reply', async () => {
  const app = await gallery();
  await app.press('Chat');
  await app.press('View reply');
  await app.press('Edit');
  await app.clear('id:reply');
  await app.type('id:reply', 'Not saved');
  await app.press('Cancel');
  expect(app.texts()).not.toContain('Not saved');
  await app.press('Edit');
  await app.clear('id:reply');
  await app.type('id:reply', 'Saved reply');
  await app.press('Save');
  await app.press('Close');
  expect(app.texts()).toContain('Saved reply');
});

test('Controlled message editing starts with the current reply and preserves typing', async () => {
  const app = await open('./Behavior.tsx', { reducedMotion: true, locale: 'en-US' });
  await app.host.send('reply.value', 'Latest');
  await app.host.send('reply.edit', true);
  expect(app.value('id:reply')).toBe('Latest');
  await app.clear('id:reply');
  await app.type('id:reply', 'My draft');
  await app.host.send('reply.value', 'Incoming');
  expect(app.value('id:reply')).toBe('My draft');
  await app.press('Confirm');
  expect(app.texts()).toContain('My draft');
  await app.host.send('reply.value', 'Next');
  await app.host.send('reply.edit', true);
  expect(app.value('id:reply')).toBe('Next');
});

test('A controlled checkbox only requests changes and a loading button ignores presses', async () => {
  const app = await open('./Behavior.tsx', { reducedMotion: true, locale: 'en-US' });
  expect(app.accessibility('role:button[Publish]')?.busy).toBe(true);
  await expect(app.press('Publish')).rejects.toMatchObject({ code: 'ERR_NSH_TEST_DISABLED' });
  await app.press('Controlled');
  expect(app.texts()).toContain('Requested true');
  expect(app.accessibility('role:checkbox[Controlled]')?.checked).toBe('false');
  await app.press('Stop');
  await app.press('Publish');
  expect(app.texts()).toContain('Calls 1');
  await app.press('role:button[Edit]');
  expect(app.texts()).toContain('edit');
});

test('Chinese message controls alternate roles and remove only the selected row', async () => {
  const app = await open('./Behavior.tsx', { reducedMotion: true, locale: 'zh-CN' });
  await app.press('添加属性');
  await app.press('添加属性');
  expect(app.texts()).toContain('user, assistant');
  await app.press('role:button[删除] >> nth=0');
  expect(app.texts()).toContain('assistant');
});
