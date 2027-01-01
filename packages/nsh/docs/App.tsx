import {
  Block,
  Button,
  CodeEditor,
  Divider,
  Flexbox,
  getToken,
  ScrollArea,
  SearchBar,
  Switch,
  Tag,
  Text,
} from 'lobe-ui';
import { ChevronLeft, ChevronRight, Menu, RotateCcw } from 'lobe-ui/lucide';
import {
  Clipboard,
  colorScheme,
  computed,
  Image,
  mount,
  type ScrollRef,
  setColorScheme,
  signal,
  windowSize,
} from 'nsh';
import { Button as Pressable } from 'nsh/base';

import { pages } from './catalog';
import logo from './logo.png';

type Page = (typeof pages)[number];
interface Navigation {
  page: Page;
  select: (page: Page) => void;
}
const compact = () => windowSize().width < 760;
const categories = [...new Set(pages.map((p) => p.category))];

function Sidebar(props: Navigation) {
  const query = signal('');
  const list = signal<ScrollRef | null>(null);
  const matches = computed(() => {
    const q = query().trim().toLowerCase();
    return pages.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q),
    );
  });
  const clear = () => {
    query.set('');
    list()?.scrollTo({ y: 0 });
  };
  return (
    <Flexbox
      width={compact() ? '100%' : 246}
      style={{
        backgroundColor: getToken().background,
        borderRightWidth: 1,
        borderColor: getToken().fillBorder,
      }}
    >
      <Flexbox gap={20} padding={20}>
        <Flexbox horizontal align="center" gap={10}>
          <Image src={logo} style={{ width: 32, height: 32, borderRadius: 8 }} />
          <Text strong fontSize={20}>
            Lobe UI
          </Text>
          <Tag size="small">NSH</Tag>
        </Flexbox>
        <SearchBar
          placeholder="Search components"
          testID="search"
          value={query()}
          onChange={(v) => {
            query.set(v);
            list()?.scrollTo({ y: 0 });
          }}
          onSearch={(value) => {
            const first =
              matches().find((page) => page.name.toLowerCase() === value.trim().toLowerCase()) ??
              matches()[0];
            if (first) props.select(first);
          }}
        />
      </Flexbox>
      <ScrollArea
        contentStyle={{ paddingHorizontal: 12, paddingBottom: 24 }}
        ref={(view) => list.set(view)}
        testID="sidebar"
      >
        <Each key={(c) => c} of={categories.filter((c) => matches().some((p) => p.category === c))}>
          {(category) => (
            <Flexbox gap={2} style={{ marginBottom: 16 }}>
              <Flexbox
                horizontal
                align="center"
                height={32}
                justify="space-between"
                paddingInline={10}
              >
                <Text fontSize={12} type="secondary" weight={600}>
                  {category()}
                </Text>
                <Text color={getToken().muted} fontSize={11}>
                  {matches().filter((p) => p.category === category()).length}
                </Text>
              </Flexbox>
              <Each key={(p) => p.name} of={matches().filter((p) => p.category === category())}>
                {(item) => (
                  <Pressable
                    accessibilityLabel={item().name}
                    hoverStyle={{ backgroundColor: getToken().fillTertiary }}
                    selected={props.page.name === item().name}
                    selectedStyle={{ backgroundColor: getToken().fillSecondary }}
                    testID={'nav-' + item().name}
                    style={{
                      height: 33,
                      paddingHorizontal: 12,
                      borderRadius: 8,
                      justifyContent: 'center',
                    }}
                    onPress={() => props.select(item())}
                  >
                    <Text
                      fontSize={14}
                      weight={props.page.name === item().name ? 600 : 400}
                      color={
                        props.page.name === item().name ? getToken().text : getToken().secondary
                      }
                    >
                      {item().name}
                    </Text>
                  </Pressable>
                )}
              </Each>
            </Flexbox>
          )}
        </Each>
        {matches().length === 0 && (
          <Flexbox align="center" gap={12} padding={18}>
            <Text type="secondary">No components found</Text>
            <Button size="small" onClick={clear}>
              Clear filter
            </Button>
          </Flexbox>
        )}
      </ScrollArea>
    </Flexbox>
  );
}

function Source(props: { page: Page }) {
  const expanded = signal(false);
  const label = signal('Copy');
  const lines = props.page.source.split('\n').length;
  async function copy() {
    try {
      const status = await Clipboard.writeText(props.page.source);
      label.set(status === 'failed' ? 'Copy failed' : 'Copied');
    } catch {
      label.set('Copy failed');
    }
    setTimeout(() => label.set('Copy'), 1800);
  }
  return (
    <Flexbox gap={12}>
      <Flexbox horizontal align="center" justify="space-between">
        <Text strong fontSize={18}>
          Example code
        </Text>
        <Flexbox horizontal gap={6}>
          {lines > 12 && (
            <Button size="small" variant="ghost" onClick={() => expanded.set(!expanded())}>
              {expanded() ? 'Collapse' : 'Expand'}
            </Button>
          )}
          <Button size="small" testID="copy" onClick={copy}>
            {label()}
          </Button>
        </Flexbox>
      </Flexbox>
      <CodeEditor
        readOnly
        language="tsx"
        softWrap={compact()}
        style={{ height: expanded() ? lines * 21 + 32 : Math.min(lines * 21 + 24, 264) }}
        testID="source"
        value={props.page.source}
      />
    </Flexbox>
  );
}

function Properties(props: { page: Page }) {
  return (
    <Flexbox gap={14}>
      <Text strong fontSize={18}>
        Props
      </Text>
      <Block style={{ overflow: 'hidden' }} variant="outlined">
        <Flexbox
          horizontal
          paddingBlock={10}
          paddingInline={14}
          style={{ backgroundColor: getToken().fillTertiary }}
        >
          <Flexbox width={compact() ? '42%' : '30%'}>
            <Text strong fontSize={13}>
              Name
            </Text>
          </Flexbox>
          <Text strong fontSize={13}>
            Type
          </Text>
        </Flexbox>
        <Each key={(prop) => prop.name} of={props.page.props}>
          {(prop) => (
            <Flexbox
              horizontal
              paddingBlock={12}
              paddingInline={14}
              style={{ borderColor: getToken().fillBorder, borderTopWidth: 1 }}
            >
              <Flexbox gap={4} style={{ paddingRight: 8 }} width={compact() ? '42%' : '30%'}>
                <Text fontSize={13} weight={500}>
                  {prop().name}
                </Text>
                {prop().required && (
                  <Text fontSize={11} type="danger">
                    Required
                  </Text>
                )}
              </Flexbox>
              <Flexbox flex={1}>
                <Text fontSize={13} style={{ fontFamily: 'Menlo' }} type="secondary">
                  {prop().type}
                </Text>
              </Flexbox>
            </Flexbox>
          )}
        </Each>
      </Block>
    </Flexbox>
  );
}

function Article(props: Navigation) {
  const revision = signal(0);
  const index = pages.indexOf(props.page);
  const Demo = props.page.Demo;
  return (
    <ScrollArea
      contentStyle={{ paddingHorizontal: compact() ? 18 : 40, paddingVertical: 32 }}
      testID="article"
    >
      <Flexbox gap={28} style={{ alignSelf: 'center', width: '100%', maxWidth: 860 }}>
        <Flexbox gap={10}>
          <Text fontSize={compact() ? 28 : 34} testID="heading" weight={700}>
            {props.page.name}
          </Text>
          <Text fontSize={15} lineHeight={22} type="secondary">
            {props.page.description}
          </Text>
        </Flexbox>
        <Flexbox gap={12}>
          <Flexbox horizontal align="center" justify="space-between">
            <Text strong fontSize={18}>
              Preview
            </Text>
            <Button
              icon={RotateCcw}
              size="small"
              testID="reset"
              variant="ghost"
              onClick={() => revision.update((n) => n + 1)}
            >
              Reset preview
            </Button>
          </Flexbox>
          <Block
            align="center"
            justify="center"
            padding={compact() ? 16 : 28}
            style={{ minHeight: 168, borderRadius: 12 }}
            testID="preview"
            variant="outlined"
          >
            <Flexbox style={{ maxWidth: 560 }} width="100%">
              <Each key={(id) => id} of={[revision()]}>
                {() => <Demo />}
              </Each>
            </Flexbox>
          </Block>
        </Flexbox>
        <Source page={props.page} />
        {props.page.props.length > 0 && <Properties page={props.page} />}
        <Divider />
        <Flexbox horizontal gap={6} justify="space-between" wrap="wrap">
          {index > 0 ? (
            <Button
              icon={ChevronLeft}
              testID="previous"
              variant="ghost"
              onClick={() => props.select(pages[index - 1])}
            >
              {pages[index - 1].name}
            </Button>
          ) : (
            <Flexbox />
          )}
          {index < pages.length - 1 && (
            <Button
              icon={ChevronRight}
              iconPosition="end"
              testID="next"
              variant="ghost"
              onClick={() => props.select(pages[index + 1])}
            >
              {pages[index + 1].name}
            </Button>
          )}
        </Flexbox>
      </Flexbox>
    </ScrollArea>
  );
}

function App() {
  const current = signal(pages.find((p) => p.name === 'Button')!);
  const menu = signal(false);
  const select = (next: Page) => {
    current.set(next);
    menu.set(false);
  };
  return (
    <Flexbox horizontal flex={1} style={{ backgroundColor: getToken().container }} testID="docs">
      {(!compact() || menu()) && <Sidebar page={current()} select={select} />}
      {(!compact() || !menu()) && (
        <Flexbox flex={1} style={{ minWidth: 0 }}>
          <Flexbox
            horizontal
            align="center"
            height={60}
            justify="space-between"
            paddingInline={compact() ? 12 : 30}
            style={{ borderColor: getToken().fillBorder, borderBottomWidth: 1 }}
          >
            {compact() ? (
              <Button icon={Menu} variant="ghost" onClick={() => menu.set(true)}>
                Components
              </Button>
            ) : (
              <Flexbox horizontal align="center" gap={12}>
                {windowSize().width >= 940 && (
                  <>
                    <Text type="secondary">Components</Text>
                    <Text color={getToken().muted}>/</Text>
                  </>
                )}
                <Text type="secondary">{current().category}</Text>
                <Text color={getToken().muted}>/</Text>
                <Text weight={500}>{current().name}</Text>
              </Flexbox>
            )}
            <Switch
              checked={colorScheme() === 'dark'}
              label="Dark mode"
              size="small"
              onChange={(dark) => setColorScheme(dark ? 'dark' : 'light')}
            />
          </Flexbox>
          <Each key={(p) => p.name} of={[current()]}>
            {(item) => <Article page={item()} select={select} />}
          </Each>
        </Flexbox>
      )}
    </Flexbox>
  );
}
mount(App);
