# Lobe UI for NSH

This experimental [NSH module](https://github.com/longbridge/nsh/blob/v0.12.0/website/docs/nshm.md) brings a subset of Lobe UI to native apps. It uses TSX, NSH signals and `nsh/base` controls. The [GPUI desktop backend](https://nsh.dev/docs/gpui/) renders the gallery. There is no React, DOM or StyleX runtime dependency.

## Preview in the docs site

Run `pnpm run docs:dev` from the repository root. Open **NSH** in the docs-kit sidebar for the [setup guide](../../docs/nsh/getting-started.mdx) at `/nsh/getting-started` or go to `/nsh/button` for a component example. Each component has a separate page with an interactive preview, TSX source and a props table. Switch between **NSH** and **React** to compare the live examples and their TSX source. Each version retains its state while you switch. **Reset preview** restarts the selected version. **Open standalone preview** opens the NSH example in its own window. The props table describes the NSH API.

The [web entry](./docs/Web.tsx) loads one example in an iframe. The [NSH Web runtime](https://nsh.dev/docs/web/) handles layout and controls in WebAssembly, runs TSX compiled to JavaScript and displays the result in the browser DOM. It follows the docs theme. The React components and the NSH examples use separate runtimes.

Choose **GPUI** to see the same TSX example rendered on macOS at 2×. The screenshot follows the docs theme and uses a 356 px mobile or 620 px desktop layout. **Compare GPUI with React** places a fresh React example on the left and the native image on the right. Drag the divider or use the arrow keys. **Open original GPUI screenshot** shows the file at full resolution. Run the [native docs](#browse-the-native-docs) to try interactions in GPUI.

Link directly to a still with `/nsh/button?preview=gpui` or to the comparison with `/nsh/button?preview=compare`. For examples with a menu, tooltip or dialog, select **Open** under the screenshot to see the entire native window with the overlay visible. This comparison uses two screenshots so React portals stay within the divider. Try `/nsh/modal?preview=open` or `/nsh/modal?preview=compare-open`. Layouts without an overlay use the default state.

`pnpm run docs:build` packages the previews and builds the entire site. Both dev and production use NSH 0.12.0. If that version is missing, the build downloads a checksum-verified CLI into the project cache on Linux and macOS, with support for x64 and arm64. On other platforms install the CLI first. NSH downloads its web component on first use.

If the Linux CLI requires a newer glibc than the build host provides, as on [Vercel’s Amazon Linux 2023 image](https://vercel.com/docs/builds/build-image), the build uses `bsdtar` to unpack a pinned, checksum-verified Debian runtime into the CLI cache. Only NSH uses that loader. The system libraries and the published preview stay unchanged.

Keep each [NSH example](./docs/examples) paired with a [React example](../../docs/nsh/react) of the same filename and initial state. Export a named `Example` function from both files. After editing either example or the NSH library, run `pnpm run docs:nsh` to regenerate the MDX under `docs/nsh/pages` and the shared runtime under `public/nsh-preview`. Restart the docs server when adding or removing pages. Both generated directories are ignored by Git.

### Refresh GPUI screenshots

The [native entry](./docs/Native.tsx) renders the catalog inside the same [content box](./docs/PreviewContent.tsx) as the web preview. To update the checked-in images, use a Mac with a 2× display, Geist and Geist Mono installed, NSH 0.12.0 with the GPUI component and `cwebp` on your path. From the repository root, run either command.

```sh
pnpm run docs:nsh:gpui Button Segmented # selected examples
pnpm run docs:nsh:gpui                  # entire catalog
```

The capture runs `nsh test --target gpui --headless` with reduced motion, the default text scale and the en-US locale. It waits for consecutive identical frames, removes unused space below the measured example and encodes lossless WebP files. [Overlay examples](./openStates.ts) also record the full 400 px tall window after a click or hover. Commit the updated files under `public/nsh-gpui/` with the change. Regular docs builds serve these assets without running a native host.

When a React overlay changes, run `pnpm run docs:nsh:overlays` against the running docs site to refresh the matching `*-react-open.webp` files in Chrome. Set `NSH_DOCS_URL` to the local docs origin if the server uses a different address from `http://localhost:5173`. The script uses Playwright and `cwebp`. The default comparison renders the React component directly.

### Compare React with GPUI

After capturing the native examples, run the comparison against the local docs server. It renders the React samples in Chrome, including clicks and hovers for open states, and reads the GPUI screenshots directly from `public/nsh-gpui/`. It leaves both sets of images untouched.

```sh
pnpm run docs:nsh:compare Button Modal # selected examples
pnpm run docs:nsh:compare              # entire catalog
```

The output lists the largest differences first. Each row shows the percentage of changed pixels, the GPUI height minus the React height in CSS pixels, and the example and capture settings. A pixel counts when any RGB channel differs by more than 32 out of 255. The denominator includes background space. Use the divider in the docs to inspect small features such as text, icons and focus rings.

The macOS desktop styles use Geist and Geist Mono weights, spacing and baseline offsets calibrated against Chrome at 2×. Font substitution, display scale and OS text rendering can change wrapping and glyph edges. For motion, focus and text input, check the live native app on the target display.

## Browse the native docs

Use NSH 0.12 or later. Install the GPUI component once if it is missing. From the repository root, run

```sh
nsh component add gpui
cd packages/nsh/docs
nsh run --target gpui --window-size 1180x890
```

The [docs app](./docs/App.tsx) opens on Button. Search by component name or category, or select a page in the sidebar. Narrow windows show a **Components** menu. Each page includes a live preview, a reset button, copyable TSX and a table of component props. The table also includes native host props used in the example.

To run a copied example, save it as `Example.tsx` in an app with the module installed. Mount it in `App.tsx`.

```tsx
import { mount } from 'nsh';

import { Example } from './Example';

mount(Example);
```

## Run the gallery

For examples that combine several components, run the gallery from the repository root.

```sh
cd packages/nsh/gallery
nsh run --target gpui --window-size 920x760
```

Try the form and theme switch in **Controls**, open a disclosure in **Display**, compare edits in **Data & code**, or send a local message and edit a reply in **Chat**. The gallery has no backend.

## Use in an NSH app

Install the [NSH CLI](https://nsh.dev/docs/installation/) (0.12 or later). For an existing app, run only the last command from the app directory.

```sh
nsh init my-app --template ts
cd my-app
nsh add github:lobehub/lobe-ui --rev master
```

NSH reads the [repository manifest](../../nsh.json) and caches the module automatically. Use `--rev master` because the repository's release tags track the React package. Commit your app's `nsh.json` and `nsh.lock` so other machines fetch the same commit. Run `nsh update lobe-ui` to update the pinned commit.

In `App.tsx`, import core components from `lobe-ui`, chat components from `lobe-ui/chat` and bundled icons from `lobe-ui/lucide`.

```tsx
import { Button, Flexbox, Text } from 'lobe-ui';
import { ChatItem } from 'lobe-ui/chat';
import { Plus } from 'lobe-ui/lucide';
import { mount, signal } from 'nsh';

function App() {
  const count = signal(0);
  return (
    <Flexbox gap={12} padding={16}>
      <ChatItem avatar={{ title: 'Lobe' }} message="**Hello**" />
      <Button icon={Plus} variant="primary" onClick={() => count.update((n) => n + 1)}>
        Tap
      </Button>
      <Text>{count()}</Text>
    </Flexbox>
  );
}

mount(App);
```

Check the app and run it on GPUI. Skip the component installation if GPUI is already available.

```sh
nsh check
nsh component add gpui
nsh run --target gpui
```

Press **Tap** twice to change the count from 0 to 2.

## Syntax highlighting

CodeEditor, CodeDiff, PatchDiff and Markdown fences share the Lobe palette. The docs web build loads the same `@pierre/highlights` engine and theme as React on those pages. The [CodeEditor demo](./docs/examples/DataEntry/CodeEditor.tsx) keeps a separate draft for TypeScript, Python, Rust, SQL and Go. The editor uses colors alone to keep the caret aligned. Diffs and Markdown retain emphasis.

GPUI and standalone components work offline. JavaScript, TypeScript, JSX, TSX and JSON use [js-tokens 10.0.3](https://github.com/lydell/js-tokens) ([MIT license](./src/vendor/js-tokens/LICENSE)). Python, Rust, Go, SQL, shell, C/C++, C#, Java, Kotlin, Swift and Dart use a lightweight lexer. Context-sensitive syntax such as interpolation and type inference can differ from the web previews.

Unmapped languages, multi-file patches and snippets exceeding 32,768 UTF-16 units or 2,048 color spans per side fall back to NSH's built-in highlighting. Custom editor and diff decorations take precedence.

## Lucide icons

Pass an SVG from [the bundled set](./src/lucide.ts) to an icon slot. Give icon-only buttons a meaningful title. Standalone icons are decorative unless you provide a label.

```tsx
import { ActionIcon, Flexbox, Icon } from 'lobe-ui';
import { Search, Star } from 'lobe-ui/lucide';

export function Favorites(props: { onSearch: () => void }) {
  return (
    <Flexbox horizontal align="center">
      <Icon fill icon={Star} label="Favorite" size={18} />
      <ActionIcon icon={Search} title="Search favorites" onClick={props.onSearch} />
    </Flexbox>
  );
}
```

The [Icon example](./docs/examples/General/Icon.tsx) shows tint, fill and stroke controls. The SVG data comes from [nsh-icon-lucide](https://github.com/native-shell/nsh-icon) under the [included licenses](./lucide-LICENSE.txt). Applications that already depend on that module can pass its exported strings directly. The bundled subset works with the prebuilt GPUI and Web runtimes without a Rust build.

To add an icon, import it by name in a TSX component or demo and run `pnpm exec tsx scripts/generateNshIcons.ts` at the repository root. Commit the resulting module and license. The script downloads the pinned crate and checks its SHA-256. Regular builds use the checked-in files.

## Component coverage

The [root entry](./src/index.ts) exports 51 components.

| Area                   | Components                                                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout and typography  | Block, Center, Divider, Flexbox, Grid, ScrollArea, Text                                                                                                 |
| Actions and navigation | ActionIcon, ActionIconGroup, Button, ButtonGroup, Icon, Pagination, Segmented, Tabs                                                                     |
| Input                  | Checkbox, CheckboxGroup, HotkeyInput, Input, InputNumber, InputOTP, InputPassword, Radio, RadioGroup, Rate, SearchBar, Select, Slider, Switch, TextArea |
| Content and data       | Avatar, Badge, CodeDiff, CodeEditor, DiffStat, Markdown, PatchDiff, Statistic, Table, Tag, Tree                                                         |
| Feedback and overlays  | Accordion, Alert, Collapsible, Empty, Modal, Popover, Progress, Skeleton, Spin, Tooltip                                                                 |

The [chat entry](./src/chat.tsx) exports 16 components.

| Area         | Components                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------- |
| Conversation | BackBottom, ChatActionsBar, ChatHeader, ChatHeaderTitle, ChatItem, ChatList, LoadingDots, TokenTag |
| Composer     | ChatInputActionBar, ChatInputArea, ChatInputAreaInner, ChatSendButton                              |
| Editing      | EditableMessage, EditableMessageList, MessageInput, MessageModal                                   |

## Porting from React

Component names and common props follow Lobe UI where possible. See the exported prop types and [working examples](./gallery/App.tsx) for the supported subset.

- Read signals in JSX and pass native styles. Use `getToken()` in a reactive expression for the current light or dark palette. Built-in labels follow the NSH locale and support English and Chinese.
- Use `onPress` or `onClick` for buttons. Input changes deliver values directly, so use `onChange={draft.set}` with `value={draft()}`. Controlled fields rely on the caller to update their values.
- `Tree` supports single selection. `Table` takes keyed columns and supports custom cell rendering and sorting. `Markdown` uses the native text view without React plugins.
- Handle chat actions such as copy, delete and regenerate in the app through `onActionClick`. Provide the native scroll event and a scroll or list ref to `BackBottom`.
- Pass the trigger's view ref to `returnFocus` on `Modal` and `MessageModal` so a keyboard user can reopen a dismissed dialog even when the initial click leaves focus elsewhere on macOS. See the [Modal example](./docs/examples/Feedback/Modal.tsx).
- The rest of the web library, including FormKit, ProTable and the dashboard, mobile and awesome entries, remains outside this port.

## Development

To test uncommitted changes in your own app, run `nsh add --path ../lobe-ui/packages/nsh` from the app directory, adjusting the path to your checkout. NSH reads that directory directly. The docs and gallery already use this local module. When changing exports or the module version, keep the [local manifest](./nsh.json) and [Git entry point](../../nsh.json) in sync.

Run the native checks inside `packages/nsh/docs` and `packages/nsh/gallery`.

```sh
nsh check
nsh build --release
nsh test
nsh test --target gpui --headless
```

The apps' local `package.json` files keep test registration side effects during bundling. Vitest skips this package because its tests require the NSH compiler and host.

With the docs server running, run `pnpm exec playwright test packages/nsh/tests --output=test-output/nsh` from the repository root to check button presses, selection motion, mobile sorting, highlighting and line wrapping in the WebAssembly examples. The suite also checks all the GPUI images, theme and layout switching, and the React comparison. Set `NSH_DOCS_URL` for a different server address or `PLAYWRIGHT_CHANNEL=chrome` to use installed Chrome.

Add or edit a page in [docs/examples](./docs/examples). Name the file after the component, describe the example in a JSDoc comment and export a named `Example` function. The generator reads those same TSX files and the library's TypeScript declarations. It checks component coverage and embeds the example code and prop types for offline use.

After running `nsh check` in the docs directory to initialize the NSH types, run the following from the repository root. Commit the generated `docs/catalog.ts` alongside your changes.

```sh
pnpm exec tsx scripts/generateNshDocs.ts
pnpm exec tsx scripts/generateNshDocs.ts --check
```

After changing the web theme, run `pnpm exec tsx scripts/generateNshTokens.ts` from the repository root to refresh [the native tokens](./src/tokens.ts) from `createLobeToken`. Commit the generated file with the theme changes.
