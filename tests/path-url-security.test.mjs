import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile, symlink, readFile, mkdtemp } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { createSite } from '../dist/config.js';
import { securityFixture, http } from './security-fixture.mjs';
import { artifactMiddleware, captureExample } from '../dist/node/visual.js';
import { createHash } from 'node:crypto';
import { objectValue, argsFromUrl } from '../dist/runtime/url.js';
import { spawnSync } from 'node:child_process';

const marker = 'Space Lab generated site\n';
test('visual capture refuses existing artifact leaf links before opening Chrome', async () => {
  const { root, config } = await securityFixture();
  const outside = await mkdtemp(resolve(tmpdir(), 'space-lab-write-outside-'));
  const target = resolve(outside, 'fixture.txt');
  await writeFile(target, 'KEEP');
  const key = createHash('sha256')
    .update(
      JSON.stringify(['examples:probe', 'Default', 'ru', 'light', 1280, 800]),
    )
    .digest('hex')
    .slice(0, 32);
  const folder = resolve(root, 'node_modules/.cache/space-lab/visual', key);
  await mkdir(folder, { recursive: true });
  // Junctions exercise lstat's symbolic-link boundary without Windows file-link privileges.
  await symlink(outside, resolve(folder, 'current.png'), 'junction');
  await assert.rejects(
    captureExample(root, config, 'http://127.0.0.1:1', {
      page: 'examples:probe',
      example: 'Default',
    }),
    /symbolic link/i,
  );
  assert.equal(await readFile(target, 'utf8'), 'KEEP');
});
test('artifact HTTP refuses a symlink outside the project', async () => {
  const { root } = await securityFixture();
  const outside = await mkdtemp(
    resolve(tmpdir(), 'space-lab-artifact-outside-'),
  );
  await writeFile(resolve(outside, 'current.png'), 'OUTSIDE FIXTURE');
  const folder = resolve(root, 'node_modules/.cache/space-lab/visual');
  await mkdir(folder, { recursive: true });
  const key = 'a'.repeat(32);
  await symlink(outside, resolve(folder, key), 'junction');
  const server = createServer(artifactMiddleware(root));
  try {
    await new Promise((done) => server.listen(0, '127.0.0.1', done));
    const response = await http(server.address().port, `/${key}/current.png`);
    assert.equal(response.status, 404);
    assert.equal(response.body.includes('OUTSIDE FIXTURE'), false);
  } finally {
    await new Promise((done) => server.close(done));
  }
});
test('output refuses junction aliases of protected directories, including missing descendants', async () => {
  const { root, config } = await securityFixture();
  await mkdir(resolve(root, 'src'));
  await writeFile(resolve(root, 'src/valuable.txt'), 'DO NOT DELETE');
  await writeFile(resolve(root, 'src/.space-lab-build'), marker);
  await symlink(resolve(root, 'src'), resolve(root, 'out'), 'junction');
  for (const output of ['out', 'out/missing']) {
    await assert.rejects(
      createSite(root, config, output),
      /separate build folder|protected|symlink/i,
      output,
    );
  }
  assert.equal(
    await readFile(resolve(root, 'src/valuable.txt'), 'utf8'),
    'DO NOT DELETE',
  );
});
test('output marker must be a real file with exact engine content', async () => {
  const { root, config } = await securityFixture();
  await mkdir(resolve(root, 'unrelated/.space-lab-build'), { recursive: true });
  await assert.rejects(
    createSite(root, config, 'unrelated'),
    /unrelated directory/,
  );
  await mkdir(resolve(root, 'fake'));
  await writeFile(
    resolve(root, 'fake/.space-lab-build'),
    'not an engine marker',
  );
  await assert.rejects(createSite(root, config, 'fake'), /unrelated directory/);
  await mkdir(resolve(root, 'site'));
  await writeFile(resolve(root, 'site/.space-lab-build'), marker);
  assert.equal(
    (await createSite(root, config, 'site')).build.emptyOutDir,
    true,
  );
});
test('default site build preserves project docs and refuses an unrelated output folder', async () => {
  const foreign = await securityFixture();
  await mkdir(resolve(foreign.root, 'space-lab-docs'));
  const foreignFile = resolve(foreign.root, 'space-lab-docs/valuable.txt');
  await writeFile(foreignFile, 'KEEP');
  await assert.rejects(
    createSite(foreign.root, foreign.config),
    /unrelated directory/,
  );
  assert.equal(await readFile(foreignFile, 'utf8'), 'KEEP');

  const { root, config } = await securityFixture();
  for (const directory of ['docs', 'doc']) {
    await mkdir(resolve(root, directory));
    await writeFile(resolve(root, directory, 'Keep.md'), '# Keep my document');
  }
  await mkdir(resolve(root, 'space-lab-docs'));
  await writeFile(resolve(root, 'space-lab-docs/.space-lab-build'), marker);
  await writeFile(
    resolve(root, 'space-lab-docs/Old.md'),
    '# Old generated page',
  );
  const site = await createSite(root, { ...config, content: ['**/*.md'] });
  assert.equal(site.build.outDir, resolve(root, 'space-lab-docs'));
  await writeFile(
    resolve(root, 'space-lab.config.mjs'),
    'export default ' + JSON.stringify({ ...config, content: ['**/*.md'] }),
  );
  const result = spawnSync(
    process.execPath,
    [resolve('dist/cli.js'), 'build'],
    {
      cwd: root,
      encoding: 'utf8',
      timeout: 60_000,
      maxBuffer: 8 * 1024 * 1024,
    },
  );
  assert.equal(
    result.status,
    0,
    `${result.error ?? ''}\n${result.stdout}\n${result.stderr}`,
  );
  for (const directory of ['docs', 'doc'])
    assert.equal(
      await readFile(resolve(root, directory, 'Keep.md'), 'utf8'),
      '# Keep my document',
    );
  assert.equal(
    await readFile(resolve(root, 'space-lab-docs/.space-lab-build'), 'utf8'),
    marker,
  );
  const entries = JSON.parse(
    await readFile(resolve(root, 'space-lab-docs/index.json'), 'utf8'),
  );
  assert.equal(entries.length, 3);
});

test('URL args require object values and strip prototype keys at every depth', () => {
  const parse = (values) =>
    argsFromUrl(
      new URLSearchParams({
        args: `{"page":"examples:probe","example":"Default","values":${values}}`,
      }),
      'examples:probe',
      'Default',
    );
  assert.deepEqual(parse('[]'), {});
  assert.deepEqual(
    parse(
      '{"constructor":"x","nested":{"__proto__":{"polluted":true},"safe":1},"list":[{"prototype":1,"safe":2}]}',
    ),
    { nested: { safe: 1 }, list: [{ safe: 2 }] },
  );
  assert.equal({}.polluted, undefined);
});
test('URL JSON rejects excessive size, depth and node count without throwing', () => {
  assert.deepEqual(
    objectValue(JSON.stringify({ value: 'x'.repeat(1_000_001) })),
    {},
  );
  const deep = '{"x":'.repeat(40) + '0' + '}'.repeat(40);
  assert.deepEqual(objectValue(deep), {});
  assert.deepEqual(
    objectValue(JSON.stringify({ x: Array.from({ length: 10_001 }, () => 1) })),
    {},
  );
  assert.deepEqual(
    objectValue('{"safe":"<img onerror=alert(1)>","nested":{"ok":1}}'),
    { safe: '<img onerror=alert(1)>', nested: { ok: 1 } },
  );
});
