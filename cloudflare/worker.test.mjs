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
function queuedTelegram(sent,updates) {
  assert.equal(sent.length,updates.length);
  for(const [i,event] of sent.entries()) {
    const {trace_id,webhook_at,queued_at}=event;
    assert.ok(Number.isSafeInteger(webhook_at) && webhook_at<=queued_at);
    assert.match(trace_id,/^[0-9a-f-]{36}$/);
    assert.ok(Number.isSafeInteger(queued_at));
    assert.deepEqual(event,{kind:"telegram",update:updates[i],trace_id,webhook_at,queued_at});
  }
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
  queuedTelegram(e.sent,[update]);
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
  const slow=privateCommand('/review');
  const plain=privateCommand('/live');
  plain.message.entities=[];
  const fast=privateCommand('/help');
  for(const update of [slow,plain]) assert.equal((await worker.fetch(telegram(update),e)).status,200);
  assert.equal(calls.mock.callCount(),0);
  assert.equal((await worker.fetch(telegram(fast),e)).status,200);
  assert.ok(calls.mock.callCount()>0);
  queuedTelegram(e.sent,[slow,plain,fast]);
});

test('private command aliases and menu clicks start before any queue delivery',async t=>{
  const env=paired(), seen=[];
  env.HANDS={fetch:async (_,init)=>{
    seen.push(JSON.parse(init.body).body.update_id);
    return Response.json({next:null});
  }};
  t.mock.method(globalThis,'fetch',async ()=>Response.json([]));
  const commands=['lives','live_sessions','sessions','online_sessions','queue','training','drills',
    'plan','fullingest','ingest','schedule','report','logout','lives@study_bot'];
  const menus=['lvs:42','lvpg:42:1','lvwhy:42:0','lvadd:1:0','lvr:42:0','qex:2','qpg:1',
    'qsrc:1','qcl:1','daily:map','daily:stats','daily:plan','daily:pick:1:0:rfi','fullingest:cancel'];
  const updates=commands.map(name=>privateCommand('/'+name));
  for(const data of menus) {
    const message=privateCommand('/help').message;
    updates.push({callback_query:{id:'id',message,from:message.from,data}});
  }
  for(const [i,update] of updates.entries()) {
    update.update_id=i+1;
    assert.equal((await worker.fetch(telegram(update),env)).status,200);
  }
  assert.deepEqual(seen,updates.map(u=>u.update_id));
  assert.deepEqual(env.sent,[]);
});

test('slow private uploads signal activity only after durable admission',async()=>{
  for(const content of [{text:'AA'},{photo:[{file_id:'a'}]},{document:{file_id:'a'}}]) {
    const e=events();
    const update={update_id:7,message:{from:{id:17},chat:{id:17,type:'private'},...content}};
    const result=await worker.fetch(telegram(update),e);
    assert.equal((await result.json()).method,'sendChatAction');
    queuedTelegram(e.sent,[update]);
    e.EVENTS.send=async()=>{throw Error('offline')};
    assert.equal((await worker.fetch(telegram(update),e)).status,503);
  }
});

test('queued coach buttons stop the spinner on receipt and preserve the original actor',async()=>{
  for(const data of ['lvd:live:123', 'fq:0', 'src2:abc:1', 'drills:rfi','daily:build']) {
    const e=events();
    const message=privateCommand('/help').message;
    const update={update_id:9,callback_query:{id:'button',message,from:message.from,data}};
    const result=await worker.fetch(telegram(update),e);
    const receipt=await result.json();
    assert.equal(receipt.method,'answerCallbackQuery');
    assert.equal(receipt.callback_query_id,'button');
    assert.deepEqual(e.sent[0].update.callback_query.from,message.from);
    const other={...update,callback_query:{...update.callback_query,from:{id:41}}};
    assert.equal(await (await worker.fetch(telegram(other),e)).text(),'OK');
  }
});

test('session menus return through webhook without Python, queue or outgoing Telegram calls',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async()=>assert.fail('unexpected network'));
  for(const command of ['/lives','/live_sessions','/sessions','/online_sessions']){
    const live=command.startsWith('/live');
    let lease,finished=false;
    const env={...events(),TELEGRAM_DB:{
      async claimSessionIndex(uid,id,key,offline){
        assert.deepEqual([uid,id,offline],[17,19,live]);
        lease=key;
        return {claimed:!finished,sessions:live?
          [{id:'99999999999999999',created_at:'2026-12-19T14:01:00Z',date:'2026-12-09',hands:13,mistakes:3}]:
          [{started_at:'2026-12-19T15:30:00Z',ended_at:'2026-12-19T16:30:00Z',hands_count:74,max_concurrent_tables:2}]};
      },
      async rpc(name,args){
        assert.equal(name,'finish_telegram_command');
        assert.deepEqual(args,{p_update:19,p_lease:lease,p_sent:true});
        finished=true;
        return {data:true,error:null};
      },
    }};
    const update=privateCommand(command);
    const body=await (await worker.fetch(telegram(update),env)).json();
    assert.equal(body.method,'sendMessage');
    assert.equal(body.chat_id,17);
    assert.ok(body.text.includes(live?'12/9 22:01</b> · 13 手 · 3 個偏差':'12/19 23:30 – 12/20 00:30</b> · 74 手 · 最多 2 桌'));
    const key=body.reply_markup.inline_keyboard[0][0].callback_data;
    assert.equal(key,live?'lvs:99999999999999999':'ors:'+['15','16'].map(h=>
      (Date.parse('2026-12-19T'+h+':30:00Z')/1000).toString(36)).join('.'));
    assert.equal(finished,true);
    assert.equal(await (await worker.fetch(telegram(update),env)).text(),'OK');
    assert.deepEqual(env.sent,[]);
  }
  assert.equal(fetch.mock.callCount(),0);
});

test('failed session lookup remains retryable and queued sessions deliver normally',async t=>{
  const e={...paired(),BOT_TOKEN:'fake',TELEGRAM_DB:{
    async claimSessionIndex(){throw Error('busy');},
    async rpc(){return {data:true,error:null};}
  }};
  const update=privateCommand('/lives');
  const sends=[];
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    sends.push(JSON.parse(init.body));
    return Response.json({ok:true});
  });
  await worker.fetch(telegram(update),e);
  queuedTelegram(e.sent,[update]);
  e.TELEGRAM_DB.claimSessionIndex=async()=>({claimed:true,sessions:[]});
  let ack=false;
  await worker.queue({messages:[{body:e.sent[0],ack(){ack=true;},retry(){assert.fail();}}]},e);
  assert.equal(ack,true);
  assert.ok(sends[0].text.includes('/live'));
});
