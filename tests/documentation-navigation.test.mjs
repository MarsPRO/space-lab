import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile('docs/components/reading-order.ts', 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const { readingOrder } = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled).toString('base64')
);

test('reading order follows section order and keeps later guides with their section', () => {
  const entries = [
    { id: 'start', kind: 'document', title: 'Start/Overview', order: 0 },
    { id: 'guide', kind: 'document', title: 'Guides/First guide', order: 1 },
    { id: 'tests', kind: 'document', title: 'Testing/Checks', order: 2 },
    { id: 'api', kind: 'document', title: 'Reference/API', order: 3 },
    { id: 'example', kind: 'examples', title: 'Components/Example', order: 4 },
    {
      id: 'language',
      kind: 'document',
      title: 'Guides/New language',
      order: 21,
    },
  ];
  const ids = (sections) =>
    readingOrder(entries, sections, 'ru').map((entry) => entry.id);
  assert.deepEqual(ids(['Start', 'Guides', 'Testing', 'Reference']), [
    'start',
    'guide',
    'language',
    'tests',
    'api',
  ]);
  assert.deepEqual(ids(['Reference', 'Start', 'Testing', 'Guides']), [
    'api',
    'start',
    'tests',
    'guide',
    'language',
  ]);
});

test('each page table of contents follows the order of its sections', async () => {
  for (const file of await readdir('docs/pages')) {
    if (!file.endsWith('.mdx')) continue;
    const source = await readFile('docs/pages/' + file, 'utf8');
    const toc = source.match(/<TOC>[\s\S]*?<\/TOC>/)?.[0] ?? '';
    const links = [...toc.matchAll(/href="#([^"]+)"/g)].map(
      (match) => match[1],
    );
    const positions = new Map(
      [...source.matchAll(/\bid="([^"]+)"/g)].map((match) => [
        match[1],
        match.index,
      ]),
    );
    for (const id of links) assert.ok(positions.has(id), `${file}: ${id}`);
    assert.deepEqual(
      links,
      [...links].sort(
        (first, second) => positions.get(first) - positions.get(second),
      ),
      file,
    );
  }
});
