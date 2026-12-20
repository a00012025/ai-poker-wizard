import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { handleTelegram } from './telegram.ts';

const env = {BOT_TOKEN:'mock-token', ADMIN_CHAT_ID:'22', GTOW_SYNC_PEPPER:'x'.repeat(32),
  SUPABASE_URL:'https://db.example.org', SUPABASE_SECRET_KEY:'mock-key'};
function update(text, id=22) {
  return {update_id:31, message:{text, from:{id, first_name:'測試'}, chat:{id,type:'private'},
    entities:[{offset:0, type:'bot_command', length:text.length}]}};
}
function mock(t, claim={claimed:true}, ok=true) {
  const calls=[];
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    const req=new Request(url,init);
    const data=await req.json();
    calls.push(data);
    switch(req.url) {
      case 'https://db.example.org/rest/v1/rpc/claim_telegram_command': return Response.json(claim);
      case 'https://api.telegram.org/botmock-token/sendMessage':
        assert.equal(req.redirect,'manual');
        return Response.json({ok});
      case 'https://db.example.org/rest/v1/rpc/finish_telegram_command': return Response.json(true);
      default: assert.fail('unexpected outbound request');
    }
  });
  return calls;
}

test('only private commands for this user use Worker dispatch',async t=>{
  const calls=mock(t);
  const group=update('/pair'), mismatch=update('/devices'), text=update('/start');
  group.message.chat.type='group';
  mismatch.message.chat.id=99;
  text.message.entities=[];
  for(const event of [group,mismatch,text,update('/help@other'),update('/unknown')])
    assert.equal(await handleTelegram(event,env),false);
  assert.deepEqual(calls,[]);
});

test('only an HMAC of the one-time code reaches the database',async t=>{
  const calls=mock(t);
  assert.equal(await handleTelegram(update('/pair'),env),true);
  const [claim,reply,finish]=calls;
  assert.equal(reply.chat_id,22);
  const code=reply.text.match(/\x60([A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4})\x60/)[1];
  assert.equal(claim.p_hash,createHmac('sha256',env.GTOW_SYNC_PEPPER)
    .update('pair:v1:'+code.replaceAll('-','')).digest('hex'));
  assert.equal(claim.p_user,22);
  assert.equal(finish.p_lease,claim.p_lease);
  assert.equal(finish.p_sent,true);
  assert.equal(JSON.stringify([claim,finish]).includes(code),false);
});

test('duplicate deliveries are acknowledged without sending again',async t=>{
  const calls=mock(t,{claimed:false});
  assert.equal(await handleTelegram(update('/pair'),env),true);
  assert.equal(calls.length,1);
});

test('the edge also owns addressed pairing with trailing arguments',async t=>{
  const calls=mock(t);
  const event=update('/pair@Study_Bot');
  event.message.text+=' ignored';
  assert.equal(await handleTelegram(event,{...env,BOT_USERNAME:'study_bot'}),true);
  const [claim,reply,finish]=calls;
  assert.equal(claim.p_command,'/pair');
  assert.equal(reply.chat_id,22);
  assert.equal(finish.p_sent,true);
  assert.doesNotMatch(JSON.stringify(calls),/ignored/);
});

test('a failed send releases the lease for retry',async t=>{
  const calls=mock(t,{claimed:true},false);
  await assert.rejects(handleTelegram(update('/start'),env));
  assert.equal(calls[2].p_sent,false);
  assert.equal(calls[2].p_lease,calls[0].p_lease);
});

test('training hints are available in all private chats',async t=>{
  const calls=mock(t);
  await handleTelegram(update('/help',20),env);
  await handleTelegram(update('/HELP'),env);
  for (const {text} of [calls[1],calls[4]]) {
    assert.match(text,/\/training[^\n]*計畫[^\n]*統計/);
    assert.doesNotMatch(text,/\/settoken/);
  }
});

test('device display escapes names and shows only revoke prefix',async t=>{
  const calls=mock(t,{claimed:true,devices:[{id:'12345678-aaaa',name:'my_laptop',last_sync_at:null}]});
  await handleTelegram(update('/devices'),env);
  assert.ok(calls[1].text.includes('my\\_laptop'));
  assert.match(calls[1].text,/12345678/);
  assert.doesNotMatch(calls[1].text,/aaaa/);
});

test('revoke scopes normalized UUID prefix to the private caller',async t=>{
  const calls=mock(t,{claimed:true,revoked:'my_laptop'});
  const event=update('/revoke 0123 ABcd');
  event.message.entities[0].length=7;
  assert.equal(await handleTelegram(event,env),true);
  assert.equal(calls[0].p_prefix,'0123abcd');
  assert.equal(calls[0].p_user,22);
  assert.equal(calls[1].text,'已撤銷裝置：my_laptop');
  assert.equal(calls[1].parse_mode,undefined);
});

test('malformed prefixes never become DB search patterns and ambiguity fails closed',async t=>{
  const calls=mock(t,{claimed:true,revoked:null});
  for (const text of ['/revoke %_______','/revoke abcdef01']) {
    const event=update(text);
    event.message.entities[0].length=7;
    assert.equal(await handleTelegram(event,env),true);
  }
  assert.equal(calls[0].p_prefix,null);
  assert.match(calls[1].text,/請使用/);
  assert.match(calls[4].text,/找不到唯一/);
});

test('trailing whitespace on a private command stays on the direct path',async t=>{
  const calls=mock(t,{claimed:true,devices:[]});
  for(const command of ['/start','/help','/devices']) {
    const event=update(command);
    event.message.text+=' \n';
    assert.equal(await handleTelegram(event,env),true);
  }
  assert.deepEqual(calls.filter(x=>x.p_command).map(x=>x.p_command),['/start','/help','/devices']);
  assert.equal(calls.filter(x=>x.p_sent).length,3);
});

test('private database handles command leases without REST',async t=>{
  const calls=mock(t);
  const leases=[];
  const TELEGRAM_DB={async rpc(name,body){
    leases.push({name,body});
    return {data:name==='claim_telegram_command'?{claimed:true}:true,error:null};
  }};
  assert.equal(await handleTelegram(update('/help'),{...env,TELEGRAM_DB}),true);
  assert.deepEqual(calls.map(x=>x.chat_id),[22]);
  assert.deepEqual(leases.map(x=>x.name),['claim_telegram_command','finish_telegram_command']);
  assert.equal(leases[1].body.p_lease,leases[0].body.p_lease);
});

test('private onboarding exposes installation and the MCP endpoint',async t=>{
  const calls=mock(t);
  for (const command of ['/start','/help']) {
    await handleTelegram(update(command),env);
    const {text}=calls.findLast(call=>call.chat_id);
    assert.ok(text.includes('https://mcp.ai-poker-wizard.app/mcp'));
    if (command==='/start') {
      assert.ok(text.includes('https://github.com/a00012025/ai-poker-wizard/releases/latest'));
      assert.ok(text.includes('chrome://extensions'));
      assert.ok(text.includes('/pair'));
    }
  }
});
