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
  for (const path of ['/v1/training','/v1/study/analyze','/v1/drills/preview']) {
    const r = await worker.fetch(post(path), paired());
    assert.equal(r.status,401);
  }
  assert.equal(relay.mock.callCount(), 0);
});

function paired() {
  return {...events(), SUPABASE_URL:'https://db.example.org', SUPABASE_SECRET_KEY:'fake-key',
    GTOW_SYNC_PEPPER:'p'.repeat(32)};
}

test('browser reads never go to the event origin, even if Supabase is unavailable',async t=>{
  const urls=[];
  t.mock.method(globalThis,'fetch', async url=>{
    urls.push(new URL(url.url || url).hostname);
    return Response.json({message:'offline'}, {status:503});
  });
  const response=await worker.fetch(authorized('/v1/training'),paired());
  assert.equal(response.status,503);
  assert.ok(urls.length && urls.every(u=>u==='db.example.org'));
});

function authorized(path) {
  return new Request('https://api.ai-poker-wizard.app'+path, {method:'POST',
    headers:{authorization:'Device '+'t'.repeat(42)},body:'{}'});
}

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
  for(const update of [privateCommand("/settoken@mybot test"),
                       {...privateCommand("/help"),quoted:"/settoken test"}]) {
    assert.equal((await worker.fetch(telegram(update),e)).status,503);
  }
  assert.deepEqual(e.sent,[]);
});

test('only new operations go to the queue, never the device authentication', async t => {
  const e=paired();
  t.mock.method(globalThis,'fetch',async url=>{
    const target=new URL(url.url || url);
    assert.equal(target.hostname,'db.example.org');
    if(target.pathname.endsWith('/gtow_sync_devices')) return Response.json([{id:'dev',user_id:17}]);
    assert.ok(target.pathname.endsWith('/rpc/submit_companion_operation'));
    return Response.json('accepted');
  });
  const response=await worker.fetch(authorized('/v1/study/analyze'),e);
  assert.equal(response.status,202);
  const {ticket}=await response.json();
  assert.ok(ticket);
  await worker.fetch(authorized('/v1/operations/result'),e);
  assert.deepEqual(e.sent,[{kind:'operation',ticket}]);
});

test('scheduled work uses event time and retries an incomplete delivery',async t=>{
  const e={...paired(),OWNER_CHAT_ID:'17',APW_HAND_KEY:'internal'};
  const stamp=Date.parse('2026-12-20T13:00Z');
  t.mock.method(Date,'now',()=>stamp+1000);
  await worker.scheduled({cron:'0 13 * * SUN',scheduledTime:stamp},e);
  assert.deepEqual(e.sent,[{kind:'cron',job:'weekly_scorecard',scheduled_at:stamp}]);
  let ok=false;
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    const target=new URL(new Request(url,init).url);
    assert.equal(target.host,'db.example.org');
    assert.equal(target.searchParams.get('user_id'),'eq.17');
    return Response.json([{user_id:17,gto_access_token:'fake',gto_access_token_exp:'2099-01-01'}]);
  });
  e.HANDS={async fetch(url,options){
    assert.equal(JSON.parse(options.body).uid,17);
    assert.equal(JSON.parse(options.body).path,'jobs/weekly');
    assert.equal(options.redirect,'manual');
    return ok?Response.json({next:null}):new Response('');
  }};
  const message={body:{...e.sent[0],uid:17},ack(){this.done=true},retry(){this.again=true}};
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
  assert.deepEqual(e.sent,[{kind:'ingest',uid:123,request_id:'test'}]);
  e.EVENTS.send=async()=>{throw Error('queue offline')};
  assert.equal((await worker.fetch(request(),e)).status,503);
});

test('completed ticket redelivery never wakes Python or repeats a write', async t=>{
  const urls=[];
  t.mock.method(globalThis,'fetch',async url=>{
    urls.push(new URL(url.url || url).pathname);
    return Response.json({state:'done'});
  });
  const message={body:{kind:'operation',ticket:'t'.repeat(32)},ack(){this.done=true},retry(){this.again=true}};
  await worker.queue({messages:[message]},paired());
  assert.deepEqual(urls,['/rest/v1/rpc/claim_companion_operation']);
  assert.ok(message.done && !message.again);
});

function privateCommand(text) {
  return {update_id:19,message:{chat:{type:'private',id:17},from:{id:17},text,
    entities:[{type:'bot_command',offset:0,length:text.split(/\s/)[0].length}]}};
}

test('short commands reach the normal deduplication check without a queue hop', async t=>{
  const e={...paired(),BOT_TOKEN:'test'};
  const claims=[], dispatched=[];
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    if(new URL(url).pathname.endsWith('/rpc/claim_telegram_command')) {
      claims.push(JSON.parse(init.body).p_command);
      return Response.json({claimed:false});
    }
    return Response.json([]);
  });
  e.HANDS={fetch:async (_,init)=>{
    dispatched.push(JSON.parse(init.body).body);
    return Response.json({next:null});
  }};
  for(const text of ['/help','/start','/devices','/live','/live Eff 20bb']) {
    assert.equal((await worker.fetch(telegram(privateCommand(text)),e)).status,200);
  }
  assert.deepEqual(e.sent,[]);
  assert.deepEqual(claims,['/help','/start','/devices']);
  assert.deepEqual(dispatched,[privateCommand('/live'),privateCommand('/live Eff 20bb')]);
});

test('failed fast deliveries retain the original update for retry and long work stays queued', async t=>{
  const e={...paired(),BOT_TOKEN:'test'};
  const calls=t.mock.method(globalThis,'fetch',async ()=>Response.json({}, {status:503}));
  const slow=privateCommand('/ingest');
  const plain=privateCommand('/live');
  plain.message.entities=[];
  const fast=privateCommand('/help');
  for(const update of [slow,plain]) assert.equal((await worker.fetch(telegram(update),e)).status,200);
  assert.equal(calls.mock.callCount(),0);
  assert.equal((await worker.fetch(telegram(fast),e)).status,200);
  assert.ok(calls.mock.callCount()>0);
  assert.deepEqual(e.sent,[slow,plain,fast].map(update=>({kind:'telegram',update})));
});
