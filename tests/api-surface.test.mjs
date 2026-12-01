import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import ts from 'typescript';

const options = {
  strict: true,
  skipLibCheck: false,
  noEmit: true,
  types: ['node', 'react'],
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
};

test('public exports and consumer types remain compatible with 1.2.1', async () => {
  const baseline = JSON.parse(
    await readFile('tests/fixtures/api-compat/released-api.json', 'utf8'),
  );
  const manifest = JSON.parse(await readFile('package.json', 'utf8'));
  for (const [name, entry] of Object.entries(baseline.exports))
    assert.deepEqual(manifest.exports[name], entry, name);
  const fixture = resolve('tests/fixtures/api-compat/consumer.mts');
  const program = ts.createProgram(
    [
      fixture,
      ...Object.values(manifest.exports).map((entry) => resolve(entry.types)),
    ],
    options,
  );
  const diagnostics = ts.getPreEmitDiagnostics(program);
  assert.equal(
    diagnostics.length,
    0,
    diagnostics
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'))
      .join('\n'),
  );
  const checker = program.getTypeChecker();
  for (const [key, names] of Object.entries(baseline.symbols)) {
    const file = program.getSourceFile(resolve(manifest.exports[key].types));
    const exported = checker
      .getExportsOfModule(checker.getSymbolAtLocation(file))
      .map((symbol) => symbol.name);
    assert.deepEqual(
      names.filter((name) => !exported.includes(name)),
      [],
      key,
    );
  }
});
