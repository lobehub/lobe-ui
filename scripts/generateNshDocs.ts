import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { format, resolveConfig } from 'prettier';
import ts from 'typescript';

// Bundle the actual TSX files for offline reading. NSH has no ?raw imports.
const root = fileURLToPath(new URL('../packages/nsh/', import.meta.url));
const docs = path.join(root, 'docs');
const config = ts.getParsedCommandLineOfConfigFile(
  path.join(docs, 'tsconfig.json'),
  {},
  {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic(error) {
      throw new Error(String(error.messageText));
    },
  },
);
if (!config || config.errors.length)
  throw new Error('Run nsh check in packages/nsh/docs to generate NSH type definitions first.');
const groups = ['General', 'Layout', 'Navigation', 'DataEntry', 'DataDisplay', 'Feedback', 'Chat'];
const entries = ['src/index.ts', 'src/chat.tsx'].map((file) => path.join(root, file));
const program = ts.createProgram([...entries, ...config.fileNames], config.options);
const checker = program.getTypeChecker();
const components = new Map<string, ts.FunctionDeclaration>();
for (const entry of entries) {
  const module = checker.getSymbolAtLocation(program.getSourceFile(entry)!)!;
  for (const item of checker.getExportsOfModule(module)) {
    const symbol = item.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(item) : item;
    const decl = symbol.valueDeclaration;
    if (decl && ts.isFunctionDeclaration(decl) && /^[A-Z]/.test(item.name))
      components.set(item.name, decl);
  }
}

const imports: string[] = [];
const rows: string[] = [];
const web = process.argv.includes('--web');
const pages = path.resolve(root, '../../docs/nsh/pages');
if (web) mkdirSync(pages, { recursive: true });
// Rewriting every page triggers a full route refresh per file in docs-kit dev.
function writeChanged(file: string, content: string) {
  if (existsSync(file) && readFileSync(file, 'utf8') === content) return;
  writeFileSync(file, content);
}
const slugs: string[] = [];
for (const group of groups) {
  const dir = path.join(docs, 'examples', group);
  const files = ts.sys.readDirectory(dir, ['.tsx']).sort();
  for (const file of files) {
    const name = file.slice(dir.length + 1, -4);
    const decl = components.get(name);
    if (!decl) throw new Error('Unknown or duplicate component ' + name);
    components.delete(name);
    const example = program.getSourceFile(file)!;
    const used = new Set<string>();
    let rendered = false;
    function visit(node: ts.Node) {
      if (
        (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
        node.tagName.getText(example) === name
      ) {
        rendered = true;
        for (const attr of node.attributes.properties)
          if (ts.isJsxAttribute(attr)) used.add(attr.name.getText(example));
      }
      ts.forEachChild(node, visit);
    }
    visit(example);
    const comment = example.text.match(/\/\*\*\s*([\s\S]*?)\s*\*\//);
    if (!rendered || !comment)
      throw new Error('Expected a description and a live ' + name + ' example');
    const description = comment[1].replaceAll(/\s*\n\s*\*?\s*/g, ' ');
    const source = example.text.replace(comment[0] + '\n', '').trim();
    const props = checker
      .getTypeAtLocation(decl.parameters[0])
      .getProperties()
      .flatMap((prop) => {
        // Skip generic native host attributes unless the example uses them.
        const own = prop.declarations?.some((d) =>
          d.getSourceFile().fileName.startsWith(path.join(root, 'src') + '/'),
        );
        if (!own && !used.has(prop.name)) return [];
        const type = checker
          .typeToString(
            checker.getTypeOfSymbolAtLocation(prop, decl),
            decl,
            ts.TypeFormatFlags.NoTruncation,
          )
          .replaceAll('import("nsh").', '')
          .replace(/ \| undefined$/, '');
        return [{ name: prop.name, type, required: !(prop.flags & ts.SymbolFlags.Optional) }];
      })
      .sort((a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name));
    imports.push(`import { Example as ${name} } from './examples/${group}/${name}';`);
    const category = group.replace('Data', 'Data ');
    if (web) {
      const slug = name.replaceAll(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase();
      slugs.push(slug);
      const table = props.map(({ name, required, type }) => {
        // Template literal types contain backticks and MDX would evaluate their braces.
        const ticks = type.includes('`') ? '``' : '`';
        const code = ticks + ' ' + type.replaceAll('|', '\\|') + ' ' + ticks;
        return ['', '`' + name + '`', code, required ? 'Yes' : 'No', ''].join(' | ').trim();
      });
      const reactSource = readFileSync(
        path.join(pages, '..', 'react', name + '.tsx'),
        'utf8',
      ).trim();
      const mdx = [
        '---',
        'title: ' + name,
        'description: ' + JSON.stringify(description),
        'category: ' + category,
        'route: /nsh/' + slug,
        '---',
        '',
        "import { NshPreview, PreviewSource } from '../Preview';",
        `import { Example as ReactExample } from '../react/${name}';`,
        '',
        '## Preview',
        '',
        '<NshPreview name="' + name + '" react={ReactExample}>',
        '',
        '## Example',
        '',
        ...[
          ['NSH', source],
          ['React', reactSource],
        ].flatMap(([renderer, code]) => [
          '<PreviewSource renderer="' + renderer + '">',
          '',
          ...(renderer === 'NSH'
            ? ['[Install Lobe UI and run this example](/nsh/getting-started)', '']
            : []),
          '```tsx',
          code,
          '```',
          '',
          '</PreviewSource>',
          '',
        ]),
        '</NshPreview>',
        '',
        ...(table.length
          ? [
              '## Props',
              '',
              'These props apply to the NSH component.',
              '',
              '| Name | Type | Required |',
              '| --- | --- | --- |',
              ...table,
              '',
            ]
          : []),
      ].join('\n');
      writeChanged(path.join(pages, slug + '.mdx'), mdx);
    }
    const metadata = JSON.stringify({ name, category, description, source, props });
    rows.push(`{ Demo: ${name}, ${metadata.slice(1)}`);
  }
}
if (components.size) throw new Error('Missing NSH examples: ' + [...components.keys()].join(', '));
const out = path.join(docs, 'catalog.ts');
const result = await format(
  '// Generated by scripts/generateNshDocs.ts. Edit examples/ instead.\n' +
    imports
      .sort((a, b) => a.split('from ')[1].localeCompare(b.split('from ')[1], 'en'))
      .join('\n') +
    '\n\nexport const pages = [' +
    rows.join(',\n') +
    '];\n',
  { ...(await resolveConfig(out)), parser: 'typescript' },
);
if (web) {
  writeChanged(path.join(pages, 'manifest.json'), JSON.stringify(slugs) + '\n');
} else if (process.argv.includes('--check')) {
  if (readFileSync(out, 'utf8') !== result)
    throw new Error('NSH documentation is stale. Run pnpm exec tsx scripts/generateNshDocs.ts');
} else writeChanged(out, result);
