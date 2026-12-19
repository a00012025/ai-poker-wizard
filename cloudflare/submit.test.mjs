import assert from 'node:assert/strict';
import test from 'node:test';
import {submitFetch} from './submit.ts';

function setup(t, outcome='accepted') {
  const sent=[], calls=[];
  const env={
    SUPABASE_URL:'https://db.example.org', SUPABASE_SERVICE_ROLE_KEY:'test',
    GTOW_SYNC_PEPPER:'x'.repeat(32), EVENTS:{send:async event=>sent.push(event)},
  };
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    if (new URL(url).pathname==='/rest/v1/gtow_sync_devices')
      return Response.json([{id:'dev',user_id:17}]);
    if (init.method==='DELETE') {
      calls.push([init.method,new URL(url).pathname,Object.fromEntries(new URL(url).searchParams)]);
      return new Response(null,{status:204});
    }
    calls.push([new URL(url).pathname,JSON.parse(init.body)]);
    return Response.json(outcome);
  });
  const post=(path,body={},authorization='Device '+'d'.repeat(48))=>submitFetch(
    new Request('https://api.example.org/v1/'+path,{
      method:'POST',headers:{authorization},body:JSON.stringify(body)
    }),env);
  return {sent,calls,post,env};
}

test('admission binds owner and device and only queues opaque tickets',async t=>{
  const {post,calls,sent}=setup(t);
  const examples={
    'study/analyze':{text:'hand',answer:'raise'},
    'study/followup':{text:'hand',answer:'raise',question:'why?'},
    'training/start':{},'training/sync':{},
    'training/change':{number:7,slot:1,old:'a',node:'b'},
    'drills/template':{node:'a'},'drills/preview':{hand:'AA'},
    'drills/create':{hand:'AA',id:'x'},
  };
  for (const [path,payload] of Object.entries(examples)) {
    const response=await post(path,{user_id:33,device_id:'other',refresh_token:'x',...payload});
    assert.equal(response.status,202);
    assert.equal(response.headers.get('cache-control'),'no-store');
    const {ticket}=await response.json();
    assert.match(ticket,/^[A-Za-z0-9_-]{32}$/);
    assert.deepEqual(calls.shift(),['/rest/v1/rpc/submit_companion_operation',
      {p_owner:17,p_device:'dev',p_ticket:ticket,p_path:path,p_payload:payload}]);
    assert.deepEqual(sent.shift(),{kind:'operation',ticket});
  }
});

test('unknown routes, malformed or oversized bodies and invalid devices never reserve capacity',async t=>{
  const {post,calls,sent}=setup(t);
  assert.equal((await post('study/private')).status,404);
  assert.equal((await post('training/start',[])).status,400);
  assert.equal((await post('training/start',{text:'牌'.repeat(22000)})).status,413);
  assert.equal((await post('training/start',{},'Device invalid')).status,401);
  assert.deepEqual(calls,[]);
  assert.deepEqual(sent,[]);
});

for (const [outcome,status] of [['busy',429],['revoked',401],['unknown',503]]) {
  test('no delivery after '+outcome+' admission',async t=>{
    const {post,sent}=setup(t,outcome);
    assert.equal((await post('training/sync')).status,status);
    assert.deepEqual(sent,[]);
  });
}

test('failed queue publication does not acknowledge a ticket',async t=>{
  const {post,env,calls}=setup(t);
  env.EVENTS.send=async()=>{throw new Error('private')};
  const result=await post('drills/create');
  assert.equal(result.status,503);
  assert.ok(!(await result.text()).includes('private'));
  const [[,{p_ticket}],cleanup]=calls;
  assert.deepEqual(cleanup,['DELETE','/rest/v1/companion_operations',{
    user_id:'eq.17',ticket:'eq.'+p_ticket,attempts:'eq.0',
  }]);
});
