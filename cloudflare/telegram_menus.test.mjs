import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';

function setup(t,data) {
  const requests=[],calls=[],completed=[],leases=[],fallback=[],queue=[];
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    calls.push([new URL(url).pathname.split('/').pop(),JSON.parse(init.body)]);
    return Response.json({ok:true,result:{message_id:77}});
  });
  const env={BOT_TOKEN:'test',TELEGRAM_WEBHOOK_SECRET:'secret',EVENTS:{send:async x=>queue.push(x)},
    HANDS:{fetch:async(_,init)=>{fallback.push(JSON.parse(init.body));return Response.json({next:null});}},
    TELEGRAM_DB:{
      async claimMenu(uid,id,lease,name){requests.push([uid,id,name]);return {claimed:true,data};},
      async finishLive(uid,id,lease,name,mid){completed.push([uid,id,name,mid]);return true;},
      async rpc(name,params){leases.push(params.p_sent);return {data:true,error:null};},
      async account(){return null;}
    }};
  function run(name,actor=17){
    const message={chat:{id:17,type:'private'},message_id:31,from:{id:17},text:name,
      entities:[{type:'bot_command',offset:0,length:name.split(' ')[0].length}]};
    const payload=name.startsWith('/')?{message}:{callback_query:{id:'c',data:name,message,from:{id:actor}}};
    return worker.fetch(new Request('https://example.org/telegram',{method:'POST',
      headers:{'X-Telegram-Bot-Api-Secret-Token':'secret'},body:JSON.stringify({update_id:9,...payload})}),env);
  }
  return {run,requests,calls,completed,leases,fallback,queue,env};
}

for(const [name,data] of [['/drills',null],['/fullingest',null],['/schedule',false],
  ['/plan',{text:'plan'}],['/plan',{empty:true}],['/training',{rows:[]}],['/queue',{rows:[],total:0}]]) {
  test('private menu skips Python and sends inline '+name,async t=>{
    const {run,leases,fallback,queue}=setup(t,data);
    const content=await (await run(name)).json();
    assert.equal(content.method,'sendMessage');
    assert.equal(content.chat_id,17);
    assert.ok(content.text);
    assert.deepEqual(leases,[true]);
    assert.deepEqual([...fallback,...queue],[]);
  });
}

test('live pages bind the current viewer, remember the new message and accept identical edits',async t=>{
  const {run,requests,calls,completed,env}=setup(t,{text:'report',chat_id:91});
  await run('lvs:55');
  assert.deepEqual(requests,[[17,9,'lvs:55']]);
  assert.deepEqual(completed,[[17,9,'lvs:55',77]]);
  assert.equal(calls.find(([method])=>method==='sendMessage')[1].chat_id,17);
  globalThis.fetch.mock.mockImplementation(async url=>url.endsWith('editMessageText')?
    Response.json({ok:false,description:'Bad Request: message is not modified'},{status:400}):
    Response.json({ok:true}));
  await run('lvpg:55:1');
  assert.equal(completed[1][2],'lvpg:55:1');
  await run('lvpg:55:2',51);
  assert.equal(requests.length,2);
});

test('unprepared weekly and live menus release before Python fallback',async t=>{
  const {run,leases,fallback}=setup(t,null);
  for(const name of ['/plan','lvs:14','lvwhy:14:0']) await run(name);
  assert.deepEqual(leases,[false,false,false]);
  assert.equal(fallback.length,3);
});

test('stored reason remains a private alert and never edits the report',async t=>{
  const {run,calls}=setup(t,'H1 · reason');
  await run('lvwhy:12:0');
  assert.deepEqual(calls,[['answerCallbackQuery',{callback_query_id:'c',show_alert:true,text:'H1 · reason'}]]);
});

test('browsing buttons edit the originating message and mutations keep the original handler',async t=>{
  const {run,calls,requests,fallback}=setup(t,{rows:[],total:0});
  for(const name of ['fullingest:cancel','daily:map','qpg:0','/schedule off','daily:set:1:0:rfi:bb']) await run(name);
  assert.equal(requests.length,3);
  assert.equal(fallback.length,2);
  assert.deepEqual(calls.filter(([m])=>m==='editMessageText').map(([,p])=>p.message_id),[31,31,31]);
});

test('queue and Python spans join the webhook without exposing request data',async t=>{
  const logs=[];
  t.mock.method(console,'log',line=>logs.push(line));
  const {run,env,queue}=setup(t,null);
  env.HANDS.fetch=async(_,init)=>{
    assert.equal(JSON.parse(init.body).trace,true);
    return Response.json({next:null,spans:[['db_query',1,10],['tg_send',13,31]]});
  };
  await run('/review hidden');
  await worker.queue({messages:[{body:queue[0],ack(){},retry(){assert.fail();}}]},env);
  assert.equal(logs.length,2);
  assert.ok(logs[0].trace_id && logs[0].trace_id===logs[1].trace_id);
  assert.equal(logs[0].status,'queued');
  assert.ok(logs[1].queue_ms>=0);
  assert.ok(logs[1].spans.some(([name])=>name==='dispatch'));
  assert.equal(logs[1].python_spans[1][0],'tg_send');
  assert.ok(!JSON.stringify(logs).includes('hidden'));
});
