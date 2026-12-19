import {createClient} from '@supabase/supabase-js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {trainingAttempts,handleTrainingCron,trainingHandlers} from './training_sync.ts';

const slot = {slot:0,number:2,drill_id:'a',started_at:'2026-01-01T10:00:00.123456Z',
  hands:19,carried_hands:10};
const session = {drill:'a',created_at:slot.started_at,total_hands:10,gto_score_avg:0.8};

test('sync filters pre-assignment sessions to microsecond precision and weights by hands',()=>{
  const attempts = trainingAttempts([slot,{...slot,slot:1,drill_id:'b',hands:50}],[
    session,{...session,created_at:'2026-01-01T18:00:00.123455+08:00'},
    {...session,created_at:'not-a-date'}, {...session,drill:'c'},
    {...session,drill:'b',total_hands:100},
    {...session,total_hands:40,gto_score_avg:0.4},
  ]);
  assert.deepEqual(attempts,[{slot:0,started:slot.started_at,score:0.48,hands:50}]);
  assert.deepEqual(trainingAttempts([{...slot,hands:20}],[session]),[]);
});

test('cron rejects wrong schedule and deduplicates before syncing sessions',async t=>{
  const env = {SUPABASE_URL:'https://db.example.org',SUPABASE_SERVICE_ROLE_KEY:'test',
    GTOW_SYNC_PEPPER:'x'.repeat(32),ADMIN_CHAT_ID:'77'};
  const event = {uid:88,kind:'cron',job:'daily_training_sync',scheduled_at:Date.parse('2026-01-01T15:55Z')};
  t.mock.method(Date,'now',()=>event.scheduled_at+3_000);
  const calls = [];
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const request = new Request(url,options);
    if (new URL(request.url).pathname.endsWith('/daily_training')) return Response.json([]);
    calls.push([new URL(request.url).pathname,(await request.json()).p_user]);
    return Response.json(false);
  });
  await assert.rejects(handleTrainingCron({...event,scheduled_at:event.scheduled_at-60_000},env));
  assert.equal(await handleTrainingCron(event,env),true);
  assert.deepEqual(calls,[['/rest/v1/rpc/claim_daily_training_sync',88]]);
});

test('sync scopes attempts to owner, persists baseline, and reads progress after saving',async t=>{
  const rows = [slot,{...slot,slot:1,drill_id:'b'}].map((row,i)=>({...row,
    node:i ? 'ip_field' : 'open',assigned_on:'2026-01-01',finished_at:null}));
  const writes=[];
  let available=true;
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    const req = new Request(url,options);
    const {pathname,searchParams} = new URL(req.url);
    if (pathname.endsWith('/sessions/')) return available
      ? Response.json({results:[session]}) : new Response(null,{status:500});
    if (pathname.endsWith('/rpc/record_training_attempt')) {
      writes.push(await req.json());
      rows[0].hands=20;
      return new Response(null,{status:204});
    }
    assert.equal(searchParams.get('user_id'),'eq.77');
    if (pathname.endsWith('/users')) return Response.json([{user_id:77,
      gto_access_token:'synthetic',gto_access_token_exp:'2099-01-01T00:00:00Z'}]);
    assert.equal(pathname,'/rest/v1/daily_training');
    return Response.json(rows);
  });
  const db=createClient('https://db.example.org','test');
  const run=()=>trainingHandlers['training/sync'](db,77);
  assert.equal((await run()).slots[0].hands,20);
  available=false;
  const cached=await run();
  assert.equal(cached.slots[0].hands,20);
  assert.match(cached.notice,/同步失敗/);
  assert.deepEqual(writes,[{p_user:77,p_number:2,p_slot:0,p_started:slot.started_at,
    p_hands:10,p_score:0.8,p_target:50}]);
});
