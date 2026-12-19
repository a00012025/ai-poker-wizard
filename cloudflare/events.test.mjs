import test from 'node:test';
import assert from 'node:assert/strict';
import {deliver} from './events.js';

test('ingest uses only the configured owner and queues just the continuation id', async t => {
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
    assert.equal(target.searchParams.get('user_id'),'eq.71');
    return Response.json([{user_id:71,gto_access_token:'fixture',
      gto_access_token_exp:new Date(Date.now()+60000).toISOString()}]);
  });
  await deliver(env,{kind:'ingest',uid:72});
  assert.equal(dispatched[0].uid,71);
  assert.equal(dispatched[0].access.token,'fixture');
  assert.deepEqual(queued,[{kind:'ingest',request_id}]);
});
