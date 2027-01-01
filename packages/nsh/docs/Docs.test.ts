import { expect, type LayoutTreeNode, open, test } from 'nsh/test';

const desktop = () =>
  open('./App.tsx', {
    width: 1140,
    height: 890,
    colorScheme: 'light',
    reducedMotion: true,
    locale: 'en-US',
  });

test('A live example retains state on a theme change and can be restarted independently', async () => {
  const app = await desktop();
  await app.press('id:preview >> role:button[Add item]');
  await app.press('Dark mode');
  expect(app.texts()).toContain('4 items');
  await app.press('id:reset');
  expect(app.texts()).toContain('3 items');
  const height = app.layout('id:source')!.height;
  await app.press('role:button[Expand]');
  expect(app.layout('id:source')!.height).toBeGreaterThan(height);
  await app.press('role:button[Collapse]');
  expect(app.layout('id:source')!.height).toBe(height);
});

test('Filtering the sidebar and copying code follows the selected example', async () => {
  const app = await desktop();
  await app.type('id:search', 'noSuchComponent');
  expect(app.texts()).toContain('No components found');
  await app.press('Clear filter');
  await app.type('id:search', 'chatlist');
  await app.press('id:nav-ChatList');
  expect(app.texts()).toContain('What are we building?');
  await app.press('id:copy');
  expect(app.clipboard()).toContain("from 'lobe-ui/chat'");
  expect(app.clipboard()).toContain('<ChatList');
  expect(app.clipboard()).toContain('What are we building?');
  await app.press('Clear search');
  await app.press('id:nav-Button');
  await app.press('id:copy');
  expect(app.clipboard()).toContain('Add item');
});

test('Submitting an exact component name wins over partial matches', async () => {
  const app = await desktop();
  await app.type('id:search', 'Input');
  await app.submit('id:search');
  expect(app.accessibility('id:heading')?.name).toBe('Input');
  await app.type('label:Project name', ' Kit');
  expect(app.texts()).toContain('11 / 32');
});

test('Icon actions keep their name and selected state as the hit area changes', async () => {
  const app = await desktop();
  await app.press('id:nav-ActionIcon');
  const button = 'id:preview >> role:button[Bookmark]';
  const selected = 'id:preview >> role:button[Remove bookmark]';
  await app.press('Small');
  const small = app.layout(button)!.height;
  await app.press(button);
  await app.press('Large');
  expect(app.layout(selected)!.height).toBeGreaterThan(small);
  expect(app.accessibility(selected)?.selected).toBe(true);
  expect(app.enabled('id:preview >> role:button[Delete]')).toBe(false);
  await app.press(selected);
  expect(app.texts()).toContain('Save for later');
});

test('Revealing and hiding a password preserves the input value', async () => {
  const app = await desktop();
  await app.type('id:search', 'InputPassword');
  await app.submit('id:search');
  const input = 'id:preview >> label:Password';
  await app.press('role:button[Show password]');
  expect(app.value(input)).toBe('sample-only');
  await app.press('role:button[Hide password]');
  expect(app.shows('role:button[Show password]')).toBe(true);
});

test('Adjacent pages start at the top with their own previews', async () => {
  const app = await desktop();
  await app.scroll('id:article', 1800);
  const next = app.accessibility('id:next')!.name;
  await app.press('id:next');
  expect(app.accessibility('id:heading')?.name).toBe(next);
  expect(app.layout('id:heading')!.y).toBeGreaterThan(60);
  await app.scroll('id:article', 1800);
  await app.press('id:previous');
  expect(app.texts()).toContain('3 items');
});

test('A small window switches between the component list and the selected page', async () => {
  const app = await open('./App.tsx', { width: 410, height: 830, reducedMotion: true });
  await app.press('Components');
  await app.press('id:nav-ActionIcon');
  expect(app.shows('id:search')).toBe(false);
  await app.press('Bookmark');
  expect(app.texts()).toContain('Bookmarked');
});

function links(nodes: LayoutTreeNode[]): string[] {
  return nodes.flatMap((node) =>
    node.testID?.startsWith('nav-') ? [node.testID] : links(node.children),
  );
}

test('Every sidebar item opens a working preview and its own source', async () => {
  const app = await desktop();
  const items = links(app.layoutTree());
  expect(items.length).toBeGreaterThan(0);
  for (const id of items) {
    const name = id.slice(4);
    const y = app.layout('id:' + id)!.y;
    if (y > 820) await app.scroll('id:sidebar', 560);
    await app.press('id:' + id);
    expect(app.accessibility('id:heading')?.name).toBe(name);
    expect(app.layout('id:preview')!.height).toBeGreaterThan(0);
    expect(app.value('id:source')).toContain('<' + name);
  }
}, 120000);

test('Resizing the last page clamps the page and updates the result range', async () => {
  const app = await desktop();
  await app.type('id:search', 'Pagination');
  await app.submit('id:search');
  await app.press('id:preview >> role:button[8]');
  expect(app.texts()).toContain('Results 71–78 of 78');
  await app.press('id:preview >> label:Page size');
  await app.press('20 / page');
  expect(app.texts()).toContain('Results 61–78 of 78');
  await app.press('id:preview >> label:Previous page');
  expect(app.texts()).toContain('Results 41–60 of 78');
});

test('The chat overflow menu dispatches an action and closes', async () => {
  const app = await desktop();
  await app.type('id:search', 'ChatActionsBar');
  await app.submit('id:search');
  await app.press('id:preview >> label:More actions');
  await app.press('role:menuitem[Copy]');
  expect(app.texts()).toContain('Last action · copy');
  expect(app.shows('role:menuitem[Delete]')).toBe(false);
});

test('Sending a chat request exposes the stop action until cancellation', async () => {
  const app = await desktop();
  await app.type('id:search', 'ChatSendButton');
  await app.submit('id:search');
  await app.press('id:preview >> role:button[Send]');
  expect(app.texts()).toContain('Generating…');
  await app.press('id:preview >> role:button[Stop]');
  expect(app.texts()).toContain('Ready');
});

test('The message dialog expands, closes and opens at its original size', async () => {
  const app = await desktop();
  await app.type('id:search', 'MessageModal');
  await app.submit('id:search');
  await app.press('id:preview >> role:button[View reply]');
  const close = 'role:button[Close]';
  const initial = app.layout(close)!.x;
  expect(app.layout('role:button[Edit]')!.y - app.layout(close)!.y).toBeGreaterThan(400);
  await app.press('role:button[Full screen]');
  expect(app.layout(close)!.x).toBeGreaterThan(initial);
  await app.press('role:button[Close]');
  await app.press('id:preview >> role:button[View reply]');
  expect(app.layout(close)!.x).toBe(initial);
});

test('Arrow keys change the selected view after a pointer selection', async () => {
  const app = await desktop();
  await app.type('id:search', 'ButtonGroup');
  await app.submit('id:search');
  await app.press('id:preview >> role:radio[Month]');
  expect(app.texts()).toContain('Views this month');
  await app.keyboard.press('left');
  expect(app.texts()).toContain('Views this week');
  await app.keyboard.press('right');
  expect(app.texts()).toContain('Views this month');
});

test('Selecting a folder by title keeps its children available', async () => {
  const app = await desktop();
  await app.type('id:search', 'Tree');
  await app.submit('id:search');
  await app.press('id:preview >> text:src');
  expect(app.texts()).toContain('App.tsx');
  await app.press('id:preview >> text:theme.ts');
  expect(app.texts().filter((text) => text === 'theme.ts').length).toBe(2);
});

test('Cancelling a message edit discards the draft before reopening the editor', async () => {
  const app = await desktop();
  await app.type('id:search', 'MessageModal');
  await app.submit('id:search');
  await app.press('id:preview >> role:button[View reply]');
  await app.press('role:button[Edit]');
  await app.type('text:Welcome to the docs.', 'discard');
  await app.press('role:button[Cancel]');
  await app.press('role:button[Edit]');
  expect(app.value('text:Welcome to the docs.')).toBe('Welcome to the docs.');
  await app.type('text:Welcome to the docs.', ' saved');
  await app.press('role:button[Confirm]');
  await app.press('role:button[Close]');
  expect(app.texts()).toContain('Welcome to the docs. saved');
});

test('An edited message can be reset before committing and after submitting', async () => {
  const app = await desktop();
  await app.type('id:search', 'EditableMessageList');
  await app.submit('id:search');
  const input = 'id:preview >> text:Write a release note.';
  await app.type(input, ' draft');
  await app.press('id:preview >> role:button[Reset]');
  expect(app.value(input)).toBe('Write a release note.');
  await app.type(input, ' committed');
  await app.press('id:preview >> role:button[Submit]');
  const saved = 'id:preview';
  expect(app.value(saved)).toBe('Write a release note. committed');
  await app.type(saved, ' discarded');
  await app.press('id:preview >> role:button[Reset]');
  expect(app.value(saved)).toBe('Write a release note. committed');
});

test('Recording a shortcut shows its keycaps and clearing removes the binding', async () => {
  const app = await desktop();
  await app.type('id:search', 'HotkeyInput');
  await app.submit('id:search');
  await app.press('id:preview >> role:button[Press keys to record shortcut]');
  await app.keyboard.press('ctrl+shift+k');
  expect(app.texts()).toContain('K');
  await app.press('id:preview >> role:button[Clear binding]');
  expect(app.texts()).toContain('Cleared');
  expect(app.shows('id:preview >> role:button[Clear binding]')).toBe(false);
});

test('A pasted verification code replaces the prefilled digits in one field', async () => {
  const app = await desktop();
  await app.type('id:search', 'InputOTP');
  await app.submit('id:search');
  const input = 'id:preview >> label:Verification code';
  expect(app.value(input)).toBe('420');
  await app.paste(input, { text: '１２３ 4-56' });
  expect(app.value(input)).toBe('123456');
  expect(app.texts()).toContain('Code entered');
});
