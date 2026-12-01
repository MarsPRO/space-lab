import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtemp,
  writeFile,
  mkdir,
  readFile,
  copyFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { spawnSync, spawn } from 'node:child_process';
import { createServer } from 'node:net';

const root = process.cwd();
const npmCli =
  process.env.npm_execpath ??
  resolve(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
function run(file, args, cwd) {
  const result = spawnSync(process.execPath, [file, ...args], {
    cwd,
    encoding: 'utf8',
    timeout: 180_000,
    env: { ...process.env, CI: '1' },
    maxBuffer: 8 * 1024 * 1024,
  });
  assert.equal(
    result.status,
    0,
    `${result.error ?? ''}\n${result.stdout}\n${result.stderr}`,
  );
  return result.stdout;
}
async function freePort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  return port;
}
test(
  'npm-архив работает в независимом проекте: React 18, MD/MDX, примеры, base и MCP',
  { timeout: 300_000 },
  async () => {
    const fixture = await mkdtemp(resolve(tmpdir(), 'space-lab-independent-'));
    console.log(`Потребитель: ${fixture}`);
    const packages = JSON.parse(
      run(
        npmCli,
        ['pack', '--ignore-scripts', '--json', '--pack-destination', fixture],
        root,
      ),
    );
    const packed = Object.values(packages)[0];
    const sourceManifest = JSON.parse(await readFile('package.json', 'utf8'));
    for (const name of [
      sourceManifest.bin['space-lab'],
      ...Object.values(sourceManifest.exports).flatMap((entry) => [
        entry.import,
        entry.types,
      ]),
      'README.md',
      'INSTALL.md',
    ]) {
      assert.ok(
        packed.files.some((file) => file.path === name.replace(/^\.\//, '')),
        name,
      );
    }
    assert.ok(packed.files.some((file) => file.path === 'LICENSE'));
    assert.ok(
      packed.files.every((file) =>
        /^(dist\/|templates\/|package.json$|README.md$|INSTALL.md$|CHANGELOG.md$|LICENSE$)/.test(
          file.path,
        ),
      ),
    );
    assert.ok(packed.files.some((file) => file.path === 'templates/ci.yml'));
    assert.ok(packed.files.some((file) => file.path === 'templates/pages.yml'));
    assert.ok(
      packed.files.some(
        (file) => file.path === 'templates/space-lab.config.mjs',
      ),
    );
    assert.ok(packed.files.some((file) => file.path === 'CHANGELOG.md'));
    await writeFile(
      resolve(fixture, 'package.json'),
      JSON.stringify({
        name: 'independent-docs-check',
        private: true,
        type: 'module',
        devDependencies: {
          '@marspro/space-lab': `file:./${packed.filename}`,
          react: '18.3.1',
          'react-dom': '18.3.1',
          '@types/react': '^18.3.0',
          '@types/node': '^24.0.0',
        },
      }),
    );
    run(npmCli, ['install', '--no-audit', '--no-fund'], fixture);
    const installedRoot = resolve(fixture, 'node_modules/@marspro/space-lab');
    const manifest = JSON.parse(
      await readFile(resolve(installedRoot, 'package.json'), 'utf8'),
    );
    assert.equal(manifest.name, sourceManifest.name);
    assert.equal(manifest.version, sourceManifest.version);
    assert.deepEqual(manifest.exports, sourceManifest.exports);
    assert.deepEqual(manifest.dependencies, sourceManifest.dependencies);
    const imports = Object.keys(manifest.exports).map((name) =>
      name === '.' ? manifest.name : manifest.name + name.slice(1),
    );
    run(
      '--input-type=module',
      [
        '-e',
        `import assert from 'node:assert/strict';
        for (const name of ${JSON.stringify(imports)})
          assert.ok(Object.keys(await import(name)).length, name);`,
      ],
      fixture,
    );
    await copyFile(
      'tests/fixtures/api-compat/consumer.mts',
      resolve(fixture, 'consumer.mts'),
    );
    run(
      resolve(fixture, 'node_modules/typescript/bin/tsc'),
      [
        '--strict',
        '--noEmit',
        '--module',
        'NodeNext',
        '--moduleResolution',
        'NodeNext',
        '--target',
        'ES2022',
        '--types',
        'node,react',
        'consumer.mts',
      ],
      fixture,
    );
    const cli = resolve(installedRoot, 'dist/cli.js');
    assert.equal(run(cli, ['--version'], fixture).trim(), manifest.version);
    assert.match(run(cli, ['--help'], fixture), /init/);
    run(cli, ['init'], fixture);
    const configSource = (base = '/') =>
      `import {defineConfig} from '@marspro/space-lab'; export default defineConfig({name:'Independent project',version:'1.2.3',content:['docs/**/*.{md,mdx,jsx}'],preview:'docs/preview.jsx',defaultLocale:'en',base:${JSON.stringify(base)}});`;
    await mkdir(resolve(fixture, 'docs'));
    await writeFile(
      resolve(fixture, 'space-lab.config.mjs'),
      configSource('/nested/'),
    );
    await writeFile(
      resolve(fixture, 'docs/preview.jsx'),
      `import './product.css'; export default {decorators:[(example, context)=><div data-product-locale={context.locale}>{example}</div>]};`,
    );
    await writeFile(
      resolve(fixture, 'docs/product.css'),
      `body { background: rgb(245, 240, 255); } .consumer-button { font-weight: 700; }`,
    );
    await writeFile(
      resolve(fixture, 'docs/Button.examples.jsx'),
      `import {defineExamples} from '@marspro/space-lab'; import {Localized} from '@marspro/space-lab/react'; function Button({label,disabled,count}){return <button className="consumer-button" disabled={disabled}>{label}<Localized ru="Пример" en="Example"/> {count}</button>;} export default defineExamples({title:{ru:'Components/Кнопка',en:'Components/Button'},component:Button,componentName:'Button',args:{label:'Save',disabled:false,count:1},controls:{label:{type:'text'},disabled:{type:'boolean'},count:{type:'number',min:0}},examples:{Primary:{name:'Primary'},Disabled:{args:{disabled:true}}}});`,
    );
    await writeFile(
      resolve(fixture, 'docs/Guide.mdx'),
      `import {Canvas,Localized} from '@marspro/space-lab/react';\nimport button from './Button.examples';\n\nexport const meta = {title: {ru:'Guide/Обзор',en:'Guide/Overview'}}\n\n# <Localized ru="Обзор проекта" en="Project overview" />\n\n<Canvas of={button} example="Primary" />\n\n[Usage](./Usage.md)`,
    );
    await writeFile(
      resolve(fixture, 'docs/Usage.md'),
      '# Usage\n\nIndependent markdown content.',
    );
    run(cli, ['build', '--output-dir', 'site'], fixture);
    const index = JSON.parse(
      await readFile(resolve(fixture, 'site/index.json'), 'utf8'),
    );
    assert.equal(index.length, 3);
    assert.ok(
      index.some(
        (entry) => entry.id === 'doc:docs--guide' && entry.kind === 'document',
      ),
    );
    assert.deepEqual(
      index.find((entry) => entry.id === 'examples:docs--button').examples,
      ['Primary', 'Disabled'],
    );
    const html = await readFile(resolve(fixture, 'site/index.html'), 'utf8');
    assert.match(html, /Independent project/);
    assert.match(html, /\/nested\/assets\//);
    await writeFile(resolve(fixture, 'space-lab.config.mjs'), configSource());
    const port = await freePort();
    const child = spawn(
      process.execPath,
      [cli, 'dev', '--port', String(port)],
      { cwd: fixture, stdio: 'pipe' },
    );
    let log = '';
    child.stdout.on('data', (chunk) => {
      log += chunk;
    });
    child.stderr.on('data', (chunk) => {
      log += chunk;
    });
    try {
      let ready = false;
      for (let attempt = 0; attempt < 300; attempt++) {
        try {
          ready = (await fetch(`http://127.0.0.1:${port}/index.json`)).ok;
        } catch {
          // Сервер ещё запускается
        }
        if (ready) break;
        if (child.exitCode !== null) break;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      assert.ok(ready, log);
      const rpc = async (method, params = {}) => {
        const response = await fetch(`http://127.0.0.1:${port}/mcp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json, text/event-stream',
          },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
        });
        assert.equal(response.status, 200);
        return response.json();
      };
      const initialized = await rpc('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'test', version: '1' },
      });
      assert.equal(initialized.result.serverInfo.name, 'space-lab');
      assert.equal(initialized.result.protocolVersion, '2025-06-18');
      const pages = await rpc('tools/call', { name: 'list_documents' });
      assert.equal(JSON.parse(pages.result.content[0].text).length, 3);
      const document = await rpc('tools/call', {
        name: 'read_document',
        arguments: { id: 'docs--usage' },
      });
      assert.ok(
        document.result.content[0].text.includes(
          'Independent markdown content',
        ),
      );
    } finally {
      child.kill();
      if (child.exitCode === null)
        await new Promise((resolve) => child.once('exit', resolve));
    }
  },
);
