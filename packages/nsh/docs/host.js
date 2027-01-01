// The browser host owns the URL and the containing frame. The NSH app runs in its own realm.
export function createHost(player) {
  const component =
    typeof window === 'undefined'
      ? null
      : new URLSearchParams(window.location.search).get('component');
  if (typeof document !== 'undefined') {
    // The iframe does not inherit docs-kit's body typography. Editor and
    // diff decorations can also create text runs without a line style.
    const typography = document.createElement('style');
    typography.textContent = `
      body, #app .nsh-run, #app input, #app textarea {
        font-feature-settings: 'kern';
        font-kerning: normal;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }
      body { text-rendering: optimizeLegibility; }
      #app :is([role="button"], input, textarea) { text-rendering: auto; }

      /* NSH rounds the reported iframe height up. Keep its fractional
         remainder when centering the measured content inside the frame. */
      #app main.nsh-v:has(article.nsh-area) {
        inset-block: 0 !important;
        margin-block: auto;
      }

      /* A single paragraph has no inter-block spacing. Center the stack
         of line boxes in its snapped height without rounding each line. */
      #app article.nsh-area > .nsh-v:only-child > div.nsh-selectable {
        container-type: size;
      }
      #app article.nsh-area > .nsh-v:only-child > div.nsh-selectable > .nsh-run {
        margin-top: calc((100cqh - round(nearest, 100cqh, 1lh)) / 2);
      }

      /* TextView includes the inline margin in the measured code run.
         Paint just the padding and border, preserving advances and selection. */
      #app article.nsh-area .nsh-selectable > .nsh-run-bg {
        visibility: hidden;
        font-size: 14px;
        margin-top: .2px;
      }
      #app article.nsh-area .nsh-selectable > .nsh-run-bg::after {
        content: '';
        position: absolute;
        visibility: visible;
        inset: 0 .25em;
        border: 1px solid rgba(0, 0, 0, .015);
        border-radius: inherit;
        background-color: inherit;
      }
      #app .nsh-dark article.nsh-area .nsh-selectable > .nsh-run-bg::after {
        border-color: rgba(255, 255, 255, .02);
      }
      /* Only smaller inlines need the optical baseline adjustment. */
      #app article.nsh-area .nsh-selectable:has(> .nsh-run-bg) > .nsh-run {
        transform: translateY(clamp(0px, 1lh - 1.8em, .25px));
      }

      /* The compact DiffView gutter uses 8px cells. Pierre uses the actual
         monospace advance for its two-cell inset, number and code padding. */
      #app figure.nsh-v {
        margin: 0;
        font: 13px "SF Mono", Monaco, Consolas, "Ubuntu Mono", "Liberation Mono", "Courier New", monospace;
      }
      #app figure.nsh-v .nsh-selectable,
      #app figure.nsh-v figcaption .nsh-run {
        margin-left: calc(5ch - 40px);
      }
      #app figure.nsh-v [role="button"] .nsh-autoselect .nsh-run {
        margin-left: calc(3ch - 24px);
      }
      /* Start the second horizontal scroll area after the full divider. */
      #app figure.nsh-v .nsh-v:has(> .nsh-ox) + .nsh-v:has(> .nsh-ox) {
        left: calc(50% + 1px) !important;
      }
    `;
    document.head.append(typography);
  }

  const frame = typeof window !== 'undefined' && window.frameElement;
  const stage = frame && frame.classList.contains('nsh-preview-floating') && frame.parentElement;
  if (stage) {
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    const observer = new ResizeObserver(() => {
      const rect = frame.getBoundingClientRect();
      const box = stage.getBoundingClientRect();
      player.hostEvent('preview.slot', {
        left: box.left - rect.left,
        top: box.top - rect.top,
        width: box.width,
        height: box.height,
      });
    });
    observer.observe(stage);
    observer.observe(frame);
    window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
  }
  if (
    (component === 'Modal' || component === 'MessageModal' || component === 'Table') &&
    window.parent !== window
  ) {
    // The native dialog sets inert on the underlying scene and renders its
    // own backdrop. Keep the docs visible behind that backdrop.
    let open = false;
    const observer = new MutationObserver(() => {
      const modal = document.querySelector('[aria-modal="true"]:not([inert])');
      if (open === Boolean(modal)) return;
      open = Boolean(modal);
      // The iframe moves to the top layer. Leave its inert content in the
      // original article slot, underneath the native backdrop.
      const rect = window.frameElement?.getBoundingClientRect();
      player.hostEvent(
        'preview.slot',
        open && rect
          ? {
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
            }
          : null,
      );
      document.documentElement.style.background = open ? 'transparent' : '';
      document.body.style.background = open ? 'transparent' : '';
      window.parent.postMessage({ type: 'nsh:modal', open }, window.location.origin);
    });
    observer.observe(document.body, {
      attributeFilter: ['inert', 'aria-modal'],
      childList: true,
      subtree: true,
    });
    window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
  }
  return {
    call(name, height) {
      if (name === 'preview.component') return component;
      if (name === 'preview.resize' && Number.isFinite(height)) {
        window.parent.postMessage({ type: 'nsh:height', height }, window.location.origin);
      }
    },
  };
}
