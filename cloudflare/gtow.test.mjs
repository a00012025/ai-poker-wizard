import test from 'node:test';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import {canReadGTOW, isLinked, readSessions} from './gtow.ts';

const now = Date.parse('2026-12-19T12:00:00Z');
const row = {
  user_id:17, gto_client_id:'test-client', gto_access_token:'synthetic',
  gto_access_token_exp: new Date(now+1000).toISOString(),
};

function setup(t, user, api) {
  t.mock.timers.enable({apis:['Date'],now});
  t.mock.method(globalThis,'fetch', async (url,init)=>{
    const req = new Request(url,init);
    const target = new URL(req.url);
    if(target.hostname==='db.example.org') {
      assert.equal(target.pathname,'/rest/v1/users');
      assert.equal(target.searchParams.get('user_id'),'eq.17');
      assert.doesNotMatch(target.searchParams.get('select'),/refresh|signing|\*/);
      return Response.json([user()]);
    }
    assert.equal(target.origin,'https://api.gtowizard.com');
    assert.equal(req.redirect,'manual');
    assert.equal(req.headers.get('gwclientid'),'test-client');
    return api(req,target);
  });
  return createClient('https://db.example.org','test-key');
}

test('only active per-user access, including last second, never refresh',async t=>{
  let record = row;
  const db=setup(t,()=>record,()=>assert.fail('unexpected network call'));
  assert.equal(await canReadGTOW(db,17),true);
  t.mock.timers.tick(1000);
  assert.equal(await readSessions(db,17,now),null);
  const jwt='fixture.'+Buffer.from(JSON.stringify({exp:now/1000})).toString('base64url')+'.test';
  record={...row,gto_access_token:jwt,gto_access_token_exp:new Date(now+30000).toISOString()};
  assert.equal(await canReadGTOW(db,17),false);
  record={...record,user_id:18,gto_access_token:'synthetic'};
  assert.equal(await canReadGTOW(db,17),false);
  assert.equal(await isLinked(db,17),false);
});

test('fetch newest sessions once until oldest is strictly before cutoff',async t=>{
  const offsets=[];
  const db=setup(t,()=>row,(req,url)=>{
    assert.equal(req.headers.get('authorization'),'Bearer synthetic');
    assert.equal(url.pathname,'/v1/poker/practice/sessions/');
    assert.equal(url.searchParams.get('ordering'),'-created_at');
    const offset=Number(url.searchParams.get('offset'));
    offsets.push(offset);
    const results=Array(100).fill({created_at:new Date(now-offset).toISOString()});
    return Response.json({results});
  });
  assert.equal((await readSessions(db,17,now)).length,200);
  assert.deepEqual(offsets,[0,100]);
});

test('401 retries only after a synchronized replacement, never leaks upstream details',async t=>{
  const auth=[];
  let record=row;
  const db=setup(t,()=>record,req=>{
    auth.push(req.headers.get('authorization'));
    record={...row,gto_access_token:'replacement'};
    return new Response('sensitive provider error',{status:401});
  });
  await assert.rejects(readSessions(db,17,now),{message:'GTOW request failed (401)'});
  assert.deepEqual(auth,['Bearer synthetic','Bearer replacement']);
});

test('GTOW redirects stop at the trusted host under Workers redirect modes',async t=>{
  const db=setup(t,()=>row,req=>{
    if(!['manual','follow'].includes(req.redirect)) throw new TypeError();
    return Response.redirect('https://example.net',307);
  });
  await assert.rejects(readSessions(db,17,now),{message:'GTOW request failed (307)'});
});
