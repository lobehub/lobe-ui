import { describe, expect, it, vi } from 'vitest';

import { addToCache, contentCache, preprocessMarkdownContent, transformCitations } from './utils';

const _clearCache = () => contentCache.clear();

describe('contentCache and addToCache', () => {
  // Store the original implementation
  const originalDelete = Map.prototype.delete;
  let deleteSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // Clear the cache before each test
    _clearCache();

    // Set up the spy on delete
    deleteSpy = vi.fn(function (this: Map<unknown, unknown>, key: unknown) {
      return originalDelete.call(this, key);
    });
    Map.prototype.delete = deleteSpy as typeof Map.prototype.delete;
  });

  afterEach(() => {
    // Restore original delete implementation
    Map.prototype.delete = originalDelete;
  });

  it('should add items to the cache', () => {
    addToCache('key1', 'value1');
    expect(contentCache.get('key1')).toBe('value1');
  });

  it('should remove oldest item when cache size limit is reached', () => {
    // Mock the contentCache.size getter to simulate the cache being full
    const originalSize = Object.getOwnPropertyDescriptor(Map.prototype, 'size');
    const sizeGetter = vi.fn(() => 50); // Return the max cache size

    Object.defineProperty(contentCache, 'size', {
      configurable: true,
      get: sizeGetter,
    });

    // Add items to the cache
    addToCache('key0', 'value0');
    addToCache('key1', 'value1');
    addToCache('key2', 'value2');

    // Add one more item to trigger the removal
    addToCache('keyNew', 'valueNew');

    // Verify delete was called with the oldest key
    expect(deleteSpy).toHaveBeenCalledWith('key0');

    // Restore the original size getter
    if (originalSize) {
      Object.defineProperty(contentCache, 'size', originalSize);
    }
  });
});

describe('transformCitations', () => {
  it('should transform citation references to markdown links', () => {
    const content = 'This is a reference [1] and another [2].';
    const expected =
      'This is a reference [#citation-1](citation-1) and another [#citation-2](citation-2).';
    expect(transformCitations(content, 2)).toBe(expected);
  });

  it('should handle multiple consecutive citations', () => {
    const content = 'Multiple citations [1][2][3].';
    const expected =
      'Multiple citations [#citation-1](citation-1)[#citation-2](citation-2)[#citation-3](citation-3).';
    expect(transformCitations(content, 3)).toBe(expected);
  });

  it('should not transform citations beyond the specified length', () => {
    const content = 'References [1], [2], [3], and [4].';
    const expected =
      'References [#citation-1](citation-1), [#citation-2](citation-2), [3], and [4].';
    expect(transformCitations(content, 2)).toBe(expected);
  });

  it('should return the original content if length is 0', () => {
    const content = 'This is a reference [1].';
    expect(transformCitations(content, 0)).toBe(content);
  });

  it('should not transform text that looks like citations but is not', () => {
    const content = 'Example `array[1]` $[2]$. This is a reference [3]';
    expect(transformCitations(content, 3)).toBe(
      'Example `array[1]` $[2]$. This is a reference [#citation-3](citation-3)',
    );
  });

  it('should not insert spaces into adjacent brackets inside inline code', () => {
    const content = 'See `a[i][j]` and `matrix[0][1]` for indexing [1]';
    expect(transformCitations(content, 1)).toBe(
      'See `a[i][j]` and `matrix[0][1]` for indexing [#citation-1](citation-1)',
    );
  });

  it('should not insert spaces into adjacent brackets inside fenced code blocks', () => {
    const content = '```ts\nconst x = matrix[0][1];\n```\nCitation [1]';
    expect(transformCitations(content, 1)).toBe(
      '```ts\nconst x = matrix[0][1];\n```\nCitation [#citation-1](citation-1)',
    );
  });

  it('should not split reference-style links', () => {
    const content = 'See [docs][ref] and [1].\n\n[ref]: /docs';
    expect(transformCitations(content, 1)).toBe(
      'See [docs][ref] and [#citation-1](citation-1).\n\n[ref]: /docs',
    );
  });

  it('should not split adjacent untransformed brackets', () => {
    const content = 'Indexes [8][9] stay, citation [1]';
    expect(transformCitations(content, 1)).toBe(
      'Indexes [8][9] stay, citation [#citation-1](citation-1)',
    );
  });

  it('should still separate an untransformed bracket directly before a generated citation link', () => {
    const content = 'Values [9][1]';
    expect(transformCitations(content, 1)).toBe('Values [9] [#citation-1](citation-1)');
  });

  it.each([
    ['escaped prices', String.raw`From \$5M [1] to \$8M`],
    ['variables in inline code', 'Set `$HOME` [1] and `$PATH`'],
    ['dollar signs in different paragraphs', '$AAPL rose [1]\n\n$MSFT fell'],
  ])('should transform a citation between %s', (_, content) => {
    expect(transformCitations(content, 1)).toBe(
      content.replace('[1]', '[#citation-1](citation-1)'),
    );
  });

  it('should not transform citations inside LaTeX with an escaped dollar', () => {
    const content = String.raw`$a\$ [1]$ and $$\$ [1]$$`;
    expect(transformCitations(content, 1)).toBe(content);
  });
});

describe('preprocessMarkdownContent', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('should apply LaTeX preprocessing when enableLatex is true', () => {
    const content = 'Brackets \\[x^2\\] and parentheses \\(y^2\\)';
    const result = preprocessMarkdownContent(content, { enableLatex: true });

    // Expect LaTeX processing followed by bold fixing
    expect(result).toBe('Brackets $$x^2$$ and parentheses $y^2$');
  });

  it('should apply citations transformation when enableCustomFootnotes is true', () => {
    const content = 'Citation [1] reference';
    const result = preprocessMarkdownContent(content, {
      citationsLength: 1,
      enableCustomFootnotes: true,
    });

    // Expect citation transformation followed by bold fixing
    expect(result).toBe('Citation [#citation-1](citation-1) reference');
  });

  it('should transform citations between prices when LaTeX is enabled', () => {
    const result = preprocessMarkdownContent('Revenue grew from $5M [1] to $8M [2].', {
      citationsLength: 2,
      enableCustomFootnotes: true,
      enableLatex: true,
    });

    expect(result).toBe(
      String.raw`Revenue grew from \$5M [#citation-1](citation-1) to \$8M [#citation-2](citation-2).`,
    );
  });

  it('should apply multiple transformations when multiple options are enabled', () => {
    const content = 'LaTeX with citation [1]';
    const result = preprocessMarkdownContent(content, {
      citationsLength: 1,
      enableCustomFootnotes: true,
      enableLatex: true,
    });

    // Expect LaTeX processing, then citation transformation, then bold fixing
    expect(result).toBe('LaTeX with citation [#citation-1](citation-1)');
  });
});
