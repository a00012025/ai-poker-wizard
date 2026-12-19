import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';

function setup(t,data) {
  const finished=Promise.withResolvers();
  const requests=[],calls=[],completed=[],leases=[],fallback=[],queue=[];
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    calls.push([new URL(url).pathname.split('/').pop(),JSON.parse(init.body)]);
    return Response.json({ok:true,result:{message_id:77}});
  });
  const env={BOT_TOKEN:'test',TELEGRAM_WEBHOOK_SECRET:'secret',EVENTS:{send:async x=>queue.push(x)},
    HANDS:{fetch:async(_,init)=>{fallback.push(JSON.parse(init.body));return Response.json({next:null});}},
    TELEGRAM_DB:{
      async claimMenu(uid,id,lease,name,inline){requests.push([uid,id,name,inline]);return {claimed:true,data};},
      async finishLive(uid,id,lease,name,mid){completed.push([uid,id,name,mid]);finished.resolve();return true;},
      async rpc(name,params){leases.push(params.p_sent);finished.resolve();return {data:true,error:null};},
      async account(){return null;}
    }};
  function run(name,actor=17,extra={}){
    const message={chat:{id:17,type:'private'},message_id:31,from:{id:17},text:name,
      entities:[{type:'bot_command',offset:0,length:name.split(' ')[0].length}],...extra};
    const payload=name.startsWith('/')?{message}:{callback_query:{id:'c',data:name,message,from:{id:actor}}};
    return worker.fetch(new Request('https://example.org/telegram',{method:'POST',
      headers:{'X-Telegram-Bot-Api-Secret-Token':'secret'},body:JSON.stringify({update_id:9,...payload})}),env);
  }
  return {run,requests,calls,completed,leases,fallback,queue,env,finished:finished.promise};
}

test('private topics and correctly addressed menus stay in the original thread',async t=>{
  const {env,run,requests,fallback,calls,queue}=setup(t,{text:'report'});
  env.BOT_USERNAME='our_bot';
  const topic={message_thread_id:57,is_topic_message:true};
  for(const name of ['/live@OUR_bot','/plan@our_bot','/drills@our_bot extra']) {
    const body=await (await run(name,17,topic)).json();
    assert.equal(body.message_thread_id,57);
    assert.equal(body.chat_id,17);
  }
  await run('lvs:7',17,topic);
  const sent=calls.find(([method])=>method==='sendMessage');
  assert.equal(sent[1].message_thread_id,57);
  assert.equal(await (await run('/live@other',17,topic)).text(),'OK');
  assert.equal(requests.length,4);
  assert.deepEqual([...fallback,...queue],[]);
});

for(const [name,data] of [['/drills',null],['/fullingest',null],['/schedule',false],
  ['/live',true],['/drill',null],['/schedule bad',null],['/schedule on',true],['/schedule OFF',false],
  ['/plan',{text:'plan'}],['/plan',{empty:true}],['/training',{rows:[]}],['/queue',{rows:[],total:0}]]) {
  test('private menu skips Python and sends inline '+name,async t=>{
    const {run,requests,leases,calls,fallback,queue}=setup(t,data);
    const content=await (await run(name)).json();
    assert.equal(content.method,'sendMessage');
    assert.equal(content.chat_id,17);
    assert.ok(content.text);
    assert.equal(requests.length,1);
    assert.equal(requests[0][3],true);
    assert.deepEqual([...leases,...calls,...fallback,...queue],[]);
  });
}

test('live pages bind the current viewer, remember the new message and accept identical edits',async t=>{
  const {run,requests,calls,completed,env}=setup(t,{text:'report',chat_id:91});
  await run('lvs:55');
  assert.deepEqual(requests,[[17,9,'lvs:55',false]]);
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

test('missing or expired reports stay on the edge and never modify a session',async t=>{
  const {run,leases,fallback,completed,calls,queue}=setup(t,null);
  const plan=await (await run('/plan')).json();
  assert.ok(plan.text.includes('訓練計畫'));
  for(const name of ['lvs:14','lvwhy:14:0','lvpg:14:9']) await run(name);
  assert.equal(calls.length,3);
  assert.ok(calls.every(([method,p])=>method==='answerCallbackQuery' && p.text));
  assert.deepEqual(leases,[true,true,true]);
  assert.deepEqual([...completed,...fallback,...queue],[]);
});

test('stored reason remains a private alert and never edits the report',async t=>{
  const {run,calls}=setup(t,'H1 · reason');
  await run('lvwhy:12:0');
  assert.deepEqual(calls,[['answerCallbackQuery',{callback_query_id:'c',show_alert:true,text:'H1 · reason'}]]);
});

test('browsing buttons edit the originating message and mutations keep the original handler',async t=>{
  const {run,calls,requests,fallback}=setup(t,{rows:[],total:0});
  for(const name of ['fullingest:cancel','daily:map','qpg:0','/live Eff 25bb','daily:set:1:0:rfi:bb']) await run(name);
  assert.equal(requests.length,3);
  assert.equal(fallback.length,2);
  assert.deepEqual(calls.filter(([m])=>m==='editMessageText').map(([,p])=>p.message_id),[31,31,31]);
});

test('drill payload still uses the durable queue and live hands never become a prompt',async t=>{
  const {run,requests,queue,fallback}=setup(t,true);
  const receipt=await (await run('/drill some-hand')).json();
  assert.equal(receipt.method,'sendChatAction');
  assert.equal(queue.length,1);
  await run('/live Eff 20bb');
  assert.equal(fallback[0].body.message.text,'/live Eff 20bb');
  assert.deepEqual(requests,[]);
});

test('inline onboarding and device lists need one database claim and no Telegram POST',async t=>{
  const {run,env,calls,queue,fallback}=setup(t,null);
  const claims=[];
  env.TELEGRAM_DB.rpc=async(name,p)=>{
    claims.push([name,p.p_command,p.p_user,p.p_inline]);
    return {data:{claimed:true,devices:[]},error:null};
  };
  for(const name of ['/start','/help','/devices']) {
    const body=await (await run(name)).json();
    assert.equal(body.chat_id,17);
    assert.ok(body.text);
    assert.equal(body.method,'sendMessage');
  }
  assert.deepEqual(claims,['/start','/help','/devices'].map(n=>['claim_telegram_command',n,17,true]));
  assert.deepEqual([...calls,...queue,...fallback],[]);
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

for(const [name,answer] of [['qcl:17:1',/完成/],['qcl:17:1:mistake',/誤植/],['qcl:17:1:skipped',/略過/]]) {
  test('queue action refreshes the correct page without Python '+name,async t=>{
    const {run,calls,requests,leases,fallback}=setup(t,{total:11,rows:[{id:'42',kind:'review',label:'next'}]});
    await run(name);
    assert.deepEqual(requests,[[17,9,name,false]]);
    assert.deepEqual(fallback,[]);
    assert.deepEqual(leases,[true]);
    const edit=calls.find(([method])=>method==='editMessageText')[1];
    assert.equal(edit.message_id,31);
    assert.match(edit.text,/11\. next/);
    assert.equal(edit.reply_markup.inline_keyboard.at(-1)[0].callback_data,'qpg:0');
    assert.match(calls.find(([method])=>method==='answerCallbackQuery')[1].text,answer);
  });
}

test('weekly plan changes only the tapped button and accepts a repeated edit',async t=>{
  const {run,calls,leases,queue}=setup(t,true);
  const name='qcl:17:0:completed:plan';
  const button={text:'完成',callback_data:name,style:'success'};
  const other={text:'訓練',url:'https://example.org/trainer'};
  const extra={reply_markup:{inline_keyboard:[[other,button],[{...button,callback_data:'qcl:1:0:completed:plan'}]]}};
  await run(name,17,extra);
  const expected=structuredClone(extra.reply_markup);
  expected.inline_keyboard[0][1].text='✅ 已完成';
  assert.deepEqual(calls.find(([m])=>m==='editMessageReplyMarkup')?.[1],
    {chat_id:17,message_id:31,reply_markup:expected});
  assert.equal(calls.some(([m])=>m==='editMessageText'),false);
  globalThis.fetch.mock.mockImplementation(async url=>url.endsWith('editMessageReplyMarkup')
    ?Response.json({ok:false,description:'Bad Request: message is not modified'},{status:400})
    :Response.json({ok:true}));
  await run(name,17,extra);
  assert.deepEqual(leases,[true,true]);
  assert.deepEqual(queue,[]);
});

test('invalid, stale and unowned queue actions never acknowledge completion or reach Python',async t=>{
  const {run,calls,requests,fallback}=setup(t,null);
  for(const name of ['qcl:17:0:invalid','qcl:17:0:completed:plan','qcl:17:0:mistake:plan','qcl:18:0']) await run(name);
  assert.deepEqual(requests,[[17,9,'qcl:18:0',false]]);
  assert.equal(calls.length,4);
  assert.ok(calls.every(([method,p])=>method==='answerCallbackQuery' && p.show_alert && !p.text.includes('完成')));
  assert.deepEqual(fallback,[]);
});

test('a failed queue edit releases the lease for redelivery',async t=>{
  const {run,leases,queue}=setup(t,{rows:[],total:0});
  globalThis.fetch.mock.mockImplementation(async url=>url.endsWith('editMessageText')
    ?Response.json({ok:false},{status:503}):Response.json({ok:true}));
  await run('qcl:17:0:completed');
  assert.deepEqual(leases,[false]);
  assert.equal(queue.length,1);
});

test('an inaccessible queue message cannot clear a row through either adapter',async t=>{
  const {run,requests,fallback}=setup(t,{total:0,rows:[]});
  for(const message_id of [0,undefined]) await run('qcl:17:0',17,{message_id});
  await run('qcl:17:0',17,{date:0});
  assert.deepEqual([...requests,...fallback],[]);
});

for(const [name,method] of [['qsrc:1','sendMessage'],['qsrc:1:0:2','editMessageText'],
  ['qex:1','sendMessage'],['lvadd:42:0','sendMessage']]) {
  test('view '+name+' preserves the topic and never changes a report',async t=>{
    const data={kind:'review',label:'own',sources:[],hand_id:'x',decisions:[]};
    const {run,calls,completed,leases,fallback,queue}=setup(t,data);
    await run(name,17,{message_thread_id:81,is_topic_message:true});
    const content=calls.find(([m])=>m===method)?.[1];
    assert.equal(content?.chat_id,17);
    if(method==='sendMessage') assert.equal(content.message_thread_id,81);
    else assert.equal(content.message_id,31);
    assert.ok(calls.some(([m])=>m==='answerCallbackQuery'));
    assert.deepEqual(leases,[true]);
    assert.deepEqual([...completed,...fallback,...queue],[]);
  });
}

test('malformed and inaccessible views never fetch private data or fall back to Python',async t=>{
  const {run,calls,requests,fallback,queue}=setup(t,null);
  for(const name of ['qex:99:0','qsrc:9223372036854775808','lvadd:2','lvadd:2:0:0']) await run(name);
  assert.equal(calls.length,4);
  for(const name of ['qex:99','qsrc:12','lvadd:2:0']) {
    await run(name,18);
    await run(name,17,{date:0});
  }
  assert.ok(calls.every(([m,p])=>m==='answerCallbackQuery' && p.show_alert));
  assert.deepEqual([...requests,...fallback,...queue],[]);
});

for(const name of ['qsrc:8','qex:8','lvs:8','lvpg:8:1','qcl:8:0']) {
  test(name+' releases the chat as soon as content arrives even when Telegram delays the spinner',{timeout:3000},async t=>{
    const data={kind:'review',hand_id:'h1',decisions:[],sources:[],rows:[],total:0,text:'report'};
    const {run,leases,completed,queue,finished}=setup(t,data);
    const ack=Promise.withResolvers();
    globalThis.fetch.mock.mockImplementation(async url=>{
      if(url.endsWith('answerCallbackQuery')) return ack.promise;
      return Response.json({ok:true,result:{message_id:19}});
    });
    const delivery=run(name);
    try {
      await finished;
      if(name==='lvs:8' || name==='lvpg:8:1')
        assert.deepEqual(completed,[[17,9,name,name==='lvs:8'?19:null]]);
      else assert.deepEqual(leases,[true]);
    } finally {
      ack.resolve(Response.json({ok:false},{status:503}));
      await delivery;
    }
    assert.equal(leases.length+completed.length,1);
    assert.deepEqual(queue,[]);
  });
}
