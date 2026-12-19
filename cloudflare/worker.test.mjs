import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';

const env = {APW_ORIGIN_KEY: 'test-origin'};
const post = path => new Request('https://api.ai-poker-wizard.app' + path,
  {method:'POST', headers:{'x-apw-origin':'untrusted',authorization:'Device test'},body:'{}'});

test('public requests cannot schedule jobs or select an arbitrary origin', async t => {
  const relay = t.mock.method(globalThis, 'fetch', async () => Response.json({}));
  for (const path of ['/v1/cron','/v1//evil','/v1/training/../cron']) {
    assert.equal((await worker.fetch(post(path), env)).status, 404);
  }
  assert.equal(relay.mock.callCount(), 0);
  await worker.fetch(post('/v1/training'), env);
  const [url, options] = relay.mock.calls[0].arguments;
  assert.equal(url, 'https://origin.ai-poker-wizard.app/v1/training');
  assert.equal(options.headers['X-APW-Origin'], 'test-origin');
  assert.equal(options.headers.Authorization, 'Device test');
});

test('cron passes the scheduled instant and rejects failed delivery', async t => {
  const relay = t.mock.method(globalThis, 'fetch', async () => new Response('', {status:503}));
  await assert.rejects(worker.scheduled({cron:'0 13 * * SUN', scheduledTime:500}, env));
  assert.deepEqual(JSON.parse(relay.mock.calls[0].arguments[1].body),
    {job:'weekly_scorecard',scheduled_at:500});
});

test('Workers runtime supports manual redirect and never passes an origin redirect to Chrome', async t => {
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    if (!['follow','manual'].includes(init.redirect)) throw new TypeError('Unsupported Workers redirect');
    return Response.redirect('https://example.org', 307);
  });
  const response = await worker.fetch(post('/v1/training'), env);
  assert.equal(response.status, 502);
  assert.equal(response.headers.get('Location'), null);
});
