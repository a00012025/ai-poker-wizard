import test from 'node:test';
import assert from 'node:assert/strict';
import {deliver} from './events.js';

test('Telegram dispatch resolves linked access with one user lookup', async t=>{
  const queries=[], deliveries=[];
  const env={
    SUPABASE_URL:'https://test.example',SUPABASE_SERVICE_ROLE_KEY:'fixture',
    GTOW_SYNC_PEPPER:'x'.repeat(32),
    HANDS:{fetch:async (_,init)=>{
      deliveries.push(JSON.parse(init.body));
      return Response.json({next:null});
    }},
  };
  t.mock.method(globalThis,'fetch',async url=>{
    queries.push(new URL(url).searchParams);
    return Response.json([{user_id:72,gto_access_token:'fixture',
      gto_access_token_exp:new Date(Date.now()+60000).toISOString()}]);
  });
  await deliver(env,{kind:'telegram',update:{update_id:9,message:{from:{id:72},text:'/ingest'}}});
  assert.equal(deliveries[0].access.token,'fixture');
  assert.equal(queries.length,1);
  assert.equal(queries[0].get('user_id'),'eq.72');
  assert.equal(queries[0].get('gto_refresh_token'),'neq.');
  assert.doesNotMatch(queries[0].get('select'),/refresh|signing|\*/);
});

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

test('local menus avoid account reads while solver requests retain owner access',async t=>{
  const deliveries=[];
  const env={
    SUPABASE_URL:'https://test.example',SUPABASE_SERVICE_ROLE_KEY:'fixture',
    GTOW_SYNC_PEPPER:'x'.repeat(32),
    HANDS:{fetch:async (_,init)=>{
      deliveries.push(JSON.parse(init.body));
      return Response.json({next:null});
    }},
  };
  const fetches=t.mock.method(globalThis,'fetch',async ()=>Response.json([{user_id:72,
    gto_access_token:'fixture',gto_access_token_exp:'2099-01-01'}]));
  function message(text,length=text.split(/\s/)[0].length,offset=0) {
    const entities=length?[{type:'bot_command',offset,length}]:[];
    return {message:{from:{id:72},text,entities}};
  }
  const button=data=>({callback_query:{data,from:{id:72}}});
  const local=[
    ...['/live','/LIVE Eff 20bb','/live@mybot\nEff 20bb','/lives','/live_sessions',
        '/sessions','/online_sessions','/queue','/plan','/training','/drills','/fullingest',
        '/schedule','/report','/logout','/settoken'].map(text=>message(text)),
    ...['lvs:2','lvpg:2:1','lvadd:2:1','lvwhy:2:1','lvr:2:1','qpg:0','qsrc:1','qex:1','qcl:1',
        'daily:map','daily:stats','daily:plan','daily:preview','daily:pick:1','fullingest:cancel','daily:retired','stale:8','qgone:1'].map(button),
  ];
  const authenticated=[
    ...['/ingest','/today','/review 2','/drill@mybot'].map(text=>message(text)),
    message('/live',0),message('/live',5,1),message('/live Eff',4),
    ...['ors:1','srd:1','srv2:1','src2:1','lvd:1','wlive:1','qraw:1','qad:1','qad2:1','qdet:1',
        'qdst:1','hdm:1','hds:1','daily:today','daily:build','daily:set:1','fullingest:confirm',
        'drills:rfi','fq:0'].map(button),
  ];
  for(const update of [...local,...authenticated])
    await deliver(env,{kind:'telegram',update:{update_id:9,...update}});
  assert.equal(deliveries.length,local.length+authenticated.length);
  assert.equal(fetches.mock.callCount(),authenticated.length);
  assert.ok(deliveries.slice(0,local.length).every(d=>d.access===null));
  assert.ok(deliveries.slice(local.length).every(d=>d.access?.token==='fixture'));
});

test('live dispatch enqueues five hands then refills slots without copying credentials',async t=>{
  const batches=[], deliveries=[];
  const job={kind:'live',uid:72,update_id:9};
  let indices=[0,1,2,3,4];
  const env={
    SUPABASE_URL:'https://test.example',SUPABASE_SERVICE_ROLE_KEY:'fixture',
    GTOW_SYNC_PEPPER:'x'.repeat(32),
    EVENTS:{sendBatch:async batch=>batches.push(batch)},
    HANDS:{fetch:async (_,init)=>{
      deliveries.push(JSON.parse(init.body));
      return Response.json({next:{...job,uid:71,access:'discard',indices}});
    }},
  };
  t.mock.method(globalThis,'fetch',async ()=>Response.json([]));
  await deliver(env,{kind:'telegram',update:{update_id:9,message:{from:{id:72},text:'/live'}}});
  assert.deepEqual(batches.shift(),indices.map(index=>({body:{...job,index}})));
  indices=[5];
  await deliver(env,{...job,index:0,extra:'discard'});
  assert.deepEqual(deliveries[1],{path:'jobs/live',uid:72,body:{update_id:9,index:0},access:null});
  assert.deepEqual(batches.shift(),[{body:{...job,index:5}}]);
  await deliver(env,job);
  assert.deepEqual(deliveries[2].body,{update_id:9});
  await assert.rejects(deliver(env,{...job,update_id:10}),/Unexpected live continuation/);
  for(indices of [[],[0,1,2,3,4,5],[-1],[3,3],[1.5],['1'],null,undefined]) {
    await assert.rejects(deliver(env,job),/live/);
  }
  assert.equal(batches.length,1);
  indices=[6];
  env.EVENTS.sendBatch=async ()=>{throw Error('queue unavailable')};
  await assert.rejects(deliver(env,job),/queue unavailable/);
});

test('chat fallback shares one lookup per update, rechecking expiry before dispatch',async t=>{
  const queries=[], forwarded=[];
  const now=Date.parse('2026-12-20T12:00:00Z');
  t.mock.timers.enable({apis:['Date'],now});
  const env={
    ADMIN_CHAT_ID:'1',APW_ALLOWED_TELEGRAM_ID:'2',APW_HAND_KEY:'test',
    SUPABASE_URL:'https://test.example',SUPABASE_SERVICE_ROLE_KEY:'fixture',
    GTOW_SYNC_PEPPER:'x'.repeat(32),
    HANDS:{fetch:async (_,init)=>{
      const {path,access}=JSON.parse(init.body);
      if(path==='telegram/chat') {
        t.mock.timers.tick(1000);
        return Response.json({result:{fallback:true}});
      }
      forwarded.push(access?.token??null);
      return Response.json({next:null});
    }},
  };
  t.mock.method(globalThis,'fetch',async url=>{
    const target=new URL(url);
    if(target.pathname.endsWith('/users')) {
      const uid=Number(target.searchParams.get('user_id').slice(3));
      queries.push(uid);
      return Response.json([{user_id:uid,gto_access_token:'fixture-'+uid,
        gto_access_token_exp:new Date(now+(uid===72?1000:5000)).toISOString()}]);
    }
    if(target.pathname.endsWith('/claim_telegram_chat')) return Response.json({claimed:true,state:null});
    return Response.json(true);
  });
  for(const id of [72,73])
    await deliver(env,{kind:'telegram',update:{update_id:id,message:{from:{id},chat:{id,type:'private'},text:'AA BTN'}}});
  assert.deepEqual(queries,[72,73]);
  assert.deepEqual(forwarded,[null,'fixture-73']);
});
