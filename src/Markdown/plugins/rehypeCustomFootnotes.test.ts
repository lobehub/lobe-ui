import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { describe, expect, it } from 'vitest';

import { rehypeCustomFootnotes } from './rehypeCustomFootnotes';
import { remarkCustomFootnotes } from './remarkCustomFootnotes';

const collect = (md: string) => {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkCustomFootnotes)
    .use(remarkRehype)
    .use(rehypeCustomFootnotes);
  const refs: string[] = [];
  let cards: string[] = [];

  visit(processor.runSync(processor.parse(md)), 'element', (node: any) => {
    const { 'data-link': link, 'data-footnote-links': links } = node.properties;
    if (link) refs.push(JSON.parse(link).url);
    if (links) cards = JSON.parse(links).map((item: any) => item.url);
  });

  return { cards, refs };
};

const footnotes = (ids: (number | string)[]) => `${ids.map((id) => `text[^${id}]`).join(' ')}

${ids.map((id) => `[^${id}]: [Source ${id}](https://example.com/${id})`).join('\n')}`;

describe('rehypeCustomFootnotes', () => {
  it.each([
    ['numbers with more than one digit', [1, 2, 10, 12]],
    ['names', ['note', 'source-2']],
  ])('links each reference to its own source for %s', (_, ids) => {
    const urls = ids.map((id) => `https://example.com/${id}`);

    expect(collect(footnotes(ids))).toEqual({ cards: urls, refs: urls });
  });

  it('links repeated references to the same source', () => {
    expect(collect(`again[^1] ${footnotes([1])}`).refs).toEqual([
      'https://example.com/1',
      'https://example.com/1',
    ]);
  });
});
