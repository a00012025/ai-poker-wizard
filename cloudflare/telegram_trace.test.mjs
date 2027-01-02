import test from 'node:test';
import assert from 'node:assert/strict';
import {TelegramTrace} from './telegram_trace.js';
import {botCall} from './telegram_delivery.ts';

function capture(t) {
  const records=[];
  t.mock.method(console,'log',entry=>records.push(entry));
  return records;
}

test('queue timing links to the webhook without retaining the command arguments or mutating the event',async t=>{
  const records=capture(t);
  const now=1700000000250;
  t.mock.timers.enable({apis:['Date'],now});
  const event=Object.freeze({kind:'telegram',trace_id:crypto.randomUUID(),update:{message:{
    text:'/LIVES@my_bot secret',date:1700000000,entities:[{type:'bot_command',length:13,offset:0}],
  }}});
  const webhook=new TelegramTrace(event,'webhook');
  assert.notEqual(webhook.trace_id,event.trace_id);
  t.mock.timers.tick(12);
  const queued=await webhook.run('queue',async()=>{
    const job={...event,trace_id:webhook.trace_id,queued_at:Date.now()};
    t.mock.timers.tick(3);
    return job;
  });
  webhook.finish('queued');
  webhook.finish('sent');
  t.mock.timers.tick(60);
  const consumer=new TelegramTrace(queued,'queue');
  const error=new Error('secret failure');
  await assert.rejects(consumer.run('dispatch',async()=>{
    t.mock.timers.tick(23);
    throw error;
  }),e=>e===error);
  consumer.finish('retry');
  assert.equal(records.length,2);
  const [first,last]=records;
  assert.equal(first.event,'telegram_latency');
  assert.equal(first.source,'webhook');
  assert.equal(first.trace_id,last.trace_id);
  assert.equal(first.route,'/lives');
  assert.equal(first.status,'queued');
  assert.equal(first.duration_ms,15);
  assert.equal(first.message_age_ms,250);
  assert.deepEqual(first.spans,[['queue',12,3]]);
  assert.equal(last.source,'queue');
  assert.equal(last.queue_ms,63);
  assert.equal(last.status,'retry');
  assert.deepEqual(last.spans,[['dispatch',0,23]]);
  assert.doesNotMatch(JSON.stringify(records),/secret|my_bot/);
});

test('only static routes and allowed timing fields reach the log',async t=>{
  const records=capture(t);
  const callback_query={data:'lvs:secret',id:'secret',from:{id:987654321},
    message:{date:1,text:'secret',chat:{id:987654321}}};
  const trace=new TelegramTrace({update:{callback_query},trace_id:'secret'},'queue');
  assert.equal(await trace.run('secret',()=>3),3);
  trace.python([['secret',0,1],['secret',0,'https://secret'],null]);
  trace.finish('secret');
  assert.equal(records[0].route,'button:lvs');
  assert.equal(records[0].message_age_ms,undefined);
  for(const update of [{callback_query:{data:'secret:secret'}},
    {message:{text:'/secret foo',entities:[{type:'bot_command',length:7,offset:0}]}},
    {message:{photo:[{file_id:'secret'}]}},{message:{document:{file_name:'secret'}}},
    {message:{text:'https://secret'}}]) new TelegramTrace({update},'webhook').finish('inline');
  assert.deepEqual(records.slice(1).map(r=>r.route),['button','command','photo','document','text']);
  assert.doesNotMatch(JSON.stringify(records),/secret|987654321|https:/);
});

test('live jobs contain isolated Python offsets and no payload or invalid span fields',t=>{
  const records=capture(t);
  const trace=new TelegramTrace({kind:'live',uid:987654321,index:9},'queue');
  const spans=[['db_open',0,12],['gtow',12,128],['subrequest_limit',140,0],['total',0,140]];
  trace.python([...spans,['db_query',1,987654321],['account',0,2],['tg_send',1,'secret'],
                ['total',4,5,'secret'],['openai',0,NaN]]);
  trace.finish('ok');
  assert.equal(records[0].route,'jobs/live');
  assert.deepEqual(records[0].python_spans,spans);
  assert.deepEqual(records[0].spans,[]);
  assert.doesNotMatch(JSON.stringify(records),/987654321|secret/);
});

test('end-to-end includes queue delay and excludes callback spinner acknowledgments',async t=>{
  const records=capture(t);
  t.mock.timers.enable({apis:['Date'],now:10000});
  const root=new TelegramTrace({kind:'telegram'},'webhook');
  t.mock.timers.tick(12);
  const job=root.queued({kind:'telegram'});
  root.finish('queued');
  t.mock.timers.tick(45);
  const delivery=new TelegramTrace(job,'queue');
  await delivery.run('ack',()=>t.mock.timers.tick(10));
  await delivery.run('dispatch',()=>t.mock.timers.tick(90));
  delivery.python([['tg_ack',0,2],['tg_send',20,10],['total',0,70]]);
  t.mock.timers.tick(7);
  delivery.finish('ok');
  assert.equal(records[1].queue_ms,45);
  assert.equal(records[1].elapsed_ms,164);
  assert.equal(records[1].first_reply_attempt_ms,117);
});

test('daily routes retain only allowlisted actions and discard all arguments',t=>{
  const records=capture(t);
  const actions=['map','stats','plan','preview','pick','today','set','cycle','build'];
  for(const action of [...actions,'secret','map-secret','constructor','']) {
    const callback_query={data:'daily:'+action+':secret:987654321'};
    new TelegramTrace({update:{callback_query}},'webhook').finish('ok');
  }
  assert.deepEqual(records.map(r=>r.route),[
    ...actions.map(action=>'button:daily:'+action),...Array(4).fill('button:daily'),
  ]);
  assert.doesNotMatch(JSON.stringify(records),/secret|987654321/);
});

test('only a nonempty callback alert counts as a reply without a send or edit',async t=>{
  const records=capture(t);
  t.mock.timers.enable({apis:['Date'],now:10000});
  t.mock.method(globalThis,'fetch',async()=>{
    t.mock.timers.tick(17);
    return Response.json({ok:true,result:true});
  });
  for(const fields of [{},{text:'secret'},{show_alert:true,text:''},{show_alert:true,text:'secret'}]) {
    const trace=new TelegramTrace({update:{callback_query:{data:'lvwhy:secret'}}},'webhook');
    t.mock.timers.tick(5);
    await botCall('secret','answerCallbackQuery',{callback_query_id:'secret',...fields},trace);
    t.mock.timers.tick(41);
    trace.finish('ok');
  }
  assert.deepEqual(records.map(r=>r.first_reply_attempt_ms),[undefined,undefined,undefined,22]);
  assert.deepEqual(records.map(r=>r.spans[0][0]),['ack','ack','ack','alert']);
  assert.doesNotMatch(JSON.stringify(records),/secret/);
});
