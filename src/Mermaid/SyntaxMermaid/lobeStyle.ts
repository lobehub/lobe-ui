// LobeHub's own look for pele diagrams, layered on the default lobe theme:
// role-coloured nodes in the manner of a coloured Tag, open chevron arrowheads
// in the brand blue, a dot where each edge leaves its source, and edge labels
// drawn as small pills. Colours are CSS variables (see themes.ts), so the same
// string follows light and dark mode.

const STYLED = 'lobe-mermaid-styled';

const tint = (role: string, percent: number) =>
  `color-mix(in srgb, var(--lobe-mermaid-${role}) ${percent}%, var(--pele-bg))`;

const role = (name: string) => `fill:${tint(name, 15)};stroke:${tint(name, 40)}`;

const scope = `.${STYLED}`;

export const LOBE_STYLE_CSS = [
  `${scope} .pele-shape-diam polygon{${role('decision')}}`,
  `${scope} .pele-shape-cyl path,${scope} .pele-shape-cyl ellipse{${role('data')}}`,
  `${scope} .pele-state rect,${scope} .pele-actor rect{${role('state')}}`,
  `${scope} .pele-actor text{font-weight:500}`,
  `${scope} .pele-state-start circle,${scope} .pele-state-end circle{fill:var(--lobe-mermaid-terminal);stroke:var(--lobe-mermaid-terminal)}`,
  `${scope} .pele-edge-label rect{fill:var(--lobe-mermaid-label-bg)}`,
  `${scope} .pele-edge-label text{font-size:12px;fill:var(--lobe-mermaid-label-fg)}`,
  `${scope} .pele-lifeline{stroke:var(--pele-border)}`,
  `${scope} .pele-slice{stroke:var(--pele-bg);stroke-width:2}`,
  // pele inks labels inside a slice with the page colour, which is white on
  // light pages; labels it moves outside a thin slice carry no fill and keep
  // the text colour.
  `${scope} .pele-slice-labels[fill]{fill:var(--lobe-mermaid-slice-fg)}`,
  `${scope} .pele-title{font-weight:600}`,
].join('');

const NUM = '(-?[\\d.]+)';
const SOLID_HEAD = new RegExp(
  `<path class="pele-marker" d="M${NUM},${NUM}L${NUM},${NUM}L${NUM},${NUM}Z" fill="var\\(--_l\\)" stroke="none"/>`,
  'g',
);
const OPEN_HEAD = new RegExp(
  `<path class="pele-marker" d="M${NUM},${NUM}L${NUM},${NUM}L${NUM},${NUM}" stroke-linejoin="round"/>`,
  'g',
);
const EDGE =
  /<g class="(pele-edge(?: [^"]*)?)"( data-id="[^"]*")><path d="([^"]+)"([^>]*)\/>(.*?)<\/g>/g;
const LABEL =
  /(<g class="pele-edge-label"[^>]*><rect )x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="[\d.]+"/g;
const ROOT = /^<svg\b([^>]*?)class="([^"]*)"([^>]*)>/;
const FIRST_POINT = /^M(-?[\d.]+),(-?[\d.]+)/;
const LAST_COMMAND = /([A-Za-z])([^A-Za-z]*)$/;

const round = (value: number) => Math.round(value * 100) / 100;

const TAIL_RADIUS = 2.6;

// The unit vector along which a path leaves its first point: towards the first
// point (or curve control point) that differs from it.
const directionOf = (d: string, [sx, sy]: [number, number]): [number, number] => {
  const values = d.match(/-?[\d.]+/g)?.map(Number) ?? [];
  for (let i = 2; i + 1 < values.length; i += 2) {
    const length = Math.hypot(values[i] - sx, values[i + 1] - sy);
    if (length > 0.01) return [(values[i] - sx) / length, (values[i + 1] - sy) / length];
  }
  return [0, 0];
};

// Where a path ends, for the M/L/C/H/V commands pele writes.
const endOf = (d: string): [number, number] => {
  let x = 0;
  let y = 0;
  for (const [, command, args] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const values = args.match(/-?[\d.]+/g)?.map(Number) ?? [];
    if (command === 'H') x = values.at(-1) ?? x;
    else if (command === 'V') y = values.at(-1) ?? y;
    else if (values.length >= 2) [x, y] = values.slice(-2) as [number, number];
  }
  return [x, y];
};

const withEnd = (d: string, x: number, y: number) =>
  d.replace(LAST_COMMAND, (_, command: string, args: string) => {
    if (command === 'H') return `H${x}`;
    if (command === 'V') return `V${y}`;
    return command + args.replace(/-?[\d.]+[ ,]-?[\d.]+\s*$/, `${x},${y}`);
  });

// pele draws a filled triangle (or an open one for async messages) at the tip
// of each edge. Each becomes one open chevron, and the shaft stops just inside
// it so the line does not poke through the tip.
const restyleEdges = (svg: string, withTail: boolean) =>
  svg.replaceAll(
    EDGE,
    (_, classes: string, id: string, shaft: string, attrs: string, rest: string) => {
      let d = shaft;
      const start = (FIRST_POINT.exec(d)?.slice(1).map(Number) ?? [0, 0]) as [number, number];
      const end = endOf(d);
      let headAtStart = false;

      const head = (...points: string[]) => {
        const [tx, ty, ax, ay, bx, by] = points.map(Number) as [
          number,
          number,
          number,
          number,
          number,
          number,
        ];
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        const length = Math.hypot(tx - mx, ty - my) || 1;
        const ux = (tx - mx) / length;
        const uy = (ty - my) / length;
        const vx = round(tx - 0.9 * ux);
        const vy = round(ty - 0.9 * uy);
        const atStart =
          Math.hypot(tx - start[0], ty - start[1]) < Math.hypot(tx - end[0], ty - end[1]);
        if (atStart) headAtStart = true;
        d = atStart ? d.replace(FIRST_POINT, `M${vx},${vy}`) : withEnd(d, vx, vy);
        const wing = (side: number) =>
          `${round(vx - 7.5 * ux - side * 4.6 * uy)},${round(vy - 7.5 * uy + side * 4.6 * ux)}`;
        return `<path class="pele-marker lobe-head" d="M${wing(1)}L${vx},${vy}L${wing(-1)}" fill="none" stroke="var(--lobe-mermaid-arrow)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      };

      const heads = rest
        .replaceAll(SOLID_HEAD, (_m, tx, ty, ax, ay, bx, by) => head(tx, ty, ax, ay, bx, by))
        .replaceAll(OPEN_HEAD, (_m, ax, ay, tx, ty, bx, by) => head(tx, ty, ax, ay, bx, by));
      // pele starts an edge on its source's border; the dot sits just past it,
      // clear of the node's stroke, rather than half inside the node. An edge
      // that already ends in an arrowhead there (A <--> B) gets no dot.
      const [dx, dy] = directionOf(shaft, start);
      const offset = TAIL_RADIUS + 0.5;
      const tail =
        withTail && !headAtStart
          ? `<circle class="lobe-tail" cx="${round(start[0] + dx * offset)}" cy="${round(start[1] + dy * offset)}" r="${TAIL_RADIUS}" fill="var(--pele-line)"/>`
          : '';
      return `<g class="${classes}"${id}>${tail}<path d="${d}"${attrs}/>${heads}</g>`;
    },
  );

const widenLabels = (svg: string, sequence: boolean) => {
  const pad = sequence ? { x: 10, y: 3 } : { x: 7, y: 1 };
  return svg.replaceAll(
    LABEL,
    (_, open: string, x: string, y: string, w: string, h: string) =>
      `${open}x="${round(Number(x) - pad.x)}" y="${round(Number(y) - pad.y)}" width="${round(Number(w) + 2 * pad.x)}" height="${round(Number(h) + 2 * pad.y)}" rx="5"`,
  );
};

export const applyLobeStyle = (svg: string): string => {
  const root = ROOT.exec(svg);
  if (!root) return svg;
  const classes = root[2];
  if (classes.includes(STYLED)) return svg;

  const sequence = classes.includes('pele-sequence');
  const tails = classes.includes('pele-flowchart') || classes.includes('pele-state');

  let out = restyleEdges(svg, tails);
  out = widenLabels(out, sequence);
  return out.replace(
    ROOT,
    (_, before: string, cls: string, after: string) =>
      `<svg${before}class="${cls} ${STYLED}"${after}><style>${LOBE_STYLE_CSS}</style>`,
  );
};
