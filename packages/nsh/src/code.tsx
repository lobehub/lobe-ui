import { computed, signal, split } from 'nsh';
import {
  type DiffAnnotation,
  DiffView,
  type DiffViewProps,
  Editor,
  type EditorProps,
} from 'nsh/base';

import { ActionIcon } from './Button';
import { Icon } from './Icon';
import { InlineText } from './InlineText';
import { label } from './labels';
import { Block, type BlockProps, Flexbox, Text } from './layout';
import { ChevronDown, ChevronRight, FileCode } from './lucide';
import { decorations, diffDecorations } from './syntax';
import { codeFace, getToken, macDesktop, textBaseline, transition } from './theme';
import { fontFamilyCode } from './tokens';

export interface CodeEditorProps extends Omit<EditorProps, 'onChange'> {
  onValueChange?: (value: string) => void;
  variant?: BlockProps['variant'];
}
export function CodeEditor(props: CodeEditorProps) {
  const [p, rest] = split(props, ['onValueChange', 'variant', 'style', 'styles']);
  const draft = signal(rest.defaultValue ?? '');
  // React's CodeEditor keeps all glyphs aligned with the editing caret.
  const ranges = computed(() =>
    rest.highlighting === false || rest.decorations
      ? undefined
      : decorations(rest.value ?? draft(), rest.language ?? 'markdown', getToken().syntax, {
          colorsOnly: true,
          fontWeight: codeFace.fontWeight,
        }),
  );
  return (
    <Block style={{ overflow: 'hidden' }} variant={p.variant ?? 'borderless'}>
      <Editor
        activeLine={false}
        folding={false}
        fontFamily={fontFamilyCode}
        fontSize={12}
        gutterDecorationsWidth={0}
        indentGuides={false}
        lineHeight={12 * getToken().lineHeight}
        lineNumbers={false}
        maxRows={16}
        minRows={1}
        {...rest}
        decorations={ranges() ?? rest.decorations}
        highlighting={ranges() ? false : rest.highlighting}
        style={[macDesktop && { top: -0.5 }, p.style]}
        styles={{
          gutter: { paddingHorizontal: 0 },
          content: { paddingHorizontal: 0 },
          line: {
            color: getToken().text,
            fontWeight: 400,
            fontSmoothing: 'antialiased',
            ...codeFace,
          },
          lineNumber: { ...codeFace, color: getToken().muted },
          activeLine: { backgroundColor: getToken().fillTertiary },
          selection: { backgroundColor: getToken().info.fill },
          ...p.styles,
        }}
        onChange={(e) => {
          if (rest.value == null) draft.set(e.value);
          p.onValueChange?.(e.value);
        }}
      />
    </Block>
  );
}

const diffFont =
  '"SF Mono", Monaco, Consolas, "Ubuntu Mono", "Liberation Mono", "Courier New", monospace';

interface DiffProps extends Omit<DiffViewProps, 'oldValue' | 'newValue' | 'layout' | 'patch'> {
  fileName?: string;
  showHeader?: boolean;
  variant?: BlockProps['variant'];
  viewMode?: 'split' | 'unified';
}
export interface CodeDiffProps extends DiffProps {
  newContent: string;
  oldContent: string;
}
export interface PatchDiffProps extends DiffProps {
  patch: string;
}
function FileBadge(props: { name: string; hovered: boolean }) {
  const extension = () => props.name.split('.').pop()?.toUpperCase();
  return () =>
    /^(?:TS|JS)$/.test(extension() ?? '') ? (
      <Flexbox
        align="flex-end"
        height={14}
        justify="flex-end"
        width={14}
        style={{
          backgroundColor: props.hovered
            ? extension() === 'TS'
              ? '#0288d1'
              : '#ffca28'
            : getToken().muted,
          paddingRight: 1,
        }}
      >
        <Text color={getToken().container} fontSize={8} lineHeight={9} weight={700}>
          {extension()}
        </Text>
      </Flexbox>
    ) : (
      <Icon color={getToken().muted} icon={FileCode} size={14} />
    );
}
function DiffPanel(props: DiffProps & Pick<DiffViewProps, 'oldValue' | 'newValue' | 'patch'>) {
  const [p, rest] = split(props, [
    'annotations',
    'renderAnnotation',
    'fileName',
    'onStatsChange',
    'onScroll',
    'showHeader',
    'variant',
    'viewMode',
    'style',
    'styles',
  ]);
  const ranges = computed(() =>
    rest.highlighting === false || rest.decorations
      ? undefined
      : diffDecorations(
          rest.oldValue ?? '',
          rest.newValue ?? '',
          rest.patch,
          rest.language ?? p.fileName,
          getToken().syntax,
        ),
  );
  const collapsed = signal(false);
  const hovered = signal(false);
  const toggle = () => collapsed.set(!collapsed());
  const stats = signal({ added: 0, deleted: 0 });
  const lines = () =>
    rest.patch
      ? rest.patch
          .trimEnd()
          .split('\n')
          .filter(
            (line) => /^[ +-]/.test(line) && !line.startsWith('--- ') && !line.startsWith('+++ '),
          ).length
      : Math.max(rest.oldValue?.split('\n').length ?? 0, rest.newValue?.split('\n').length ?? 0) +
        (p.viewMode === 'unified' ? stats().added : 0);
  // Annotate changed final lines without editing the input or altering the line counts.
  const annotations = computed(() => {
    const entries: DiffAnnotation[] = [];
    if (rest.patch || rest.oldValue === rest.newValue || p.annotations || p.renderAnnotation)
      return entries;
    const oldLines = rest.oldValue?.split('\n') ?? [];
    const newLines = rest.newValue?.split('\n') ?? [];
    if (oldLines.at(-1) === newLines.at(-1)) return entries;
    if (oldLines.at(-1)) entries.push({ id: 'old-eof', side: 'old', line: oldLines.length - 1 });
    if (newLines.at(-1)) entries.push({ id: 'new-eof', side: 'new', line: newLines.length - 1 });
    return entries;
  });
  // Keep one line number per changed row in the compact gutter.
  // Retain the native two-column layout for wide line numbers and custom gutters.
  const compact = computed(
    () =>
      rest.lineNumbers !== false &&
      !rest.renderAddAnnotation &&
      !p.styles?.gutter &&
      !rest.fontSize &&
      !rest.fontFamily &&
      lines() < 100 &&
      !rest.patch?.match(/^@@ [-+]\d{3,}|^@@ .*\+\d{3,}/m),
  );
  const gutterWidth = () => (rest.lineNumbers === false ? 0 : compact() ? 34 : 36);
  const codeInset = (side: DiffAnnotation['side']) =>
    gutterWidth() + (p.viewMode !== 'unified' && side === 'new' ? 1 : 0);
  const rowTint = (side: DiffAnnotation['side']) =>
    side === 'old' ? getToken().diff.deleted : getToken().diff.added;
  const measured = signal(0);
  // DiffView reserves a row for an unnamed hunk. Only trim it for a single
  // fully visible hunk, so scrolling can never clip a line of actual code.
  const emptyHeader = computed(() => {
    if (
      !rest.patch ||
      rest.renderSeparator ||
      rest.renderFileHeader ||
      rest.contentInset ||
      p.style
    )
      return false;
    const hunks = rest.patch.match(/^@@ .+$/gm);
    return hunks?.length === 1 && hunks[0].endsWith('@@') && !rest.patch.includes('diff --git ');
  });
  const header = () => p.showHeader !== false && !!p.fileName;
  return (
    <Block
      variant={p.variant ?? 'borderless'}
      style={{
        overflow: 'hidden',
        ...(!p.variant || p.variant === 'filled'
          ? { backgroundColor: getToken().fillQuaternary }
          : {}),
      }}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
    >
      {header() && (
        <Flexbox
          horizontal
          align="center"
          gap={8}
          height={32}
          paddingInline={p.variant === 'borderless' ? 0 : 4}
        >
          <Flexbox
            horizontal
            align="center"
            flex={1}
            focusable={false}
            gap={4}
            height={32}
            paddingInline={8}
            role="none"
            style={{
              paddingBottom: 1,
              ...transition('opacity', 200),
              opacity: hovered() ? 1 : 0.5,
              cursor: 'pointer',
            }}
            onPress={toggle}
          >
            <Flexbox align="center" justify="center" width={18}>
              <FileBadge hovered={hovered()} name={p.fileName!} />
            </Flexbox>
            <Text
              fontSize={13}
              style={{
                ...codeFace,
                fontFamily: fontFamilyCode,
                flexShrink: 1,
                numberOfLines: 1,
                top: 0,
              }}
            >
              {p.fileName}
            </Text>
          </Flexbox>
          {stats().deleted > 0 && (
            <InlineText
              color={getToken().error.base}
              fontSize={12}
              style={{ ...codeFace, fontFamily: fontFamilyCode }}
            >
              -{stats().deleted}
            </InlineText>
          )}
          {stats().added > 0 && (
            <InlineText
              color={getToken().success.base}
              fontSize={12}
              style={{ ...codeFace, fontFamily: fontFamilyCode }}
            >
              +{stats().added}
            </InlineText>
          )}
          <ActionIcon
            accessibilityLabel={p.fileName}
            accessibilityState={{ expanded: !collapsed() }}
            icon={collapsed() ? ChevronRight : ChevronDown}
            size="small"
            onClick={toggle}
          />
        </Flexbox>
      )}
      {header() && p.variant !== 'borderless' && (
        <Flexbox height={1} style={{ backgroundColor: getToken().fillQuaternary }} />
      )}
      <Flexbox
        web={compact() ? { element: 'figure' } : undefined}
        style={{
          overflow: 'hidden',
          ...transition('opacity', 250),
          opacity: header() && collapsed() ? 0 : 1,
        }}
      >
        <DiffView
          fontFamily={diffFont}
          fontSize={13}
          lineHeight={20}
          renderSeparator={
            rest.patch
              ? (separator) =>
                  separator.header ? (
                    <Text fontSize={12} type="secondary">
                      {separator.header}
                    </Text>
                  ) : null
              : undefined
          }
          {...rest}
          annotations={p.annotations ?? annotations()}
          decorations={ranges() ?? rest.decorations}
          highlighting={ranges() ? false : rest.highlighting}
          layout={p.viewMode ?? 'split'}
          renderAnnotation={
            p.annotations
              ? p.renderAnnotation
              : (p.renderAnnotation ??
                ((annotation) => (
                  <Flexbox
                    horizontal
                    height={rest.lineHeight ?? 20}
                    style={{ overflow: 'hidden' }}
                    web={compact() ? { element: 'figcaption' } : undefined}
                  >
                    {/* Pierre's empty gutter keeps a fifth of the change tint. */}
                    <Flexbox
                      style={{ backgroundColor: rowTint(annotation.side), opacity: 0.2 }}
                      width={codeInset(annotation.side)}
                    />
                    <Flexbox flex={1} style={{ backgroundColor: rowTint(annotation.side) }}>
                      <Text
                        fontSize={rest.fontSize ?? 13}
                        lineHeight={rest.lineHeight ?? 20}
                        style={{
                          ...codeFace,
                          paddingLeft: 8,
                          fontFamily: rest.fontFamily ?? diffFont,
                          width: 'max-content',
                          opacity: 0.6,
                        }}
                      >
                        {label('noNewline')}
                      </Text>
                    </Flexbox>
                  </Flexbox>
                )))
          }
          style={[
            { height: Math.min(440, measured() || Math.max(1, lines()) * (rest.lineHeight ?? 20)) },
            emptyHeader() &&
              measured() > 0 &&
              measured() <= 440 && { marginTop: -(rest.lineHeight ?? 20) },
            p.style,
            header() && collapsed() && { display: 'none' },
          ]}
          styles={{
            annotation: annotations().length ? { backgroundColor: 'transparent' } : undefined,
            line: {
              fontSmoothing: 'antialiased',
              ...codeFace,
              top: textBaseline(rest.fontSize ?? 13) || undefined,
            },
            gutter: compact() ? { width: gutterWidth(), overflow: 'hidden' } : undefined,
            indicatorAdded: {
              ...(rest.indicators !== 'classic' && { left: 0, width: 4 }),
              backgroundColor: getToken().diff.numberAdded,
            },
            indicatorDeleted: {
              ...(rest.indicators !== 'classic'
                ? {
                    left: 0,
                    width: 4,
                    backgroundColor: 'transparent',
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, ' +
                      getToken().diff.numberDeleted +
                      ' 0px 1px, transparent 1px 2px)',
                  }
                : { backgroundColor: getToken().diff.numberDeleted }),
            },
            lineNumberAdded: {
              color: getToken().diff.numberAdded,
              ...(compact() && { position: 'absolute', right: 10 }),
            },
            lineNumberDeleted: {
              color: getToken().diff.numberDeleted,
              ...(compact() && { position: 'absolute', right: 10 }),
            },
            wordAdded: { backgroundColor: getToken().diff.wordAdded, borderRadius: 3 },
            wordDeleted: { backgroundColor: getToken().diff.wordDeleted, borderRadius: 3 },
            lineAdded: { backgroundColor: getToken().diff.added },
            lineDeleted: { backgroundColor: getToken().diff.deleted },
            lineNumber: {
              ...codeFace,
              color: getToken().muted,
              top: textBaseline(rest.fontSize ?? 13) || undefined,
            },
            ...p.styles,
          }}
          onScroll={(event) => {
            if (event.contentSize.height > 0) measured.set(event.contentSize.height);
            p.onScroll?.(event);
          }}
          onStatsChange={(event) => {
            stats.set(event.stats);
            p.onStatsChange?.(event);
          }}
        />
      </Flexbox>
    </Block>
  );
}
export function CodeDiff(props: CodeDiffProps) {
  const [p, rest] = split(props, ['oldContent', 'newContent']);
  return <DiffPanel {...rest} newValue={p.newContent} oldValue={p.oldContent} />;
}
export function PatchDiff(props: PatchDiffProps) {
  return <DiffPanel {...props} />;
}
