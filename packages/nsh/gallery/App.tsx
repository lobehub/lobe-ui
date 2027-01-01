import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Block,
  Button,
  ButtonGroup,
  Checkbox,
  CheckboxGroup,
  CodeDiff,
  CodeEditor,
  Collapsible,
  DiffStat,
  Divider,
  Empty,
  Flexbox,
  getToken,
  Grid,
  HotkeyInput,
  Input,
  InputNumber,
  InputOTP,
  InputPassword,
  Markdown,
  Modal,
  Pagination,
  Popover,
  Progress,
  RadioGroup,
  Rate,
  ScrollArea,
  SearchBar,
  Segmented,
  Select,
  Skeleton,
  Slider,
  Statistic,
  Switch,
  Table,
  Tabs,
  Tag,
  Text,
  Tooltip,
  Tree,
} from 'lobe-ui';
import {
  ChatHeader,
  ChatHeaderTitle,
  ChatInputArea,
  ChatList,
  type ChatMessage,
  MessageModal,
  TokenTag,
} from 'lobe-ui/chat';
import {
  colorScheme,
  Image,
  type JSX,
  mount,
  setColorScheme,
  signal,
  type ViewRef,
  windowSize,
} from 'nsh';

import logo from './logo.png';

function Panel(props: { title: string; children: JSX.Element; extra?: JSX.Element }) {
  return (
    <Block gap={16} padding={20} style={{ borderRadius: getToken().radiusLG }} variant="outlined">
      <Flexbox horizontal align="center" justify="space-between">
        <Text strong fontSize={16}>
          {props.title}
        </Text>
        {props.extra}
      </Flexbox>
      {props.children}
    </Block>
  );
}
function Columns(props: { children: JSX.Element }) {
  return (
    <Grid align="start" gap={16} rows={windowSize().width < 740 ? 1 : 2}>
      {props.children}
    </Grid>
  );
}

function Controls() {
  const count = signal(0);
  const name = signal('');
  const size = signal('Middle');
  const volume = signal(65);
  const modal = signal(false);
  const modalTrigger = signal<ViewRef | null>(null);
  const notifications = signal(true);
  const deleted = signal(false);
  const priority = signal('Normal');
  const buttonSize = () =>
    size() === 'Middle' ? 'middle' : size() === 'Small' ? 'small' : 'large';
  return (
    <>
      <Columns>
        <Flexbox gap={16}>
          <Panel
            title="Buttons"
            extra={
              <Segmented
                options={['Small', 'Middle', 'Large']}
                size="small"
                value={size()}
                onChange={size.set}
              />
            }
          >
            <Flexbox horizontal align="center" gap={8} wrap="wrap">
              <Button
                size={buttonSize()}
                testID="add"
                variant="primary"
                onClick={() => count.update((n) => n + 1)}
              >
                Add
              </Button>
              <Button size={buttonSize()} variant="secondary" onClick={() => count.set(0)}>
                Reset
              </Button>
              <Button ref={modalTrigger.set} size={buttonSize()} onClick={() => modal.set(true)}>
                Review
              </Button>
              <Button
                size={buttonSize()}
                variant="dashed"
                onClick={() => count.update((n) => n + 2)}
              >
                Add two
              </Button>
            </Flexbox>
            <Flexbox horizontal align="center" gap={12} wrap="wrap">
              <Button
                disabled={deleted()}
                size="small"
                variant="destructive"
                onClick={() => deleted.set(true)}
              >
                Delete
              </Button>
              <Button size="small" variant="ghost" onClick={() => deleted.set(false)}>
                Undo
              </Button>
              <Button loading size="small">
                Saving
              </Button>
              <Text fontSize={13} type="secondary">
                {deleted() ? 'Deleted' : 'Count ' + count()}
              </Text>
            </Flexbox>
          </Panel>
          <Panel title="Inputs">
            <Input
              label="Project name"
              placeholder="New project"
              testID="project"
              value={name()}
              onChange={name.set}
            />
            <Flexbox gap={6}>
              <Text fontSize={13} weight={500}>
                Priority and quantity
              </Text>
              <Grid gap={10} rows={2}>
                <Select
                  accessibilityLabel="Priority"
                  options={['Low', 'Normal', 'High']}
                  value={priority()}
                  onChange={(v) => priority.set(v ?? 'Normal')}
                />
                <InputNumber accessibilityLabel="Quantity" defaultValue={3} max={10} min={1} />
              </Grid>
            </Flexbox>
            <InputPassword label="Password" placeholder="Enter password" />
            <Flexbox gap={6}>
              <Text fontSize={13} weight={500}>
                One-time code
              </Text>
              <InputOTP accessibilityLabel="One-time code" defaultValue="420" />
            </Flexbox>
          </Panel>
        </Flexbox>
        <Flexbox gap={16}>
          <Panel
            title="Preferences"
            extra={
              <Badge
                status={notifications() ? 'success' : 'default'}
                text={notifications() ? 'Active' : 'Paused'}
              />
            }
          >
            <Switch
              checked={notifications()}
              description="Receive project updates"
              label="Notifications"
              onChange={notifications.set}
            />
            <Divider />
            <CheckboxGroup
              accessibilityLabel="Channels"
              defaultValue={['Desktop']}
              disabled={!notifications()}
              options={['Email', 'Desktop', 'Mobile']}
            />
            <RadioGroup
              accessibilityLabel="Frequency"
              defaultValue="Instant"
              disabled={!notifications()}
              options={['Instant', 'Daily', 'Weekly']}
            />
            <Slider
              disabled={!notifications()}
              label="Volume"
              unit="%"
              value={volume()}
              onChange={volume.set}
            />
          </Panel>
          <Panel title="Feedback">
            <Progress label="Upload" percent={volume()} />
            <Alert
              closable
              description={priority() + ' priority'}
              title={name() || 'New project'}
              type="info"
            />
            <Flexbox horizontal align="center" gap={8} wrap="wrap">
              <Tag color="success" shape="round">
                Complete
              </Tag>
              <Tag color="info" shape="round">
                In progress
              </Tag>
              <Tag color="warning" shape="round">
                Pending
              </Tag>
              <Tag color="error" shape="round">
                Failed
              </Tag>
            </Flexbox>
            <Checkbox defaultChecked>Show status on the dashboard</Checkbox>
          </Panel>
        </Flexbox>
      </Columns>
      <Modal
        okText="Create"
        open={modal()}
        returnFocus={modalTrigger()}
        title="Review project"
        onCancel={() => modal.set(false)}
        onOk={() => {
          count.update((n) => n + 1);
          modal.set(false);
        }}
      >
        <Text>
          {name() || 'New project'} · {priority()} priority
        </Text>
      </Modal>
    </>
  );
}

function Display() {
  const page = signal(1);
  const rating = signal(4);
  const tag = signal(true);
  return (
    <Columns>
      <Flexbox gap={16}>
        <Panel title="People">
          <Flexbox horizontal align="center" gap={18}>
            <Badge count={128}>
              <Avatar avatar="L" background={getToken().info.fill} title="Leah" />
            </Badge>
            <Badge dot>
              <Avatar avatar="J" background={getToken().success.fill} title="Jun" />
            </Badge>
            <Avatar shape="square" title="Rui" />
            {tag() && (
              <Tag closable onClose={() => tag.set(false)}>
                Design
              </Tag>
            )}
            {!tag() && (
              <Button variant="link" onClick={() => tag.set(true)}>
                Restore tag
              </Button>
            )}
          </Flexbox>
          <Divider />
          <Flexbox horizontal gap={12}>
            <Skeleton height={40} width={40} />
            <Flexbox flex={1} gap={8}>
              <Skeleton width="45%" />
              <Skeleton width="90%" />
            </Flexbox>
          </Flexbox>
        </Panel>
        <Panel title="Disclosure">
          <Accordion
            variant="filled"
            items={[
              {
                key: 'native',
                title: 'How does the gallery render?',
                children: <Text>NSH renders this window with GPUI.</Text>,
              },
              {
                key: 'theme',
                title: 'Where do the colors come from?',
                children: <Text>Both themes use the Lobe UI palette.</Text>,
              },
            ]}
          />
          <Flexbox horizontal align="center" gap={10}>
            <Popover content={<Text>Page {page()} of 8</Text>}>
              <Text>Page details</Text>
            </Popover>
            <Tooltip title="Jump to the first page">
              <Button size="small" onClick={() => page.set(1)}>
                First page
              </Button>
            </Tooltip>
          </Flexbox>
          <Pagination current={page()} total={80} onChange={page.set} />
        </Panel>
      </Flexbox>
      <Flexbox gap={16}>
        <Panel
          extra={<Rate accessibilityLabel="Rating" value={rating()} onChange={rating.set} />}
          title="Reviews"
        >
          <Flexbox horizontal align="center" gap={32}>
            <Statistic precision={1} suffix="/ 5" title="Rating" value={rating()} />
            <Statistic title="Responses" value={1250} />
          </Flexbox>
          <Collapsible open={rating() < 3}>
            <Text type="secondary">What could we improve?</Text>
          </Collapsible>
        </Panel>
        <Panel title="Markdown">
          <Markdown>
            {'**Project notes**\n\n- Enable notifications\n- Run `nsh check`\n- Try the dark theme'}
          </Markdown>
        </Panel>
        <Panel title="Empty state">
          <Empty description="Try another search." title="No results" variant="dashed" />
        </Panel>
        <Alert
          description="Changes are visible to your team."
          title="Saved"
          type="success"
          variant="outlined"
        />
      </Flexbox>
    </Columns>
  );
}

function Conversation() {
  const draft = signal('');
  const preview = signal(false);
  const previewTrigger = signal<ViewRef | null>(null);
  const messages = signal<ChatMessage[]>([
    { id: '1', role: 'user', content: 'How do I start this gallery?', meta: { title: 'You' } },
    {
      id: '2',
      role: 'assistant',
      content: 'From **packages/nsh/gallery**, run `nsh run --target gpui`.',
      meta: { title: 'Lobe', avatar: '✳', backgroundColor: getToken().info.fill },
    },
  ]);
  function send() {
    const content = draft().trim();
    if (!content) return;
    messages.update((items) => [
      ...items,
      { id: String(items.length + 1), role: 'user', content, meta: { title: 'You' } },
    ]);
    draft.set('');
  }
  return (
    <Flexbox gap={22} style={{ width: '100%', maxWidth: 690, alignSelf: 'center' }}>
      <ChatHeader
        right={
          <Button ref={previewTrigger.set} size="small" onClick={() => preview.set(true)}>
            View reply
          </Button>
        }
      >
        <ChatHeaderTitle desc="Messages stay in this window." title="Conversation" />
      </ChatHeader>
      <MessageModal
        inputTestID="reply"
        open={preview()}
        returnFocus={previewTrigger()}
        text={{ title: 'Reply', confirm: 'Save' }}
        value={messages()[1].content}
        onOpenChange={preview.set}
        onChange={(content) =>
          messages.update((items) =>
            items.map((item) => (item.id === '2' ? { ...item, content } : item)),
          )
        }
      />
      <ChatList showTitle data={messages()} />
      <ChatInputArea
        maxLength={500}
        placeholder="Write a message"
        testID="draft"
        value={draft()}
        bottomAddons={
          <TokenTag
            showInfo
            maxValue={500}
            text={{ remained: 'Characters left' }}
            value={draft().length}
          />
        }
        onInput={draft.set}
        onSend={send}
      />
    </Flexbox>
  );
}

function Workspace() {
  const original = "const mode = 'light';\nconst size = 12;";
  const source = signal("const mode = 'dark';\nconst size = 14;");
  const mode = signal('Unified');
  const selected = signal('theme.ts');
  const filter = signal('');
  const changes = signal({ added: 0, deleted: 0 });
  const files = [
    { name: 'Button.tsx', changes: 14 },
    { name: 'theme.ts', changes: 2 },
    { name: 'Input.tsx', changes: 8 },
  ];
  return (
    <Columns>
      <Flexbox gap={16}>
        <Panel extra={<Tag>{selected()}</Tag>} title="Files">
          <SearchBar
            placeholder="Filter files"
            testID="files-filter"
            value={filter()}
            onInputChange={filter.set}
          />
          <Tree
            defaultExpandedKeys={['src']}
            defaultSelectedKeys={['theme.ts']}
            style={{ height: 130 }}
            treeData={[
              {
                key: 'src',
                title: 'src',
                children: files
                  .filter((f) => f.name.toLowerCase().includes(filter().toLowerCase()))
                  .map((f) => ({ key: f.name, title: f.name })),
              },
            ]}
            onSelect={(_, info) => selected.set(info.node.title)}
          />
        </Panel>
        <Panel
          extra={<DiffStat additions={changes().added} deletions={changes().deleted} />}
          title="Changes"
        >
          <Table
            dataSource={files}
            variant="outlined"
            columns={[
              { dataIndex: 'name', title: 'File' },
              {
                dataIndex: 'changes',
                title: 'Lines',
                align: 'right',
                sorter: (a, b) => a.changes - b.changes,
              },
            ]}
          />
        </Panel>
      </Flexbox>
      <Flexbox gap={16}>
        <Panel
          title="Code editor"
          extra={
            <Button size="small" variant="link" onClick={() => source.set(original)}>
              Revert
            </Button>
          }
        >
          <CodeEditor
            language="typescript"
            style={{ height: 130 }}
            testID="editor"
            value={source()}
            onValueChange={source.set}
          />
        </Panel>
        <Panel
          extra={<ButtonGroup options={['Unified', 'Split']} value={mode()} onChange={mode.set} />}
          title="Diff"
        >
          <CodeDiff
            language="typescript"
            newContent={source()}
            oldContent={original}
            style={{ height: 144 }}
            viewMode={mode() === 'Split' ? 'split' : 'unified'}
            onStatsChange={(e) => changes.set(e.stats)}
          />
        </Panel>
        <Panel title="Keyboard shortcut">
          <HotkeyInput accessibilityLabel="Shortcut" defaultValue="ctrl+shift+k" />
        </Panel>
      </Flexbox>
    </Columns>
  );
}

function App() {
  const tab = signal('controls');
  return (
    <Flexbox flex={1} style={{ backgroundColor: getToken().background }} testID="gallery">
      <Flexbox
        paddingInline={24}
        style={{
          backgroundColor: getToken().container,
          borderBottomWidth: 1,
          borderColor: getToken().fillBorder,
        }}
      >
        <Flexbox horizontal align="center" justify="space-between" paddingBlock={18}>
          <Flexbox horizontal align="center" gap={10}>
            <Image src={logo} style={{ width: 36, height: 36, borderRadius: 9 }} />
            <Text strong fontSize={22}>
              Lobe UI
            </Text>
            <Tag>NSH</Tag>
          </Flexbox>
          <Switch
            checked={colorScheme() === 'dark'}
            label="Dark mode"
            onChange={(v) => setColorScheme(v ? 'dark' : 'light')}
          />
        </Flexbox>
        <Tabs
          activeKey={tab()}
          items={[
            { key: 'controls', label: 'Controls' },
            { key: 'display', label: 'Display' },
            { key: 'workspace', label: 'Data & code' },
            { key: 'chat', label: 'Chat' },
          ]}
          onChange={tab.set}
        />
      </Flexbox>
      <ScrollArea contentStyle={{ padding: windowSize().width < 480 ? 12 : 24 }}>
        <Flexbox style={{ width: '100%', maxWidth: 1080, alignSelf: 'center' }}>
          {tab() === 'controls' ? (
            <Controls />
          ) : tab() === 'display' ? (
            <Display />
          ) : tab() === 'workspace' ? (
            <Workspace />
          ) : (
            <Conversation />
          )}
        </Flexbox>
      </ScrollArea>
    </Flexbox>
  );
}
mount(App);
