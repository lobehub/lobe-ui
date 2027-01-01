import { visit } from 'unist-util-visit';

import type { FootnoteLink } from './remarkCustomFootnotes';

export const rehypeCustomFootnotes = () => (tree: any, file: any) => {
  const linksData: Record<string, FootnoteLink> = file.data.footnoteLinks || {};
  const linksByHref = new Map(
    Object.entries(linksData).map(([id, data]) => [`#user-content-fn-${encodeURI(id)}`, data]),
  );

  visit(tree, 'element', (node) => {
    if (node.tagName === 'section' && node.properties.className?.includes('footnotes')) {
      // 转换数据格式为数组（按identifier排序）
      const sortedLinks = Object.entries(linksData)
        .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
        .map(([id, data]) => ({ id, ...data }));
      // 注入数据属性
      node.properties['data-footnote-links'] = JSON.stringify(sortedLinks);
    }

    if (node.tagName === 'sup') {
      const link = node.children.find((n: any) => n.tagName === 'a');

      if (link) {
        // a node example
        // {
        //     "href": "#user-content-fn-3",
        //     "id": "user-content-fnref-3-2",
        //     "dataFootnoteRef": true,
        // }
        // `id` gets a `-2` suffix on repeated references, `href` always ends with the identifier
        const data = linksByHref.get(link.properties?.href);

        if (data) link.properties['data-link'] = JSON.stringify(data);
      }
    }
  });
};
