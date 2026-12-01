import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import ts from 'typescript';

test('relative imports in compiled modules and declarations resolve', async () => {
  const files = await readdir('dist', { recursive: true, withFileTypes: true });
  for (const file of files.filter(
    (entry) => entry.isFile() && /\.js$|\.d\.ts$/.test(entry.name),
  )) {
    const full = resolve(file.parentPath, file.name);
    const source = await readFile(full, 'utf8');
    for (const reference of ts.preProcessFile(source, true, true)
      .importedFiles) {
      if (!reference.fileName.startsWith('.')) continue;
      await assert.doesNotReject(
        access(resolve(dirname(full), reference.fileName)),
        `${full}: ${reference.fileName}`,
      );
    }
  }
});
