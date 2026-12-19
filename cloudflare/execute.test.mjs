import assert from 'node:assert/strict';
import test from 'node:test';
import {executeTicket,InputError} from './execute.ts';

const env = {SUPABASE_URL:'https://db.example.org', SUPABASE_SERVICE_ROLE_KEY:'test',
  GTOW_SYNC_PEPPER:'x'.repeat(32)};
const event = {kind:'operation',ticket:'t'.repeat(32)};
const claim={state:'claimed',attempt:2,owner:17,path:'study/analyze',payload:{text:'AA'}};

function setup(t,state,handler) {
  const calls=[];
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    const rpc=new URL(url).pathname.split('/').pop();
    calls.push([rpc,JSON.parse(init.body)]);
    return Response.json(rpc==='claim_companion_operation'?{...claim,state}:true);
  });
  return {calls,run:()=>executeTicket(event,env,{[claim.path]:handler})};
}

test('only unsupported paths go to the old consumer and active leases must retry', async t=>{
  let ran=false;
  const {calls,run}=setup(t,'unsupported',()=>{ran=true});
  assert.equal(await run(),false);
  assert.equal(calls.length,1);
  assert.equal(ran,false);
});

for (const state of ['busy','done','invalid']) {
  test(state+' tickets never run handlers or post results',async t=>{
    let ran=false;
    const {calls,run}=setup(t,state,()=>{ran=true});
    if (state==='done') assert.equal(await run(),true);
    else await assert.rejects(run);
    assert.equal(calls.length,1);
    assert.equal(ran,false);
  });
}

test('only the claimed user and payload reach the handler, completion is fenced',async t=>{
  const {calls,run}=setup(t,'claimed',async(db,uid,body,bindings)=>{
    assert.equal(bindings,env);
    return {uid,body};
  });
  assert.equal(await run(),true);
  assert.deepEqual(calls[1],['finish_companion_operation',{
    p_ticket:event.ticket,p_attempt:2,p_status:200,p_result:{uid:17,body:{text:'AA'}}
  }]);
});

for(const [state,error,status] of [
  ['revoked',null,401],['exhausted',null,503],
  ['claimed',new InputError('手牌格式不符'),400],['claimed',new Error('private'),503],
]) {
  test(state+' ticket reports '+status+' safely',async t=>{
    let ran=false;
    const {calls,run}=setup(t,state,async()=>{ran=true; throw error});
    assert.equal(await run(),true);
    assert.equal(ran,state==='claimed');
    const result=calls[1][1];
    assert.equal(result.p_status,status);
    assert.ok(!result.p_result.error.includes('private'));
    if (status===400) assert.equal(result.p_result.error,error.message);
  });
}

test('failed preflight hands off before claiming or executing',async t=>{
  let callCount=0;
  t.mock.method(globalThis,'fetch',async()=>{
    callCount++;
    return Response.json({state:'preflight',owner:17,path:'training/sync'});
  });
  const result=await executeTicket(event,env,{'training/sync':()=>assert.fail()},
    {'training/sync':async(db,uid)=>uid!==17});
  assert.equal(result,false);
  assert.equal(callCount,1);
});

test('revocation during authorized preflight is rechecked before execution',async t=>{
  const responses=[{state:'preflight',owner:17,path:'training/sync'},{state:'revoked',attempt:1},true];
  const requests=[];
  t.mock.method(globalThis,'fetch',async(_,init)=>{
    requests.push(JSON.parse(init.body));
    return Response.json(responses.shift());
  });
  let ran=false;
  assert.equal(await executeTicket(event,env,{'training/sync':async()=>{ran=true}},
    {'training/sync':async()=>true}),true);
  assert.equal(ran,false);
  assert.deepEqual(requests[0].p_checks,['training/sync']);
  assert.deepEqual(requests[1].p_checks,[]);
  assert.equal(requests[2].p_status,401);
});

test('lost database write cannot acknowledge a queue delivery',async t=>{
  t.mock.method(globalThis,'fetch',async(url)=>url.endsWith('/claim_companion_operation')
    ?Response.json(claim):Response.json({error:'internal'},{status:400}));
  await assert.rejects(executeTicket(event,env,{[claim.path]:async()=>({ok:true})}));
});

test('drills verify continuation with database and only enqueue the ticket',async t=>{
  const path='drills/create';
  const cursor={processed:21};
  let persisted=false;
  const sent=[];
  const queue={send:async event=>{assert.ok(persisted);sent.push(event)}};
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/claim_companion_operation'))
      return Response.json({...claim,path,payload:{id:'hds:abc:preflop:0'}});
    assert.ok(url.endsWith('/checkpoint_training_range'));
    assert.deepEqual(JSON.parse(init.body),{p_ticket:event.ticket,p_attempt:claim.attempt,p_cursor:cursor});
    persisted=true;
    return Response.json(true);
  });
  const handled=await executeTicket(event,{...env,EVENTS:queue},{[path]:async()=>({_range:cursor})});
  assert.equal(handled,true);
  assert.deepEqual(sent,[event]);
});
