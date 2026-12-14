import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const {
  SwipeHarbor,
  SwipeHarborApi,
  SwipeHarborApiError,
  executeSwipeHarborOperation,
} = require('./dist/index.js');

function createMockFetch(handler) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    return handler(url, init, calls.length);
  };
  return { fetchImpl, calls };
}

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async text() {
      return typeof body === 'string' ? body : JSON.stringify(body);
    },
  };
}

test('package.json declares valid n8n community node metadata and Media Atlas branding', () => {
  assert.equal(pkg.n8n.n8nNodesApiVersion, 1);
  assert.equal(pkg.author.name, 'Media Atlas');
  assert.equal(pkg.author.email, 'contact@mediaatl.as');
  for (const rel of [...pkg.n8n.credentials, ...pkg.n8n.nodes]) {
    assert.ok(fs.existsSync(path.resolve(rel)), `Missing compiled artifact: ${rel}`);
  }
  const cred = new SwipeHarborApi();
  assert.equal(cred.name, 'swipeHarborApi');
  const node = new SwipeHarbor();
  assert.equal(node.description.name, 'swipeHarbor');
});

test('all 7 OpenAPI v1 operations hit exact paths with Bearer auth header', async () => {
  const cases = [
    ['searchAds', { q: 'joint pain', platform: 'newsbreak', days: '7', sort: 'most_seen' }, '/api/v1/ads/search', 'q=joint+pain&platform=newsbreak&sort=most_seen&days=7'],
    ['getAdEvidence', { platform: 'rumble', id: 'ad_123' }, '/api/v1/ads/evidence', 'platform=rumble&id=ad_123'],
    ['getHeadlineBank', { q: 'sleep', limit: 5, dedupe: true }, '/api/v1/headlines', 'q=sleep&limit=5&dedupe=true'],
    ['getFunnel', { platform: 'taboola', id: 'tb_99' }, '/api/v1/funnels', 'platform=taboola&id=tb_99'],
    ['getScriptHooks', { q: 'doctor', limit: 3, searchIn: 'transcript' }, '/api/v1/script-hooks', 'q=doctor&searchIn=transcript&limit=3'],
    ['getTranscript', { id: 'rm_42', segmentOffset: 2, sliceScriptHooks: true }, '/api/v1/transcripts', 'platform=rumble&id=rm_42&segmentOffset=2&sliceScriptHooks=true'],
    ['listCategories', { platform: 'youtube', category: 'health' }, '/api/v1/categories', 'platform=youtube&category=health'],
  ];

  for (const [op, params, expectedPath, expectedQuery] of cases) {
    const { fetchImpl, calls } = createMockFetch(() =>
      jsonResponse(200, { ok: true, tool: op, data: { mocked: true } }),
    );
    const out = await executeSwipeHarborOperation(op, params, {
      baseUrl: 'https://swipeharbor.com/',
      apiToken: 'shmcp_test_secret',
      authHeader: 'bearer',
      fetchImpl,
    });
    assert.equal(out.ok, true);
    assert.equal(calls.length, 1);
    const parsed = new URL(calls[0].url);
    assert.equal(parsed.origin, 'https://swipeharbor.com');
    assert.equal(parsed.pathname, expectedPath);
    assert.equal(parsed.searchParams.toString(), expectedQuery);
    assert.equal(calls[0].init.headers.Authorization, 'Bearer shmcp_test_secret');
    assert.equal(calls[0].init.headers['x-api-key'], undefined);
  }
});

test('supports x-api-key auth header mode when configured', async () => {
  const { fetchImpl, calls } = createMockFetch(() =>
    jsonResponse(200, { ok: true, tool: 'listCategories', data: {} }),
  );
  await executeSwipeHarborOperation('listCategories', {}, {
    apiToken: 'shmcp_key_mode',
    authHeader: 'x-api-key',
    fetchImpl,
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.headers['x-api-key'], 'shmcp_key_mode');
  assert.equal(calls[0].init.headers.Authorization, undefined);
});

test('domainPulse hits /api/public/domain-pulse without requiring token and normalizes URL', async () => {
  const { fetchImpl, calls } = createMockFetch(() =>
    jsonResponse(200, { domain: 'example.com', activeAds: 14 }),
  );
  const res = await executeSwipeHarborOperation(
    'domainPulse',
    { domain: 'https://www.Example.com/offer?utm=1' },
    { fetchImpl },
  );
  assert.equal(res.activeAds, 14);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://swipeharbor.com/api/public/domain-pulse?domain=example.com');
  assert.equal(calls[0].init.headers.Authorization, undefined);
});

test('fails closed immediately without network call when API token is missing on /api/v1/*', async () => {
  const { fetchImpl, calls } = createMockFetch(() => jsonResponse(200, { ok: true }));
  await assert.rejects(
    () => executeSwipeHarborOperation('searchAds', { q: 'test' }, { fetchImpl }),
    (err) => err instanceof SwipeHarborApiError && err.status === 401 && err.code === 'MISSING_API_TOKEN',
  );
  assert.equal(calls.length, 0);
});

test('fails closed on 401, 403, 429, and 500 with ZERO retry loops', async () => {
  for (const [status, expectedCode] of [
    [401, 'UNAUTHORIZED'],
    [403, 'FORBIDDEN'],
    [429, 'QUOTA_EXCEEDED'],
    [500, 'HTTP_500'],
  ]) {
    const { fetchImpl, calls } = createMockFetch(() =>
      jsonResponse(status, { ok: false, error: `Denied ${status}` }),
    );
    await assert.rejects(
      () =>
        executeSwipeHarborOperation(
          'searchAds',
          { q: 'coffee' },
          { apiToken: 'shmcp_invalid', fetchImpl },
        ),
      (err) =>
        err instanceof SwipeHarborApiError &&
        err.status === status &&
        err.code === expectedCode &&
        err.retryable === false &&
        err.message.includes(`Denied ${status}`),
    );
    assert.equal(calls.length, 1, `Expected strictly 1 HTTP call (zero retries) for HTTP ${status}`);
  }
});

test('fails closed when HTTP 200 returns non-JSON HTML or ok=false payload', async () => {
  const htmlMock = createMockFetch(() => jsonResponse(200, '<!doctype html><html>Error</html>'));
  await assert.rejects(
    () => executeSwipeHarborOperation('domainPulse', { domain: 'example.com' }, { fetchImpl: htmlMock.fetchImpl }),
    (err) => err instanceof SwipeHarborApiError && err.code === 'INVALID_JSON_RESPONSE',
  );
  assert.equal(htmlMock.calls.length, 1);

  const okFalseMock = createMockFetch(() => jsonResponse(200, { ok: false, error: 'Upstream unavailable' }));
  await assert.rejects(
    () =>
      executeSwipeHarborOperation(
        'listCategories',
        {},
        { apiToken: 'shmcp_valid', fetchImpl: okFalseMock.fetchImpl },
      ),
    (err) => err instanceof SwipeHarborApiError && err.code === 'API_ERROR_PAYLOAD',
  );
});

test('SwipeHarbor.execute integrates with n8n IExecuteFunctions and respects continueOnFail', async () => {
  const node = new SwipeHarbor();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    assert.ok(String(url).includes('/api/public/domain-pulse?domain=brand.io'));
    return jsonResponse(200, { domain: 'brand.io', activeAds: 7 });
  };
  try {
    const mockCtx = {
      getInputData: () => [{ json: {} }],
      getCredentials: async () => ({ baseUrl: 'https://swipeharbor.com', apiToken: '', authHeader: 'bearer' }),
      getNodeParameter: (name) => (name === 'operation' ? 'domainPulse' : name === 'domain' ? 'brand.io' : ''),
      continueOnFail: () => false,
    };
    const [items] = await node.execute.call(mockCtx);
    assert.equal(items.length, 1);
    assert.equal(items[0].json.activeAds, 7);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('ready-to-import workflow JSON templates are valid n8n structures', () => {
  const files = [
    'workflows/daily-competitor-ad-slack-digest.json',
    'workflows/weekly-brand-funnel-audit-to-sheets.json',
  ];
  for (const rel of files) {
    const wf = JSON.parse(fs.readFileSync(new URL(`./${rel}`, import.meta.url), 'utf8'));
    assert.ok(typeof wf.name === 'string' && wf.name.length > 0);
    assert.ok(Array.isArray(wf.nodes) && wf.nodes.length >= 3);
    assert.ok(wf.nodes.some((n) => n.type === 'n8n-nodes-swipeharbor.swipeHarbor'));
    assert.ok(wf.connections && typeof wf.connections === 'object');
    assert.equal(wf.meta.author, 'Media Atlas <contact@mediaatl.as>');
  }
});
