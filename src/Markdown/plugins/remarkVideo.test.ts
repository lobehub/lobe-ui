import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { describe, expect, it } from 'vitest';

import { remarkVideo } from './remarkVideo';

/** Flattens the tree to `video(src)` and the text or raw html the reader would see */
const parse = async (md: string) => {
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkVideo);
  const tree: any = await processor.run(processor.parse(md));
  const flatten = (node: any): string[] => {
    if (node.type === 'video') return [`video(${node.data.hProperties.src})`];
    if (node.children) return node.children.flatMap(flatten);
    return [node.value];
  };

  return flatten(tree);
};

describe('remarkVideo', () => {
  it.each([
    ['self-closing', '<video src="a.mp4" />'],
    ['paired on one line', '<video src="a.mp4" controls></video>'],
    ['paired over two lines', '<video src="a.mp4" controls>\n</video>'],
    ['paired around a blank line', '<video src="a.mp4" controls>\n\n</video>'],
    ['with fallback text', '<video src="a.mp4">Your browser does not support it</video>'],
    ['with an inline source', '<video controls><source src="a.mp4" type="video/mp4"></video>'],
    ['with a source on its own line', '<video controls>\n  <source src="a.mp4">\n</video>'],
    ['never closed', '<video src="a.mp4">'],
  ])('renders only the player: %s', async (_, md) => {
    expect(await parse(md)).toEqual(['video(a.mp4)']);
  });

  it('keeps the text around the video', async () => {
    expect(await parse('before <video src="a.mp4"></video> after')).toEqual([
      'before ',
      'video(a.mp4)',
      ' after',
    ]);
  });

  it('keeps every video on the same line', async () => {
    expect(await parse('<video src="a.mp4"></video><video src="b.mp4"></video>')).toEqual([
      'video(a.mp4)',
      'video(b.mp4)',
    ]);
  });

  it('does not take the closing tag of a later video', async () => {
    expect(await parse('<video src="a.mp4"> text <video src="b.mp4"></video>')).toEqual([
      'video(a.mp4)',
      ' text ',
      'video(b.mp4)',
    ]);
    expect(await parse('<video src="a.mp4" /> text </video>')).toEqual([
      'video(a.mp4)',
      ' text ',
      '</video>',
    ]);
  });

  it('drops a closing tag that is a block of its own', async () => {
    expect(await parse('</video>')).toEqual([]);
  });

  it('keeps a closing tag mentioned in a sentence', async () => {
    expect(await parse('there is a stray </video> below the player')).toEqual([
      'there is a stray ',
      '</video>',
      ' below the player',
    ]);
  });

  it('leaves code untouched', async () => {
    expect(await parse('`<video src="a.mp4"></video>`')).toEqual(['<video src="a.mp4"></video>']);
  });
});
