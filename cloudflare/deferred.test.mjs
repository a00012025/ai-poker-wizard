import test from 'node:test';
import assert from 'node:assert/strict';
import {postpone,wake} from './deferred.ts';
import {dailySlot} from './cron.ts';

const sunday=Date.parse('2026-12-20T13:00Z');
const daily=Date.parse('2026-12-20T15:55Z');
const weekly={uid:88,kind:'cron',job:'weekly_scorecard',scheduled_at:sunday};
const uuid='f253acc2-5b44-464e-b4f5-1542d6fde9b6';

function setup(t) {
  const rows=new Map(),sent=[];
  const state={available:false,fail:false};
  const env={OWNER_CHAT_ID:'71',ADMIN_CHAT_ID:'92',SUPABASE_URL:'https://test.example',
    SUPABASE_SERVICE_ROLE_KEY:'fixture',GTOW_SYNC_PEPPER:'x'.repeat(32),
    EVENTS:{send:async event=>{
      if(state.fail) throw new Error('queue stopped');
      sent.push(event);
    }}};
  t.mock.timers.enable({apis:['Date'],now:sunday+1000});
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const req=new Request(url,options);
    const {pathname,searchParams}=new URL(req.url);
    if(pathname.endsWith('/rpc/ready_owner_work')){
      assert.deepEqual(await req.json(),{p_user:88});
      return Response.json(state.available?[...rows.values()]:[]);
    }
    assert.equal(pathname,'/rest/v1/deferred_owner_work');
    if(req.method==='POST'){
      const row=await req.json();
      rows.set(row.job,row);
    } else {
      assert.equal(req.method,'DELETE');
      for(const row of rows.values())
        if(searchParams.get('id')==='eq.'+row.id) rows.delete(row.job);
    }
    return new Response(null,{status:204});
  });
  return {env,rows,state,sent};
}

test('missed weekly slot resumes after sync and only acknowledged enqueue is removed',async t=>{
  const {env,rows,state,sent}=setup(t);
  await postpone({...weekly,owner:88,access:'never-save'},env);
  assert.equal(rows.get(weekly.job).user_id,88);
  assert.ok(!JSON.stringify([...rows.values()]).includes('never-save'));
  assert.deepEqual(sent,[]);
  t.mock.timers.tick(7200000);
  state.available=true;
  state.fail=true;
  await assert.rejects(wake(env,88));
  assert.equal(rows.size,1);
  state.fail=false;
  await wake(env,88);
  await wake(env,88);
  assert.deepEqual(sent,[{...weekly,resumed:true}]);
  assert.equal(rows.size,0);
});

test('after Taipei midnight stale report cannot enter next week; daily uses assigned account',async t=>{
  const {env,rows,state,sent}=setup(t);
  await postpone(weekly,env);
  t.mock.timers.setTime(daily+1000);
  const event={uid:88,kind:'cron',job:'daily_training_sync',scheduled_at:daily};
  await postpone(event,env);
  assert.equal(rows.get(event.job).user_id,88);
  t.mock.timers.setTime(sunday+10800000);
  state.available=true;
  await wake(env,88);
  assert.deepEqual(sent,[{...event,resumed:true}]);
  t.mock.timers.setTime(daily+86400000-1);
  assert.equal(dailySlot(sent[0]),new Date(daily).toISOString());
  assert.throws(()=>dailySlot(event));
  t.mock.timers.tick(1);
  assert.throws(()=>dailySlot(sent[0]));
});

test('valid ingest id survives a sync racing admission; unrelated work is rejected',async t=>{
  const {env,state,sent}=setup(t);
  state.available=true;
  const ingest={uid:88,kind:'ingest',request_id:uuid};
  await postpone({...ingest,access:'discard'},env);
  await postpone({uid:88,kind:'ingest'},env);
  assert.deepEqual(sent,[ingest,{uid:88,kind:'ingest'}]);
  for(const event of [{kind:'telegram'}, {...ingest,request_id:'bad'}, {...weekly,scheduled_at:sunday-60000}])
    await assert.rejects(postpone(event,env));
});
