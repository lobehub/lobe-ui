import { render } from 'pele';
import { describe, expect, it } from 'vitest';

import { applyLobeStyle } from './lobeStyle';

const draw = (source: string) => render(source, { links: false, images: false }).svg;

const FLOW =
  'flowchart TD\n  A[Ask] --> B{Tool?}\n  B -- yes --> C[Search]\n  B -- no --> D[Answer]';
const SEQUENCE =
  'sequenceDiagram\n  participant U as User\n  participant A as Agent\n  U->>A: hello\n  A-->>U: hi';

describe('applyLobeStyle', () => {
  it('marks the diagram and embeds the role styles once', () => {
    const svg = applyLobeStyle(draw(FLOW));
    expect(svg).toMatch(/^<svg[^>]*class="pele pele-flowchart lobe-mermaid-styled"/);
    expect(svg.match(/<style>/g)).toHaveLength(1);
    expect(svg).toContain('.lobe-mermaid-styled .pele-shape-diam polygon');
  });

  it('redraws every arrowhead as an open chevron in the arrow colour', () => {
    const source = draw(FLOW);
    const markers = source.match(/class="pele-marker"/g)?.length ?? 0;
    const svg = applyLobeStyle(source);
    expect(markers).toBeGreaterThan(0);
    expect(svg.match(/class="pele-marker lobe-head"/g)).toHaveLength(markers);
    expect(svg).not.toMatch(/class="pele-marker" /);
    expect(svg).toContain('stroke="var(--lobe-mermaid-arrow)"');
  });

  it('starts flowchart edges at a dot, but not sequence messages', () => {
    const flow = applyLobeStyle(draw(FLOW));
    const edges = flow.match(/<g class="pele-edge"/g)?.length ?? 0;
    expect(flow.match(/class="lobe-tail"/g)).toHaveLength(edges);
    expect(applyLobeStyle(draw(SEQUENCE))).not.toContain('lobe-tail');
  });

  it('leaves the dot off an edge that has an arrowhead at its source end', () => {
    const svg = applyLobeStyle(draw('flowchart TD\n  A <-->|both ways| B'));
    expect(svg.match(/class="pele-marker lobe-head"/g)).toHaveLength(2);
    expect(svg).not.toContain('lobe-tail');
  });

  it('sets the dot just outside the source node instead of on its border', () => {
    const svg = applyLobeStyle(draw('flowchart TD\n  A --> B'));
    const start = Number(/<path d="M-?[\d.]+,(-?[\d.]+)/.exec(svg)![1]);
    const [, cy, r] = /class="lobe-tail" cx="[^"]*" cy="(-?[\d.]+)" r="([\d.]+)"/
      .exec(svg)!
      .map(Number);
    expect(cy - r).toBeGreaterThanOrEqual(start + 0.5);
  });

  it('runs the shaft into the chevron vertex, which sits just inside the old tip', () => {
    const source = draw('flowchart LR\n  A --> B');
    const svg = applyLobeStyle(source);
    const shaftEnd =
      /<g class="pele-edge"[^>]*>(?:<circle[^>]*\/>)?<path d="[^"]*?(-?[\d.]+),(-?[\d.]+)"/.exec(
        svg,
      )!;
    const vertex = /class="pele-marker lobe-head" d="M[^L]+L(-?[\d.]+),(-?[\d.]+)L/.exec(svg)!;
    const oldTip = Number(/class="pele-marker" d="M(-?[\d.]+)/.exec(source)![1]);
    expect([shaftEnd[1], shaftEnd[2]]).toEqual([vertex[1], vertex[2]]);
    expect(Number(vertex[1])).toBeLessThan(oldTip);
    expect(Number(vertex[1])).toBeGreaterThan(oldTip - 2);
  });

  it('widens edge-label backdrops into pills', () => {
    const width = (svg: string) =>
      Number(/<g class="pele-edge-label"[^>]*><rect [^>]*width="([\d.]+)"/.exec(svg)![1]);
    const source = draw(FLOW);
    expect(width(applyLobeStyle(source))).toBe(width(source) + 14);
  });

  it('leaves an empty render alone', () => {
    expect(applyLobeStyle('')).toBe('');
  });
});
