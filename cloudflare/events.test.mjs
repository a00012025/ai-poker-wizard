import test from 'node:test';
import assert from 'node:assert/strict';
import {deliver} from './events.js';

test('ingest uses the assigned user session and preserves identity across continuations', async t => {
  const queued=[], dispatched=[];
  const request_id='3c0b56b5-7e45-4f74-a701-e26d0495733a';
  const env={
    OWNER_CHAT_ID:'71',SUPABASE_URL:'https://test.example',
    SUPABASE_SERVICE_ROLE_KEY:'fixture',GTOW_SYNC_PEPPER:'x'.repeat(32),
    EVENTS:{send:async event=>queued.push(event)},
    HANDS:{fetch:async (_,init)=>{
      dispatched.push(JSON.parse(init.body));
      return Response.json({next:{kind:'ingest',request_id,access:'discard'}});
    }}
  };
  t.mock.method(globalThis,'fetch', async url=>{
    const target=new URL(url);
    assert.equal(target.pathname,'/rest/v1/users');
    assert.equal(target.searchParams.get('user_id'),'eq.72');
    return Response.json([{user_id:72,gto_access_token:'fixture',
      gto_access_token_exp:new Date(Date.now()+60000).toISOString()}]);
  });
  await deliver(env,{kind:'ingest',uid:72});
  assert.equal(dispatched[0].uid,72);
  assert.equal(dispatched[0].access.token,'fixture');
  assert.deepEqual(queued,[{kind:'ingest',uid:72,request_id}]);
});

test('schedule sends an independent job for each active linked account',async t=>{
  const batches=[];
  const users=Array.from({length:103},(_,i)=>({user_id:(i+1)*11}));
  const env={
    SUPABASE_URL:'https://test.example',SUPABASE_SERVICE_ROLE_KEY:'fixture',
    GTOW_SYNC_PEPPER:'x'.repeat(32),
    EVENTS:{sendBatch:async messages=>batches.push(messages.map(row=>row.body))},
  };
  const event={kind:'cron',job:'weekly_scorecard',scheduled_at:Date.parse('2026-12-20T13:00Z')};
  t.mock.method(Date,'now',()=>event.scheduled_at+1);
  t.mock.method(globalThis,'fetch',async url=>{
    const target=new URL(url);
    assert.equal(target.searchParams.get('is_active'),'eq.true');
    assert.equal(target.searchParams.get('schedule_enabled'),'eq.true');
    assert.equal(target.searchParams.get('gto_refresh_token'),'neq.');
    assert.equal(target.searchParams.get('select'),'user_id');
    const after=Number(target.searchParams.get('user_id').slice(3));
    return Response.json(users.filter(row=>row.user_id>after).slice(0,100));
  });
  await deliver(env,event);
  assert.equal(batches[0].length,100);
  await deliver(env,batches[0].pop());
  assert.deepEqual(batches.flat(),users.map(row=>({...event,uid:row.user_id})));
});

test('opt-out takes effect after queue admission and before deferred retries',async t=>{
  const env={
    SUPABASE_URL:'https://test.example',SUPABASE_SERVICE_ROLE_KEY:'fixture',
    GTOW_SYNC_PEPPER:'x'.repeat(32),
  };
  const calls=[];
  t.mock.method(globalThis,'fetch',async url=>{
    const target=new URL(url);
    calls.push(Object.fromEntries(target.searchParams));
    return Response.json([]);
  });
  for(const [job,time] of [['weekly_scorecard','13:00'],['daily_training_sync','15:55'],
                           ['daily_ledger_ingest','21:00']]){
    const stamp=Date.parse('2026-12-20T'+time+'Z');
    t.mock.method(Date,'now',()=>stamp+10);
    await deliver(env,{kind:'cron',job,uid:51,scheduled_at:stamp,resumed:job!=='daily_ledger_ingest'});
    assert.equal(calls.at(-1).schedule_enabled_since,'lte.'+new Date(stamp).toISOString());
  }
  assert.equal(calls.length,3);
  assert.ok(calls.every(call=>call.user_id==='eq.51' && call.schedule_enabled==='eq.true'));
});

test('only Bot ingest continues renewal across batches and defers on renewal failure',async t=>{
  const queued=[], deliveries=[], deferred=[];
  const request_id='3c0b56b5-7e45-4f74-a701-e26d0495733a';
  const env={
    SUPABASE_URL:'https://test.example',SUPABASE_SERVICE_ROLE_KEY:'fixture',
    GTOW_SYNC_PEPPER:'x'.repeat(32),
    EVENTS:{send:async event=>queued.push(event)},
    HANDS:{fetch:async (_,init)=>{
      const {path,access}=JSON.parse(init.body);
      deliveries.push([path,access?.token]);
      if(path==='telegram/update') return Response.json({next:{kind:'ingest'}});
      if(deliveries.length===2) return Response.json({next:{kind:'ingest',request_id}});
      return Response.json({deferred:true});
    }},
  };
  t.mock.method(globalThis,'fetch',async (url,opts)=>{
    const path=new URL(url).pathname;
    if(path.endsWith('/users')) return Response.json([{user_id:72,gto_access_token:'fixture',
      gto_access_token_exp:new Date(Date.now()+(deliveries.length?-60000:60000)).toISOString()}]);
    if(path.endsWith('/deferred_owner_work')) deferred.push(JSON.parse(opts.body));
    return Response.json([]);
  });
  await deliver(env,{kind:'telegram',update:{update_id:9,message:{from:{id:72},text:'/ingest'}}});
  await deliver(env,queued.shift());
  assert.deepEqual(deliveries,[['telegram/update','fixture'],['jobs/ingest',undefined]]);
  assert.deepEqual(queued,[{kind:'ingest',uid:72,source:'telegram',request_id}]);
  await deliver(env,queued.shift());
  await deliver(env,{kind:'ingest',uid:72});
  assert.equal(deliveries.length,3);
  assert.deepEqual(deferred.map(r=>[r.user_id,r.request_id]),[[72,request_id],[72,null]]);
});

test('live retries keep only the same owner and update, including after access expires',async t=>{
  const queued=[], deliveries=[];
  const job={kind:'live',uid:72,update_id:9};
  const env={
    SUPABASE_URL:'https://test.example',SUPABASE_SERVICE_ROLE_KEY:'fixture',
    GTOW_SYNC_PEPPER:'x'.repeat(32),
    EVENTS:{send:async event=>queued.push(event)},
    HANDS:{fetch:async (_,init)=>{
      deliveries.push(JSON.parse(init.body));
      return Response.json({next:{...job,uid:71,access:'discard'}});
    }},
  };
  t.mock.method(globalThis,'fetch',async ()=>Response.json([]));
  await deliver(env,{kind:'telegram',update:{update_id:9,message:{from:{id:72},text:'/live'}}});
  assert.deepEqual(queued,[job]);
  await deliver(env,{...queued.shift(),extra:'discard'});
  assert.deepEqual(deliveries[1],{path:'jobs/live',uid:72,body:{update_id:9},access:null});
  assert.deepEqual(queued,[job]);
  await assert.rejects(deliver(env,{...job,update_id:10}),/Unexpected live continuation/);
  assert.deepEqual(queued,[job]);
  env.EVENTS.send=async ()=>{throw Error('queue unavailable')};
  await assert.rejects(deliver(env,job),/queue unavailable/);
});
