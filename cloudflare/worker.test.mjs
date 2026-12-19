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


test('Workers runtime supports manual redirect and never passes an origin redirect to Chrome', async t => {
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    if (!['follow','manual'].includes(init.redirect)) throw new TypeError('Unsupported Workers redirect');
    return Response.redirect('https://example.org', 307);
  });
  const response = await worker.fetch(post('/v1/training'), env);
  assert.equal(response.status, 502);
  assert.equal(response.headers.get('Location'), null);
});

function events() {
  const sent = [];
  return { ...env, sent, TELEGRAM_WEBHOOK_SECRET:'w'.repeat(48),
    EVENTS:{send:async item=>{ sent.push(item); }} };
}
function telegram(payload,secret='w'.repeat(48)) {
  return new Request('https://api.ai-poker-wizard.app/telegram', {method:'POST',
    headers:{'X-Telegram-Bot-Api-Secret-Token':secret},body:JSON.stringify(payload)});
}

test('webhook authenticates before durable enqueue and does not ack failed sends', async () => {
  const e = events();
  const update = {update_id:17,message:{text:'hello'}};
  assert.equal((await worker.fetch(telegram(update,'fake'),e)).status,403);
  assert.deepEqual(e.sent,[]);
  assert.equal((await worker.fetch(telegram(update),e)).status,200);
  assert.deepEqual(e.sent,[{kind:'telegram',update}]);
  e.EVENTS.send=async()=>{throw new Error('unavailable')};
  assert.equal((await worker.fetch(telegram(update),e)).status,503);
});

test('manual credentials bypass queue storage and cannot redirect', async t => {
  const e=events();
  t.mock.method(globalThis,'fetch',async()=>Response.redirect('https://example.com/',302));
  const update={update_id:31,message:{text:'/settoken@mybot test'}};
  assert.equal((await worker.fetch(telegram(update),e)).status,503);
  assert.deepEqual(e.sent,[]);
});

test('only new operations go to the queue, never the device authentication', async t => {
  const e=events();
  t.mock.method(globalThis,'fetch',async()=>Response.json({ticket:'abc'},
    {status:202,headers:{'X-APW-Enqueue':'1'}}));
  assert.equal((await worker.fetch(post('/v1/study/analyze'),e)).status,202);
  await worker.fetch(post('/v1/operations/result'),e);
  assert.deepEqual(e.sent,[{kind:'operation',ticket:'abc'}]);
});

test('scheduled work uses event time and retries an incomplete delivery',async t=>{
  const e=events();
  await worker.scheduled({cron:'0 13 * * SUN',scheduledTime:500},e);
  assert.deepEqual(e.sent,[{kind:'cron',job:'weekly_scorecard',scheduled_at:500}]);
  let ok=false;
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    assert.equal(url,'https://origin.ai-poker-wizard.app/v1/events');
    assert.equal(init.headers['X-APW-Origin'],e.APW_ORIGIN_KEY);
    return new Response(ok?'\nOK':'\n');
  });
  const message={body:e.sent[0],ack(){this.done=true},retry(){this.again=true}};
  await worker.queue({messages:[message]},e);
  assert.ok(message.again && !message.done);
  ok=true;
  await worker.queue({messages:[message]},e);
  assert.ok(message.done);
});

test('ingest enters the queue only after authenticated durable admission', async t=>{
  const e={...events(),SUPABASE_URL:'https://db.example.org',
    SUPABASE_SECRET_KEY:'test-only-key',GTOW_SYNC_PEPPER:'t'.repeat(32)};
  let accepted=false;
  t.mock.method(globalThis,'fetch',async (url, options)=>{
    const target=new URL(new Request(url,options).url);
    if(target.pathname.endsWith('/gtow_sync_devices'))
      return Response.json(accepted?[{id:'dev',user_id:123}]:[]);
    assert.ok(target.pathname.endsWith('/rpc/enqueue_gtow_ingest_request'));
    return Response.json([{request_id:'test',request_status:'pending',reused:false}]);
  });
  const request=()=>new Request('https://api.ai-poker-wizard.app/ingest',
    {method:'POST',headers:{authorization:'Device '+'t'.repeat(42)}});
  assert.equal((await worker.fetch(request(),e)).status,401);
  assert.deepEqual(e.sent,[]);
  accepted=true;
  assert.equal((await worker.fetch(request(),e)).status,200);
  assert.deepEqual(e.sent,[{kind:'ingest'}]);
});
