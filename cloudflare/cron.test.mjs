import test from 'node:test';
import assert from 'node:assert/strict';
import {handleCron} from './cron.ts';

const slot = Date.parse('2026-12-19T21:00:00Z');
const event = {uid:321,kind:'cron', job:'daily_ledger_ingest', scheduled_at:slot + 153};
function fixture(t) {
  t.mock.timers.enable({apis:['Date'], now:slot + 900153});
  const sent = [];
  const env = {
    SUPABASE_URL:'https://db.example.org', SUPABASE_SERVICE_ROLE_KEY:'test-only',
    GTOW_SYNC_PEPPER:'a'.repeat(32), OWNER_CHAT_ID:'123',
    EVENTS:{send:async item=>{sent.push(item)}},
  };
  return {sent, env};
}

test('cron retries wake existing work after queue failure, using canonical slot and assigned user', async t=>{
  const {env,sent} = fixture(t);
  const requests = [];
  t.mock.method(globalThis,'fetch',async (url, options)=>{
    const req = new Request(url,options);
    requests.push([new URL(req.url).pathname,await req.json()]);
    return Response.json(requests.length === 1);
  });
  await assert.rejects(handleCron({...event, owner:987},
    {...env,EVENTS:{send:async()=>{throw new Error('queue failed')}}}), /queue failed/);
  assert.equal(await handleCron(event,env),true);
  const admission = ['/rest/v1/rpc/enqueue_daily_ledger_ingest',
    {p_owner:321,p_slot:'2026-12-19T21:00:00.000Z'}];
  assert.deepEqual(requests,[admission,admission]);
  assert.deepEqual(sent,[{kind:'ingest',uid:321}]);
});

test('wrong minute, stale, future or malformed timestamps cannot enqueue work',async t=>{
  const {env,sent} = fixture(t);
  const calls = t.mock.method(globalThis,'fetch');
  for(const scheduled_at of [slot+60000,slot+152,slot+86400000,String(slot+153)]) {
    await assert.rejects(handleCron({...event,scheduled_at},env));
  }
  assert.equal(calls.mock.callCount(),0);
  assert.deepEqual(sent,[]);
});

test('non-ingest jobs, missing identity or unavailable RPC retain origin handling',async t=>{
  const {env,sent} = fixture(t);
  const calls = t.mock.method(globalThis,'fetch',async()=>Response.json({message:'denied'},{status:403}));
  assert.equal(await handleCron({...event,job:'daily_training_sync'},env),false);
  assert.equal(await handleCron({...event,uid:undefined},env),false);
  assert.equal(calls.mock.callCount(),0);
  assert.equal(await handleCron(event,env),false);
  assert.equal(calls.mock.callCount(),1);
  assert.deepEqual(sent,[]);
});
