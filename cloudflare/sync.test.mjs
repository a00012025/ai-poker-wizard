import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { syncFetch } from './sync.ts';

const env = {
  SUPABASE_URL: 'https://db.example.org',
  SUPABASE_SECRET_KEY: 'test-only-key',
  GTOW_SYNC_PEPPER: 't'.repeat(32),
};
const request = (path, options) => new Request('https://api.example.org/gtow-sync' + path, options);

test('an unconfigured service fails closed and preflight needs no privileged bindings', async () => {
  const noKey = await syncFetch(request('/health'), {});
  assert.equal(noKey.status, 503);
  const origin = 'chrome-extension://test';
  const preflight = await syncFetch(request('/status', {method: 'OPTIONS', headers: {origin}}), {});
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
});

test('anonymous and revoked devices cannot read status or trigger ingest', async (t) => {
  const db = t.mock.method(globalThis, 'fetch', async () => Response.json([]));
  assert.equal((await syncFetch(request('/status'), env)).status, 401);
  assert.equal(db.mock.callCount(), 0);
  const headers = {authorization: 'Device ' + 'x'.repeat(42)};
  const response = await syncFetch(request('/ingest', {method: 'POST', headers}), env);
  assert.equal(response.status, 401);
  assert.equal(db.mock.callCount(), 1);
});

test('ingest status respects device binding and returns only the expected public fields', async t => {
  const secret = 'd'.repeat(40);
  const hash = createHmac('sha256', env.GTOW_SYNC_PEPPER).update('device:v1:' + secret).digest('hex');
  const id = '00000000-0000-4000-8000-000000000010';
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const req = new Request(url,options);
    const target = new URL(req.url);
    calls.push({target, req});
    if (target.pathname.endsWith('/gtow_sync_devices')) return Response.json([{id:'one', user_id:'private'}]);
    return Response.json([{request_status:'done', user_id:'private', result:'success'}]);
  });
  const response = await syncFetch(request('/ingest/status?id=' + id, {headers: {authorization:'Device ' + secret}}), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {status:'done', result:'success'});
  const device = calls.find(x => x.target.pathname === '/rest/v1/gtow_sync_devices');
  assert.equal(device.target.searchParams.get('credential_hash'), 'eq.' + hash);
  assert.equal(device.target.searchParams.get('revoked_at'), 'is.null');
  const status = calls.find(x => x.target.pathname === '/rest/v1/rpc/get_gtow_ingest_request');
  assert.deepEqual(await status.req.json(), {p_request_id:id, p_credential_hash:hash});
});

test('health checks are scoped to this request, including missing database bindings', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, {status:200}));
  assert.equal((await syncFetch(request('/health'), env)).status, 200);
  assert.equal((await syncFetch(request('/health'), {GTOW_SYNC_PEPPER:env.GTOW_SYNC_PEPPER})).status, 503);
});

test('misconfigured database URL is not reflected to the client', async () => {
  const response = await syncFetch(request('/health'), {...env, SUPABASE_URL:'misconfigured'});
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {error:'SERVICE_NOT_CONFIGURED'});
});
