import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { createSite } from '../dist/config.js';
import { http, securityFixture } from './security-fixture.mjs';

test(
  'dev server enforces one local browser origin before all Vite routes',
  { timeout: 60_000 },
  async (t) => {
    const { root, config } = await securityFixture();
    const site = await createSite(root, config);
    const server = await createServer({
      ...site,
      server: { ...site.server, port: 0, hmr: false, ws: false },
      optimizeDeps: { noDiscovery: true, include: [] },
    });
    await server.listen();
    const { port, address } = server.httpServer.address();
    const origin = `http://127.0.0.1:${port}`;
    const rpc = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' });
    try {
      await t.test('bind and same-origin requests remain usable', async () => {
        assert.equal(address, '127.0.0.1');
        assert.equal((await http(port, '/index.json')).status, 200);
        assert.equal(
          (
            await http(port, '/mcp', {
              method: 'POST',
              headers: {
                Origin: origin,
                'Content-Type': 'application/json; charset=utf-8',
              },
              body: rpc,
            })
          ).status,
          200,
        );
      });
      await t.test(
        'Host allowlist prevents rebinding on every route',
        async () => {
          for (const path of [
            '/index.json',
            '/preview.html',
            '/mcp',
            '/__space-lab/visual',
          ]) {
            assert.equal(
              (
                await http(port, path, {
                  headers: { Host: `attacker.invalid:${port}` },
                })
              ).status,
              403,
              path,
            );
          }
        },
      );
      await t.test(
        'foreign localhost origins cannot read index or transformed source',
        async () => {
          for (const path of [
            '/index.json',
            '/@fs/' + resolve(root, 'Guide.md').replaceAll('\\', '/'),
            '/preview.html',
          ]) {
            const response = await http(port, path, {
              headers: { Origin: 'http://localhost:19999' },
            });
            assert.equal(response.status, 403, path);
            assert.equal(
              response.headers['access-control-allow-origin'],
              undefined,
            );
          }
        },
      );
      await t.test(
        'Origin-less cross-site and same-site requests are rejected',
        async () => {
          for (const path of [
            '/preview.html',
            '/index.json',
            '/mcp',
            '/__space-lab/visual',
            '/__space-lab/artifacts/' + '0'.repeat(32) + '/current.png',
          ]) {
            for (const site of ['cross-site', 'same-site']) {
              assert.equal(
                (
                  await http(port, path, {
                    headers: { 'Sec-Fetch-Site': site },
                  })
                ).status,
                403,
                `${path} ${site}`,
              );
            }
          }
        },
      );
      await t.test('HTML cannot be framed by a foreign origin', async () => {
        const response = await http(port, '/preview.html');
        assert.equal(response.headers['x-frame-options'], 'SAMEORIGIN');
        assert.match(
          response.headers['content-security-policy'],
          /frame-ancestors 'self'/,
        );
      });
      await t.test('JSON media type is exact, not a substring', async () => {
        for (const path of ['/mcp', '/__space-lab/visual']) {
          assert.equal(
            (
              await http(port, path, {
                method: 'POST',
                headers: {
                  'Content-Type': 'text/plain; note=application/json',
                },
                body: rpc,
              })
            ).status,
            415,
            path,
          );
        }
      });
    } finally {
      await server.close();
    }
  },
);
