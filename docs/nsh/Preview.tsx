import './preview.css';

import { ActionIcon, Flexbox, Segmented, Spin, useResponsive, useThemeMode } from '@lobehub/ui';
import { ChevronsLeftRight, Columns2, RotateCcw, SquareArrowOutUpRight } from 'lucide-react';
import {
  Activity,
  type ComponentType,
  createContext,
  type ReactNode,
  use,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { captureWidths, openState } from '../../packages/nsh/docs/openStates';

// Floating panels render inside the iframe and don't contribute to the trigger's measured height.
const overlayExamples = new Set([
  'ChatActionsBar',
  'EditableMessageList',
  'MessageModal',
  'Modal',
  'Popover',
  'Select',
]);

// Give floating surfaces access to the article gutters. Their triggers still
// use the same content box as the React example.
const floatingExamples = new Set([
  'ActionIcon',
  'ActionIconGroup',
  'ChatActionsBar',
  'Popover',
  'Select',
  'TokenTag',
  'Tooltip',
]);

type Renderer = 'NSH' | 'React' | 'GPUI';
type CaptureMode = 'Default' | 'Open';
const RendererContext = createContext<Renderer>('NSH');

function subscribeToLocation(update: () => void) {
  window.addEventListener('popstate', update);
  return () => window.removeEventListener('popstate', update);
}

export function PreviewSource({
  children,
  renderer,
}: {
  children: ReactNode;
  renderer: 'NSH' | 'React';
}) {
  const selected = use(RendererContext);
  return (selected === 'GPUI' ? 'NSH' : selected) === renderer ? children : null;
}

interface PreviewProps {
  children?: ReactNode;
  name: string;
  react: ComponentType;
}

export function NshPreview(props: PreviewProps) {
  return <Comparison key={props.name} {...props} />;
}

function Comparison({ name, react: ReactExample, children }: PreviewProps) {
  const { appearance } = useThemeMode();
  const { mobile } = useResponsive();
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(620);
  useEffect(() => {
    const stage = stageRef.current;
    const card = stage?.parentElement;
    if (!stage || !card || typeof ResizeObserver === 'undefined') return;

    // Chromium rounds the iframe origin to CSS pixels, even at 2x. Start
    // both examples on that grid below fractional MDX line boxes.
    const align = () => {
      const y = stage.getBoundingClientRect().top - (parseFloat(card.style.top) || 0);
      card.style.top = Math.round(y) - y + 'px';
      if (stage.clientWidth) setStageWidth(stage.clientWidth);
    };
    const observer = new ResizeObserver(align);
    observer.observe(card);
    observer.observe(stage);
    window.addEventListener('resize', align);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', align);
    };
  }, []);
  // Read the query after hydration so static HTML always starts with NSH.
  const view = useSyncExternalStore(
    subscribeToLocation,
    () => new URLSearchParams(window.location.search).get('preview'),
    () => null,
  );
  const [selection, setSelection] = useState<Renderer>();
  const [comparison, setComparison] = useState<boolean>();
  const [capture, setCapture] = useState<CaptureMode>();
  const compareLink = view === 'compare' || view === 'compare-open';
  const openLink = view === 'open' || view === 'compare-open';
  const renderer = selection ?? (view === 'gpui' || compareLink || openLink ? 'GPUI' : 'NSH');
  const [visited, setVisited] = useState(false);
  const [revision, setRevision] = useState({ NSH: 0, React: 0 });
  const compare = comparison ?? compareLink;
  const web = renderer === 'NSH';
  // Chat, tables and diff panels choose the compact React layout by viewport.
  // Use that same breakpoint for the capture, then fit it into the article.
  const width = mobile ? captureWidths[0] : captureWidths[1];
  const hasOpenState = !!openState(name, width);
  const expanded = hasOpenState && (capture ? capture === 'Open' : openLink);
  const base = `/nsh-gpui/${name}/${width}-${appearance}`;
  const screenshot = base + (expanded ? '-open.webp' : '.webp');
  const url = '/nsh-preview/preview.html?component=' + encodeURIComponent(name);
  const minHeight = name === 'Pagination' ? 400 : overlayExamples.has(name) ? 320 : 180;
  return (
    <RendererContext value={renderer}>
      <Flexbox
        data-demo-layout="bare"
        data-nsh-preview={name}
        style={{
          border: '1px solid var(--lobe-fill-border)',
          borderRadius: 12,
          overflow: floatingExamples.has(name) ? 'visible' : 'hidden',
          position: 'relative',
        }}
      >
        <Flexbox
          horizontal
          align="center"
          className="nsh-preview-toolbar"
          gap={4}
          style={{ borderBottom: '1px solid var(--lobe-fill-border)', padding: '6px 10px' }}
          wrap="wrap"
        >
          <Segmented<Renderer>
            options={['NSH', 'React', 'GPUI']}
            size="small"
            value={renderer}
            onChange={(value) => {
              if (value === 'React') setVisited(true);
              setSelection(value);
            }}
          />
          <div style={{ flex: 1 }} />
          {web && (
            <ActionIcon
              aria-label="Open standalone preview"
              icon={SquareArrowOutUpRight}
              size="small"
              title="Open standalone preview"
              onClick={() => window.open(url, '_blank', 'noopener')}
            />
          )}
          {renderer === 'GPUI' ? (
            <>
              <span className="nsh-capture-label">
                <span>{compare ? 'React ↔ GPUI' : 'Screenshot'}</span>
                <span>macOS · {width}px @2×</span>
              </span>
              <ActionIcon
                active={compare}
                aria-label="Compare GPUI with React"
                aria-pressed={compare}
                icon={Columns2}
                size="small"
                title={expanded ? 'Compare React and GPUI screenshots' : 'Compare GPUI with React'}
                onClick={() => setComparison(!compare)}
              />
              <ActionIcon
                aria-label="Open original GPUI screenshot"
                icon={SquareArrowOutUpRight}
                size="small"
                title={'Open macOS screenshot · ' + width + 'px @2×'}
                onClick={() => window.open(screenshot, '_blank', 'noopener')}
              />
            </>
          ) : (
            <ActionIcon
              aria-label="Reset preview"
              icon={RotateCcw}
              size="small"
              title="Reset preview"
              onClick={() => setRevision((prev) => ({ ...prev, [renderer]: prev[renderer] + 1 }))}
            />
          )}
        </Flexbox>
        <div
          className="nsh-preview-stage"
          ref={stageRef}
          style={{ minHeight: renderer === 'GPUI' ? 180 : minHeight }}
        >
          {/* Keep the iframe mounted so switching back retains the running WebAssembly instance. */}
          <div
            aria-hidden={!web}
            inert={!web}
            style={{
              gridArea: '1/1',
              height: web ? undefined : 0,
              minWidth: 0,
              overflow: web ? undefined : 'hidden',
              visibility: web ? 'visible' : 'hidden',
            }}
          >
            <Frame key={revision.NSH} minHeight={minHeight} name={name} url={url} />
          </div>
          {visited && (
            <Activity mode={renderer === 'React' ? 'visible' : 'hidden'}>
              <div className="nsh-preview-react" data-react-preview={name}>
                <ReactExample key={revision.React} />
              </div>
            </Activity>
          )}
          {renderer === 'GPUI' && (
            <Snapshot
              compare={compare}
              key={screenshot}
              name={name}
              react={ReactExample}
              reactImage={expanded ? base + '-react-open.webp' : undefined}
              src={screenshot}
              width={width}
              zoom={Math.min(1, stageWidth / width)}
            />
          )}
        </div>
        {renderer === 'GPUI' && hasOpenState && (
          <Flexbox horizontal className="nsh-capture-states" justify="center">
            <Segmented<CaptureMode>
              aria-label="GPUI screenshot state"
              options={['Default', 'Open']}
              size="small"
              value={expanded ? 'Open' : 'Default'}
              onChange={setCapture}
            />
          </Flexbox>
        )}
      </Flexbox>
      {children}
    </RendererContext>
  );
}

// A fresh example keeps the comparison independent of the live React tab.
// Use a still for open portals, which would otherwise escape the clipping area.
function Snapshot({
  compare,
  name,
  react: Example,
  reactImage,
  src,
  width,
  zoom,
}: PreviewProps & {
  compare: boolean;
  reactImage?: string;
  src: string;
  width: number;
  zoom: number;
}) {
  const [split, setSplit] = useState(50);
  const [status, setStatus] = useState<'error' | 'loading' | 'ready'>('loading');
  const [overlay, setOverlay] = useState<'error' | 'loading' | 'ready'>('loading');
  const description = `${name} rendered by GPUI on macOS at ${width}px, 2×`;
  const showReact = compare && status === 'ready';
  const clipPath = 'inset(0 ' + (100 - split) + '% 0 0)';
  return (
    <div className="nsh-capture" style={{ width, zoom }}>
      {status === 'error' ? (
        <span role="alert">GPUI screenshot unavailable.</span>
      ) : (
        <img
          alt={reactImage ? description + ', open' : description}
          draggable={false}
          src={src}
          width={width}
          onError={() => setStatus('error')}
          onLoad={() => setStatus('ready')}
        />
      )}
      {showReact &&
        reactImage &&
        (overlay === 'error' ? (
          <span role="alert">React screenshot unavailable.</span>
        ) : (
          <img
            alt={name + ' rendered by React in Chrome, open'}
            draggable={false}
            src={reactImage}
            style={{ clipPath }}
            width={width}
            onError={() => setOverlay('error')}
            onLoad={() => setOverlay('ready')}
          />
        ))}
      {(status === 'loading' || (showReact && reactImage && overlay === 'loading')) && (
        <Spin variant="network" />
      )}
      {showReact && (!reactImage || overlay === 'ready') && (
        <>
          {!reactImage && (
            <div aria-hidden inert className="nsh-preview-react" style={{ clipPath }}>
              <Example />
            </div>
          )}
          <div aria-hidden className="nsh-divider" style={{ left: split + '%' }}>
            <ChevronsLeftRight size={18} />
          </div>
          <input
            aria-label="React on the left, GPUI on the right"
            aria-valuetext={split + '% React, ' + (100 - split) + '% GPUI'}
            type="range"
            value={split}
            onChange={(event) => setSplit(event.target.valueAsNumber)}
          />
        </>
      )}
    </div>
  );
}

function Frame({ name, url, minHeight }: { name: string; url: string; minHeight: number }) {
  const { appearance } = useThemeMode();
  const ref = useRef<HTMLIFrameElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [height, setHeight] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const timer = window.setTimeout(() => setFailed(true), 15000);
    const receive = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
      // Promote the existing frame to the browser top layer. Moving it to a
      // portal would restart WASM and drop the open dialog and editor state.
      if (event.data?.type === 'nsh:modal') {
        const shell = dialogRef.current;
        if (!shell || typeof event.data.open !== 'boolean' || !shell.showModal) return;
        if (event.data.open === shell.matches(':modal')) return;
        shell.close();
        if (event.data.open) {
          shell.showModal();
          frame.contentDocument
            ?.querySelector<HTMLElement>('[aria-modal="true"] [tabindex="0"]')
            ?.focus();
        } else {
          shell.show();
          frame.contentDocument
            ?.querySelector<HTMLElement>('[role="button"]:not([inert] *)')
            ?.focus({ preventScroll: true });
        }
        return;
      }
      if (event.data?.type !== 'nsh:height') return;
      const h = event.data.height;
      if (Number.isFinite(h) && h > 0) {
        window.clearTimeout(timer);
        setHeight(h);
      }
    };
    window.addEventListener('message', receive);
    // A cached Wasm app can report its first layout before React hydrates the article.
    frame.src = url;
    return () => {
      window.removeEventListener('message', receive);
      window.clearTimeout(timer);
    };
  }, [url]);
  const preview = (
    <iframe
      className={floatingExamples.has(name) ? 'nsh-preview-floating' : undefined}
      ref={ref}
      title={name + ' NSH preview'}
      style={{
        display: 'block',
        border: 0,
        colorScheme: appearance,
        width: floatingExamples.has(name) ? undefined : '100%',
        height: '100%',
      }}
    />
  );
  return (
    <div style={{ position: 'relative', height: Math.max(minHeight, height || 228) }}>
      {name === 'Modal' || name === 'MessageModal' || name === 'Table' ? (
        <dialog
          open
          aria-label={name + ' preview'}
          className="nsh-preview-window"
          ref={dialogRef}
          onCancel={(event) => event.preventDefault()}
        >
          {preview}
        </dialog>
      ) : (
        preview
      )}
      {!height && (
        <Flexbox
          align="center"
          justify="center"
          style={{ position: 'absolute', inset: 0, background: 'var(--lobe-color-bg-container)' }}
        >
          {failed ? (
            <span role="alert">Preview unavailable. Try reloading the example.</span>
          ) : (
            <Spin variant="network" />
          )}
        </Flexbox>
      )}
    </div>
  );
}
